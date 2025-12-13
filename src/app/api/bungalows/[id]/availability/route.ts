// src/app/api/bungalows/[id]/availability/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { id: bungalowId } = await params;
  const { searchParams } = new URL(req.url);

  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const roomType = searchParams.get("roomType"); // AC / NON_AC / DORM / ALL

  // If dates are not provided, just return rooms as "unknown" availability (true)
  if (!start || !end) {
    const rooms = await prisma.room.findMany({
      where: {
        bungalowId,
        isActive: true,
        ...(roomType && roomType !== "ALL" ? { type: roomType } : {}),
      },
      orderBy: { name: "asc" },
    });

    const response = rooms.map((r: typeof rooms[number]) => ({
      id: r.id,
      name: r.name,
      type: r.type,
      available: true,
      reason: "NO_DATE_RANGE",
    }));

    return NextResponse.json({ rooms: response, meta: { start, end } });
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

  // 1) Cleanup expired holds
  await prisma.provisionalHold.deleteMany({
    where: { expiresAt: { lt: now } },
  });

  // 2) Find rooms in this bungalow (filtered by type)
  const rooms = await prisma.room.findMany({
    where: {
      bungalowId,
      isActive: true,
      ...(roomType && roomType !== "ALL" ? { type: roomType } : {}),
    },
    orderBy: { name: "asc" },
  });

  if (rooms.length === 0) {
    return NextResponse.json({ rooms: [], meta: { start, end } });
  }

  const roomIds = rooms.map((r: typeof rooms[number]) => r.id);

  // 3) Check overlapping bookings in key statuses
  const conflictingStatuses = [
    "APPROVED",
    "PENDING_ACCOUNTANT",
    "PENDING_ADMIN",
  ];

  const bookedRooms = await prisma.bookingRoom.findMany({
    where: {
      roomId: { in: roomIds },
      booking: {
        status: { in: conflictingStatuses },
        checkInDate: { lt: endDate },
        checkOutDate: { gt: startDate },
      },
    },
    select: {
      roomId: true,
    },
  });

  const bookedSet = new Set(bookedRooms.map((b: typeof bookedRooms[number]) => b.roomId));

  // 4) Check overlapping provisional holds
  const holds = await prisma.provisionalHold.findMany({
    where: {
      bungalowId,
      roomId: { in: roomIds },
      expiresAt: { gt: now },
      checkInDate: { lt: endDate },
      checkOutDate: { gt: startDate },
    },
    select: { roomId: true },
  });

  const heldSet = new Set(holds.map((h: typeof holds[number]) => h.roomId!).filter(Boolean));

  // 5) Check room blocks
  const blocks = await prisma.roomBlock.findMany({
    where: {
      roomId: { in: roomIds },
      startDate: { lt: endDate },
      endDate: { gt: startDate },
    },
    select: { roomId: true },
  });

  const blockedSet = new Set(blocks.map((b: typeof blocks[number]) => b.roomId));

  // 6) Build response
  const response = rooms.map((r: typeof rooms[number]) => {
    let available = true;
    let reason = "AVAILABLE";

    if (bookedSet.has(r.id)) {
      available = false;
      reason = "BOOKED";
    } else if (heldSet.has(r.id)) {
      available = false;
      reason = "ON_HOLD";
    } else if (blockedSet.has(r.id)) {
      available = false;
      reason = "BLOCKED";
    }

    return {
      id: r.id,
      name: r.name,
      type: r.type,
      available,
      reason,
    };
  });

  return NextResponse.json({ rooms: response, meta: { start, end } });
}
