// src/app/api/rooms/[id]/beds-availability/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { id: roomId } = await params;
  const { searchParams } = new URL(req.url);

  const start = searchParams.get("start");
  const end = searchParams.get("end");

  if (!start || !end) {
    return NextResponse.json(
      { error: "start and end dates are required" },
      { status: 400 }
    );
  }

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate <= startDate) {
    return NextResponse.json(
      { error: "Invalid date range" },
      { status: 400 }
    );
  }

  const now = new Date();

  // Cleanup expired holds
  await prisma.provisionalHold.deleteMany({
    where: { expiresAt: { lt: now } },
  });

  const room = await prisma.room.findUnique({
    where: { id: roomId },
    include: { beds: true },
  });

  if (!room || !room.isActive) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  if (!room.isDorm) {
    return NextResponse.json(
      { error: "Bed-level availability is only for dorm rooms" },
      { status: 400 }
    );
  }

  const beds = room.beds.filter((b: typeof room.beds[number]) => b.isActive);
  if (beds.length === 0) {
    return NextResponse.json({ beds: [], roomGender: null });
  }

  const bedIds = beds.map((b: typeof beds[number]) => b.id);
  const keyStatuses = ["APPROVED", "PENDING_ACCOUNTANT", "PENDING_ADMIN"];

  // BookingBed records for overlapping bookings
  const bookingBeds = await prisma.bookingBed.findMany({
    where: {
      roomId,
      bedId: { in: bedIds },
      booking: {
        status: { in: keyStatuses },
        checkInDate: { lt: endDate },
        checkOutDate: { gt: startDate },
      },
    },
    include: {
      booking: true,
    },
  });

  // Compute room gender from existing bookings
  let roomGender: "MALE" | "FEMALE" | null = null;
  if (bookingBeds.length > 0) {
    roomGender = bookingBeds[0].gender;
    const mixed = bookingBeds.some((b: typeof bookingBeds[number]) => b.gender !== roomGender);
    if (mixed) {
      // Should never happen if logic enforced, but safe guard
      return NextResponse.json(
        {
          error:
            "Mixed gender state detected for this room. Please contact system administrator.",
        },
        { status: 500 }
      );
    }
  }

  // Holds for this room and beds
  const holds = await prisma.provisionalHold.findMany({
    where: {
      roomId,
      bedId: { in: bedIds },
      expiresAt: { gt: now },
      checkInDate: { lt: endDate },
      checkOutDate: { gt: startDate },
    },
  });

  const occupiedBedIds = new Set(
    bookingBeds.map((b: typeof bookingBeds[number]) => b.bedId)
  );
  const holdBedIds = new Set(
    holds.map((h: typeof holds[number]) => h.bedId!).filter(Boolean)
  );

  const bedInfo = beds.map((b: typeof beds[number]) => {
    const bookingBed = bookingBeds.find((bb: typeof bookingBeds[number]) => bb.bedId === b.id);
    const occupied = occupiedBedIds.has(b.id);
    const onHold = holdBedIds.has(b.id);
    const gender = bookingBed ? bookingBed.gender : null;

    return {
      id: b.id,
      label: b.bedLabel,
      occupied,
      onHold,
      gender, // null if free, or MALE/FEMALE if booked
    };
  });

  return NextResponse.json({
    roomGender,
    beds: bedInfo,
  });
}
