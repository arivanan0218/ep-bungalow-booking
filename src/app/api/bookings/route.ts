import { NextRequest, NextResponse } from "next/server";
import {
  User,
  Bungalow,
  Room,
  Bed,
  Booking,
  BookingRoom,
  BookingBed,
  BookingGuest,
  Payment,
  DocumentUpload,
  ProvisionalHold,
  RoomBlock
} from "@/models";
import sequelize from "@/lib/sequelize";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Op } from "sequelize";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "USER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);

  if (!body) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const {
    bungalowId,
    roomIds,
    checkInDate,
    checkOutDate,
    guests,
    approvalFileId,
    slipFileId,
    amount,
    dormGender,   // "MALE" | "FEMALE" or undefined
    dormBedCount, // number or undefined
  } = body;

  if (!bungalowId || !Array.isArray(roomIds) || roomIds.length === 0) {
    return NextResponse.json(
      { error: "Bungalow and at least one room are required" },
      { status: 400 }
    );
  }

  if (!checkInDate || !checkOutDate) {
    return NextResponse.json(
      { error: "Check-in and check-out dates are required" },
      { status: 400 }
    );
  }

  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  const now = new Date();

  const diffMs = end.getTime() - start.getTime();
  const nights = diffMs / (1000 * 60 * 60 * 24);

  if (isNaN(nights) || nights <= 0) {
    return NextResponse.json(
      { error: "Check-out must be after check-in" },
      { status: 400 }
    );
  }

  const daysUntilCheckIn = (start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

  if (daysUntilCheckIn > 60) {
    return NextResponse.json(
      { error: "Bookings can only be made up to 60 days in advance" },
      { status: 400 }
    );
  }

  const isUrgent = daysUntilCheckIn < 1;
  const { isOfficial, overrideReason } = body;

  if (nights > 5 && !isOfficial) {
    return NextResponse.json(
      { error: "Stays longer than 5 nights require official approval. Please contact administration." },
      { status: 400 }
    );
  }

  if (nights > 5 && isOfficial && !overrideReason) {
    return NextResponse.json(
      { error: "Official bookings over 5 nights require a justification reason" },
      { status: 400 }
    );
  }

  if (!approvalFileId || !slipFileId) {
    return NextResponse.json(
      { error: "Approval form and payment slip are required" },
      { status: 400 }
    );
  }

  const numericAmount = parseFloat(amount);
  if (isNaN(numericAmount) || numericAmount <= 0) {
    return NextResponse.json(
      { error: "Valid reservation amount is required" },
      { status: 400 }
    );
  }

  const userId = (session.user as any).id as string;

  try {
    // Check if user account is locked
    const user = await User.findByPk(userId, { attributes: ["isLocked"] });

    if (user?.isLocked) {
      return NextResponse.json(
        { error: "Your account is locked. Please contact administration for assistance." },
        { status: 403 }
      );
    }

    // Clean up expired holds
    await ProvisionalHold.destroy({
      where: { expiresAt: { [Op.lt]: now } },
    });

    // Load rooms
    const dbRooms = await Room.findAll({
      where: { id: roomIds, isActive: true },
    });

    if (dbRooms.length !== roomIds.length) {
      return NextResponse.json(
        { error: "One or more selected rooms are invalid or inactive" },
        { status: 400 }
      );
    }

    // Multi-room rule: all same bungalow
    const allSameBungalow = dbRooms.every(
      (r: any) => r.bungalowId === bungalowId
    );
    if (!allSameBungalow) {
      return NextResponse.json(
        {
          error:
            "All selected rooms must belong to the same bungalow for a single booking.",
        },
        { status: 400 }
      );
    }

    const conflictingStatuses = [
      "APPROVED",
      "PENDING_ACCOUNTANT",
      "PENDING_ADMIN",
    ];

    const result = await sequelize.transaction(async (t) => {
      // Identify dorm vs normal rooms first
      const dormRooms = dbRooms.filter((r: any) => r.isDorm);
      const normalRooms = dbRooms.filter((r: any) => !r.isDorm);

      // 1) Check conflicts with existing bookings (room-level) - ONLY for non-dorm rooms
      const normalRoomIds = normalRooms.map((r: any) => r.id);

      if (normalRoomIds.length > 0) {
        const conflictingBookings = await BookingRoom.findAll({
          where: { roomId: normalRoomIds },
          include: [{
            model: Booking,
            where: {
              status: conflictingStatuses,
              checkInDate: { [Op.lt]: end },
              checkOutDate: { [Op.gt]: start },
            }
          }],
          transaction: t
        });

        if (conflictingBookings.length > 0) {
          throw new Error(
            "One or more selected rooms are already booked or pending for this date range."
          );
        }
      }

      if (dormRooms.length > 1) {
        throw new Error(
          "Multiple dorm rooms in a single booking are not supported."
        );
      }

      const dormRoom = dormRooms[0];
      let dormBedIds: string[] = [];
      let dormGenderValue: "MALE" | "FEMALE" | null = null;
      let dormBedsRequested = 0;

      if (dormRoom) {
        if (dormGender !== "MALE" && dormGender !== "FEMALE") {
          throw new Error(
            "Dorm bookings require a gender selection (Male or Female)."
          );
        }
        dormGenderValue = dormGender;

        dormBedsRequested = parseInt(String(dormBedCount || 1), 10);
        if (isNaN(dormBedsRequested) || dormBedsRequested <= 0) {
          dormBedsRequested = 1;
        }
        if (dormBedsRequested > (dormRoom as any).capacity) {
          throw new Error(
            `Requested bed count exceeds dorm capacity (${(dormRoom as any).capacity}).`
          );
        }

        // 2a) Gender locking
        const existingBookingBeds = await BookingBed.findAll({
          where: { roomId: dormRoom.id },
          include: [{
            model: Booking,
            where: {
              status: conflictingStatuses,
              checkInDate: { [Op.lt]: end },
              checkOutDate: { [Op.gt]: start },
            }
          }],
          transaction: t
        });

        if (existingBookingBeds.length > 0) {
          const existingGender = (existingBookingBeds[0] as any).gender;
          const mixed = existingBookingBeds.some(
            (b: any) => b.gender !== existingGender
          );
          if (mixed) {
            throw new Error(
              "Mixed gender state detected in dorm room. Please contact administration."
            );
          }

          if (existingGender !== dormGenderValue) {
            throw new Error(
              `Dorm room is currently allocated as ${existingGender.toLowerCase()}-only for these dates.`
            );
          }
        }

        // 2b) Find available beds
        const beds = await Bed.findAll({
          where: { roomId: dormRoom.id, isActive: true },
          transaction: t
        });

        if (beds.length === 0) {
          throw new Error("No beds configured for this dorm room.");
        }

        const bedIds = beds.map((b: any) => b.id);

        const bookedBeds = await BookingBed.findAll({
          where: {
            roomId: dormRoom.id,
            bedId: bedIds,
          },
          include: [{
            model: Booking,
            where: {
              status: conflictingStatuses,
              checkInDate: { [Op.lt]: end },
              checkOutDate: { [Op.gt]: start },
            }
          }],
          transaction: t
        });

        const bookedBedIds = new Set(bookedBeds.map((b: any) => (b as any).bedId));

        const holds = await ProvisionalHold.findAll({
          where: {
            roomId: dormRoom.id,
            bedId: bedIds,
            userId: { [Op.ne]: userId },
            expiresAt: { [Op.gt]: now },
            checkInDate: { [Op.lt]: end },
            checkOutDate: { [Op.gt]: start },
          },
          transaction: t
        });

        const holdBedIds = new Set(
          holds.map((h: any) => h.bedId).filter(Boolean)
        );

        const availableBeds = beds.filter(
          (b: any) => !bookedBedIds.has(b.id) && !holdBedIds.has(b.id)
        );

        if (availableBeds.length < dormBedsRequested) {
          throw new Error(
            "Not enough available beds in the dorm for the selected dates."
          );
        }

        dormBedIds = availableBeds
          .slice(0, dormBedsRequested)
          .map((b: any) => b.id);
      }

      // 2c) Check conflicts with room-level holds
      const conflictingHolds = await ProvisionalHold.findAll({
        where: {
          bungalowId,
          roomId: roomIds,
          userId: { [Op.ne]: userId },
          expiresAt: { [Op.gt]: now },
          checkInDate: { [Op.lt]: end },
          checkOutDate: { [Op.gt]: start },
        },
        transaction: t
      });

      if (conflictingHolds.length > 0) {
        throw new Error(
          "One or more selected rooms are currently on hold for another user. Please try again shortly or choose other rooms."
        );
      }

      // 2d) Room blocks
      const blocks = await RoomBlock.findAll({
        where: {
          roomId: roomIds,
          startDate: { [Op.lt]: end },
          endDate: { [Op.gt]: start },
        },
        transaction: t
      });

      if (blocks.length > 0) {
        throw new Error(
          "One or more selected rooms are blocked (maintenance/official use) for the selected dates."
        );
      }

      // 3) Create provisional holds
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      const holdsData: any[] = [];

      for (const room of dbRooms) {
        if ((room as any).isDorm) {
          for (const bedId of dormBedIds) {
            holdsData.push({
              userId,
              bungalowId,
              roomId: room.id,
              bedId,
              checkInDate: start,
              checkOutDate: end,
              expiresAt,
            });
          }
        } else {
          holdsData.push({
            userId,
            bungalowId,
            roomId: room.id,
            bedId: null,
            checkInDate: start,
            checkOutDate: end,
            expiresAt,
          });
        }
      }

      if (holdsData.length > 0) {
        await ProvisionalHold.bulkCreate(holdsData, { transaction: t });
      }

      // 4) Create Booking
      const createdBooking = await Booking.create({
        userId,
        bungalowId,
        checkInDate: start,
        checkOutDate: end,
        status: "PENDING_ACCOUNTANT",
        isUrgent,
        urgentReason: isUrgent ? "Booking within 24 hours of check-in" : null,
        isOfficial: isOfficial || false,
        overrideReason: overrideReason || null,
      }, { transaction: t });

      // 5) Link rooms
      await BookingRoom.bulkCreate(roomIds.map((roomId: string) => ({
        bookingId: createdBooking.id,
        roomId,
      })), { transaction: t });

      // 6) Link beds for dorm
      if (dormRoom && dormBedIds.length > 0 && dormGenderValue) {
        await BookingBed.bulkCreate(dormBedIds.map((bedId) => ({
          bookingId: createdBooking.id,
          roomId: dormRoom.id,
          bedId,
          gender: dormGenderValue,
        })), { transaction: t });
      }

      // 7) Guests
      if (Array.isArray(guests) && guests.length > 0) {
        const validGuests = guests.filter(
          (g: any) => g.name && g.relationship
        );

        if (validGuests.length > 0) {
          await BookingGuest.bulkCreate(validGuests.map((g: any) => ({
            bookingId: createdBooking.id,
            name: g.name,
            relationship: g.relationship,
            nic: g.nic || null,
          })), { transaction: t });
        }
      }

      // 8) Payment
      if (slipFileId) {
        await Payment.create({
          bookingId: createdBooking.id,
          amount: numericAmount,
          slipFileId,
          status: "PENDING",
        }, { transaction: t });
      }

      // 9) Approval form
      if (approvalFileId) {
        await DocumentUpload.create({
          bookingId: createdBooking.id,
          fileId: approvalFileId,
          type: "APPROVAL_FORM",
        }, { transaction: t });
      }

      return createdBooking;
    });

    return NextResponse.json({ bookingId: result.id });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to create booking" },
      { status: 500 }
    );
  }
}
