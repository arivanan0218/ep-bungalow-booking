// src/app/api/bookings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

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

  // Temporarily disabled for Vercel deployment - file uploads not supported
  // if (!approvalFileId || !slipFileId) {
  //   return NextResponse.json(
  //     { error: "Approval form and payment slip are required" },
  //     { status: 400 }
  //   );
  // }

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
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { isLocked: true },
    });

    if (user?.isLocked) {
      return NextResponse.json(
        { error: "Your account is locked. Please contact administration for assistance." },
        { status: 403 }
      );
    }

    // Clean up expired holds
    await prisma.provisionalHold.deleteMany({
      where: { expiresAt: { lt: now } },
    });

    // Load rooms
    const dbRooms = await prisma.room.findMany({
      where: { id: { in: roomIds }, isActive: true },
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

    const booking = await prisma.$transaction(async (tx: any) => {
      // Identify dorm vs normal rooms first
      const dormRooms = dbRooms.filter((r: any) => r.isDorm);
      const normalRooms = dbRooms.filter((r: any) => !r.isDorm);

      // 1) Check conflicts with existing bookings (room-level) - ONLY for non-dorm rooms
      // Dorm rooms will be checked at bed level with gender consideration
      const normalRoomIds = normalRooms.map((r: any) => r.id);
      
      if (normalRoomIds.length > 0) {
        const conflictingBookings = await tx.bookingRoom.findMany({
          where: {
            roomId: { in: normalRoomIds },
            booking: {
              status: { in: conflictingStatuses },
              checkInDate: { lt: end },
              checkOutDate: { gt: start },
            },
          },
          include: {
            room: true,
            booking: true,
          },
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
        // Require gender and bed count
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
        if (dormBedsRequested > dormRoom.capacity) {
          throw new Error(
            `Requested bed count exceeds dorm capacity (${dormRoom.capacity}).`
          );
        }

        // 2a) Gender locking: existing bookings for this dorm room in range
        const existingBookingBeds = await tx.bookingBed.findMany({
          where: {
            roomId: dormRoom.id,
            booking: {
              status: { in: conflictingStatuses },
              checkInDate: { lt: end },
              checkOutDate: { gt: start },
            },
          },
        });

        if (existingBookingBeds.length > 0) {
          const existingGender = existingBookingBeds[0].gender;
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
        const beds = await tx.bed.findMany({
          where: { roomId: dormRoom.id, isActive: true },
        });

        if (beds.length === 0) {
          throw new Error("No beds configured for this dorm room.");
        }

        const bedIds = beds.map((b: any) => b.id);

        // Beds in use by existing bookings
        const bookedBeds = await tx.bookingBed.findMany({
          where: {
            roomId: dormRoom.id,
            bedId: { in: bedIds },
            booking: {
              status: { in: conflictingStatuses },
              checkInDate: { lt: end },
              checkOutDate: { gt: start },
            },
          },
        });

        const bookedBedIds = new Set(bookedBeds.map((b: any) => b.bedId));

        // Beds on hold
        const holds = await tx.provisionalHold.findMany({
          where: {
            roomId: dormRoom.id,
            bedId: { in: bedIds },
            userId: { not: userId },
            expiresAt: { gt: now },
            checkInDate: { lt: end },
            checkOutDate: { gt: start },
          },
        });

        const holdBedIds = new Set(
          holds.map((h: any) => h.bedId!).filter(Boolean)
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

      // 2c) Check conflicts with room-level holds (non-bed-specific)
      const conflictingHolds = await tx.provisionalHold.findMany({
        where: {
          bungalowId,
          roomId: { in: roomIds },
          userId: { not: userId },
          expiresAt: { gt: now },
          checkInDate: { lt: end },
          checkOutDate: { gt: start },
        },
        include: { room: true },
      });

      if (conflictingHolds.length > 0) {
        throw new Error(
          "One or more selected rooms are currently on hold for another user. Please try again shortly or choose other rooms."
        );
      }

      // 2d) Room blocks
      const blocks = await tx.roomBlock.findMany({
        where: {
          roomId: { in: roomIds },
          startDate: { lt: end },
          endDate: { gt: start },
        },
        include: { room: true },
      });

      if (blocks.length > 0) {
        throw new Error(
          "One or more selected rooms are blocked (maintenance/official use) for the selected dates."
        );
      }

      // 3) Create provisional holds (10 minutes)
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      const holdsData: any[] = [];

      for (const room of dbRooms) {
        if (room.isDorm) {
          // Create bed-level holds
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
          // Normal room: room-level hold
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
        await tx.provisionalHold.createMany({
          data: holdsData,
        });
      }

      // 4) Create Booking
      const createdBooking = await tx.booking.create({
        data: {
          userId,
          bungalowId,
          checkInDate: start,
          checkOutDate: end,
          status: "PENDING_ACCOUNTANT",
          isUrgent,
          urgentReason: isUrgent ? "Booking within 24 hours of check-in" : null,
          isOfficial: isOfficial || false,
          overrideReason: overrideReason || null,
        },
      });

      // 5) Link rooms
      await tx.bookingRoom.createMany({
        data: roomIds.map((roomId: string) => ({
          bookingId: createdBooking.id,
          roomId,
        })),
      });

      // 6) Link beds for dorm
      if (dormRoom && dormBedIds.length > 0 && dormGenderValue) {
        await tx.bookingBed.createMany({
          data: dormBedIds.map((bedId) => ({
            bookingId: createdBooking.id,
            roomId: dormRoom.id,
            bedId,
            gender: dormGenderValue,
          })),
        });
      }

      // 7) Guests
      if (Array.isArray(guests) && guests.length > 0) {
        const validGuests = guests.filter(
          (g: any) => g.name && g.relationship
        );

        if (validGuests.length > 0) {
          await tx.bookingGuest.createMany({
            data: validGuests.map((g: any) => ({
              bookingId: createdBooking.id,
              name: g.name,
              relationship: g.relationship,
              nic: g.nic || null,
            })),
          });
        }
      }

      // 8) Payment - only create if slip file is provided
      if (slipFileId) {
        await tx.payment.create({
          data: {
            bookingId: createdBooking.id,
            amount: numericAmount,
            slipFileId,
            status: "PENDING",
          },
        });
      }

      // 9) Approval form - only create if approval file is provided
      if (approvalFileId) {
        await tx.documentUpload.create({
          data: {
            bookingId: createdBooking.id,
            fileId: approvalFileId,
            type: "APPROVAL_FORM",
          },
        });
      }

      return createdBooking;
    });

    return NextResponse.json({ bookingId: booking.id });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to create booking" },
      { status: 500 }
    );
  }
}
