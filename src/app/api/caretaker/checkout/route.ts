import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { 
        user: true, 
        bungalow: true,
        rooms: { include: { room: true } }
      },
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

    await prisma.$transaction(async (tx: any) => {
      await tx.checkOutLog.create({
        data: {
          bookingId,
          caretakerId: (session.user as any).id,
          maintenanceRequired: maintenanceRequired || false,
          maintenanceNotes: maintenanceNotes || null,
          notes: notes || null,
        },
      });

      await tx.booking.update({
        where: { id: bookingId },
        data: { 
          checkedOutAt: new Date(),
          status: "COMPLETED"
        },
      });

      if (maintenanceRequired) {
        for (const bookingRoom of booking.rooms) {
          await tx.room.update({
            where: { id: bookingRoom.roomId },
            data: {
              isUnderMaintenance: true,
              maintenanceNotes: maintenanceNotes,
            },
          });
        }
      }

      await tx.notification.create({
        data: {
          userId: booking.userId,
          bookingId,
          type: "CHECKED_OUT",
          message: `You have been checked out from ${booking.bungalow.name}. Thank you for your stay!`,
        },
      });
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
