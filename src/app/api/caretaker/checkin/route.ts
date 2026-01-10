import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Booking, User, Bungalow, CheckInLog, Notification } from "@/models";
import sequelize from "@/lib/sequelize";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "CARETAKER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { bookingId, nicVerified, peopleCount, notes } = body;

  if (!bookingId || !nicVerified || !peopleCount) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [User, Bungalow],
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    if (booking.status !== "APPROVED") {
      return NextResponse.json(
        { error: "Booking is not approved" },
        { status: 400 }
      );
    }

    const today = new Date();
    const checkInDate = new Date(booking.checkInDate);

    if (
      today.getDate() !== checkInDate.getDate() ||
      today.getMonth() !== checkInDate.getMonth() ||
      today.getFullYear() !== checkInDate.getFullYear()
    ) {
      return NextResponse.json(
        { error: "Check-in date does not match today" },
        { status: 400 }
      );
    }

    await sequelize.transaction(async (t) => {
      await CheckInLog.create({
        bookingId,
        caretakerId: (session.user as any).id,
        nicVerified,
        peopleCount: parseInt(peopleCount),
        notes: notes || null,
      }, { transaction: t });

      await Booking.update(
        { checkedInAt: new Date() },
        { where: { id: bookingId }, transaction: t }
      );

      await Notification.create({
        userId: booking.userId,
        bookingId,
        type: "CHECKED_IN",
        message: `You have been checked in at ${(booking as any).Bungalow.name}`,
      }, { transaction: t });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Check-in error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to check in" },
      { status: 500 }
    );
  }
}
