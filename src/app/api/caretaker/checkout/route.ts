import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Booking, User, Bungalow, CheckOutLog, Notification, Room, BookingRoom } from "@/models";
import sequelize from "@/lib/sequelize";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "CARETAKER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { bookingId, maintenanceRequired, maintenanceNotes, notes } = body;

  if (!bookingId) {
    return NextResponse.json(
      { error: "Booking ID is required" },
      { status: 400 }
    );
  }

  if (maintenanceRequired && !maintenanceNotes) {
    return NextResponse.json(
      { error: "Maintenance notes are required when maintenance is flagged" },
      { status: 400 }
    );
  }

  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [
        User,
        Bungalow,
        { model: BookingRoom, include: [Room] }
      ],
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    if (!booking.checkedInAt) {
      return NextResponse.json(
        { error: "Booking has not been checked in" },
        { status: 400 }
      );
    }

    if (booking.checkedOutAt) {
      return NextResponse.json(
        { error: "Booking has already been checked out" },
        { status: 400 }
      );
    }

    await sequelize.transaction(async (t) => {
      await CheckOutLog.create({
        bookingId,
        caretakerId: (session.user as any).id,
        maintenanceRequired: maintenanceRequired || false,
        maintenanceNotes: maintenanceNotes || null,
        notes: notes || null,
      }, { transaction: t });

      await Booking.update(
        {
          checkedOutAt: new Date(),
          status: "COMPLETED"
        },
        { where: { id: bookingId }, transaction: t }
      );

      if (maintenanceRequired) {
        const bookingRooms = (booking as any).BookingRooms;
        for (const br of bookingRooms) {
          await Room.update(
            {
              isUnderMaintenance: true,
              maintenanceNotes: maintenanceNotes,
            },
            { where: { id: br.roomId }, transaction: t }
          );
        }
      }

      await Notification.create({
        userId: booking.userId,
        bookingId,
        type: "CHECKED_OUT",
        message: `You have been checked out from ${(booking as any).Bungalow.name}. Thank you for your stay!`,
      }, { transaction: t });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Check-out error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to check out" },
      { status: 500 }
    );
  }
}
