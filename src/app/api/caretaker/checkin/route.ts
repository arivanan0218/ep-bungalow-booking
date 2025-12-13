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
  const { bookingId, nicVerified, peopleCount, notes } = body;

  if (!bookingId || !nicVerified || !peopleCount) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { user: true, bungalow: true },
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

    await prisma.$transaction(async (tx: any) => {
      await tx.checkInLog.create({
        data: {
          bookingId,
          caretakerId: (session.user as any).id,
          nicVerified,
          peopleCount: parseInt(peopleCount),
          notes: notes || null,
        },
      });

      await tx.booking.update({
        where: { id: bookingId },
        data: { checkedInAt: new Date() },
      });

      await tx.notification.create({
        data: {
          userId: booking.userId,
          bookingId,
          type: "CHECKED_IN",
          message: `You have been checked in at ${booking.bungalow.name}`,
        },
      });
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
