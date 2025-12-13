// src/app/api/admin/bookings/[id]/action/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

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
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: true,
        bungalow: true,
        rooms: true,
      },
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
    const roomIds = booking.rooms.map((br: any) => br.roomId);

    await prisma.$transaction(async (tx: any) => {
      if (action === "APPROVE") {
        if (roomIds.length === 0) {
          throw new Error("No rooms attached to booking");
        }

        // Conflict check: any other APPROVED booking with overlapping dates & same room?
        const conflicting = await tx.bookingRoom.findMany({
          where: {
            roomId: { in: roomIds },
            booking: {
              status: "APPROVED",
              // overlap condition: start < existingEnd && end > existingStart
              checkInDate: { lt: end },
              checkOutDate: { gt: start },
            },
          },
          include: {
            booking: true,
            room: true,
          },
        });

        if (conflicting.length > 0) {
          const message =
            "Conflict detected: one or more rooms are already approved " +
            "for overlapping dates. Please choose different dates or rooms.";
          throw new Error(message);
        }

        await tx.booking.update({
          where: { id: booking.id },
          data: { status: "APPROVED" },
        });

        await tx.notification.create({
          data: {
            userId: booking.userId,
            bookingId: booking.id,
            type: "BOOKING_APPROVED",
            message: `Your booking for ${booking.bungalow.name} has been approved.`,
          },
        });
      } else if (action === "REJECT") {
        await tx.booking.update({
          where: { id: booking.id },
          data: { status: "REJECTED" },
        });

        await tx.notification.create({
          data: {
            userId: booking.userId,
            bookingId: booking.id,
            type: "BOOKING_REJECTED",
            message: `Your booking for ${booking.bungalow.name} has been rejected by admin.`,
          },
        });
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
