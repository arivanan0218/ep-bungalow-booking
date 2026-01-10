import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Booking, Notification, Bungalow } from "@/models";
import sequelize from "@/lib/sequelize";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: bookingId } = await params;
  const body = await req.json();
  const { reason } = body;

  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [Bungalow],
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    const userRole = (session.user as any).role;
    const userId = (session.user as any).id;

    if (userRole === "USER" && booking.userId !== userId) {
      return NextResponse.json(
        { error: "You can only cancel your own bookings" },
        { status: 403 }
      );
    }

    if (booking.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Booking is already cancelled" },
        { status: 400 }
      );
    }

    if (booking.status === "COMPLETED") {
      return NextResponse.json(
        { error: "Cannot cancel a completed booking" },
        { status: 400 }
      );
    }

    if (userRole === "USER") {
      const now = new Date();
      const checkInDate = new Date(booking.checkInDate);
      const hoursUntilCheckIn =
        (checkInDate.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (hoursUntilCheckIn < 48) {
        return NextResponse.json(
          {
            error:
              "Cancellations must be made at least 48 hours before check-in",
          },
          { status: 400 }
        );
      }
    }

    await sequelize.transaction(async (t) => {
      await Booking.update({
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancellationReason: reason || "User requested cancellation",
        cancelledBy: userRole === "ADMIN" ? "ADMIN" : userId,
        refundStatus: "PENDING",
      }, {
        where: { id: bookingId },
        transaction: t
      });

      await Notification.create({
        userId: booking.userId,
        bookingId,
        type: "BOOKING_CANCELLED",
        message: `Your booking for ${(booking as any).Bungalow.name} has been cancelled. ${reason ? `Reason: ${reason}` : ""}`,
      }, { transaction: t });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Cancellation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to cancel booking" },
      { status: 500 }
    );
  }
}
