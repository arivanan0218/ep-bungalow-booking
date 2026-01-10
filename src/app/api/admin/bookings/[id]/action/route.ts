import { NextRequest, NextResponse } from "next/server";
import { Booking, BookingRoom, Notification, User, Bungalow } from "@/models";
import sequelize from "@/lib/sequelize";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Op } from "sequelize";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: bookingId } = await params;
  const body = await req.json().catch(() => null);
  const action = body?.action as "APPROVE" | "REJECT" | undefined;

  if (!action) {
    return NextResponse.json({ error: "Missing action" }, { status: 400 });
  }

  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: User },
        { model: Bungalow },
        { model: BookingRoom },
      ],
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.status !== "PENDING_ADMIN") {
      return NextResponse.json(
        { error: "Booking is not pending admin" },
        { status: 400 }
      );
    }

    const start = booking.checkInDate;
    const end = booking.checkOutDate;
    const roomIds = (booking as any).BookingRooms.map((br: any) => br.roomId);

    await sequelize.transaction(async (t) => {
      if (action === "APPROVE") {
        if (roomIds.length === 0) {
          throw new Error("No rooms attached to booking");
        }

        // Conflict check: any other APPROVED booking with overlapping dates & same room?
        const conflicting = await BookingRoom.findAll({
          where: {
            roomId: roomIds,
          },
          include: [{
            model: Booking,
            where: {
              status: "APPROVED",
              checkInDate: { [Op.lt]: end },
              checkOutDate: { [Op.gt]: start },
            }
          }],
          transaction: t
        });

        if (conflicting.length > 0) {
          const message =
            "Conflict detected: one or more rooms are already approved " +
            "for overlapping dates. Please choose different dates or rooms.";
          throw new Error(message);
        }

        await Booking.update(
          { status: "APPROVED" },
          { where: { id: booking.id }, transaction: t }
        );

        await Notification.create({
          userId: booking.userId,
          bookingId: booking.id,
          type: "BOOKING_APPROVED",
          message: `Your booking for ${(booking as any).Bungalow.name} has been approved.`,
        }, { transaction: t });
      } else if (action === "REJECT") {
        await Booking.update(
          { status: "REJECTED" },
          { where: { id: booking.id }, transaction: t }
        );

        await Notification.create({
          userId: booking.userId,
          bookingId: booking.id,
          type: "BOOKING_REJECTED",
          message: `Your booking for ${(booking as any).Bungalow.name} has been rejected by admin.`,
        }, { transaction: t });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to update booking" },
      { status: 500 }
    );
  }
}
