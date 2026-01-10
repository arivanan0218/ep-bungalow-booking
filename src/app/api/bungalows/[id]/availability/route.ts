import { NextRequest, NextResponse } from "next/server";
import { Room, Booking, BookingRoom, ProvisionalHold, RoomBlock } from "@/models";
import { Op } from "sequelize";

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
    const rooms = await Room.findAll({
      where: {
        bungalowId,
        isActive: true,
        ...(roomType && roomType !== "ALL" ? { type: roomType } : {}),
      },
      order: [["name", "ASC"]],
    });

    const response = rooms.map((r: any) => ({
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
  await ProvisionalHold.destroy({
    where: { expiresAt: { [Op.lt]: now } },
  });

  // 2) Find rooms in this bungalow (filtered by type)
  const rooms = await Room.findAll({
    where: {
      bungalowId,
      isActive: true,
      ...(roomType && roomType !== "ALL" ? { type: roomType } : {}),
    },
    order: [["name", "ASC"]],
  });

  if (rooms.length === 0) {
    return NextResponse.json({ rooms: [], meta: { start, end } });
  }

  const roomIds = rooms.map((r: any) => r.id);

  // 3) Check overlapping bookings in key statuses
  const conflictingStatuses = [
    "APPROVED",
    "PENDING_ACCOUNTANT",
    "PENDING_ADMIN",
  ];

  const bookedRooms = await BookingRoom.findAll({
    where: {
      roomId: roomIds,
    },
    include: [{
      model: Booking,
      where: {
        status: conflictingStatuses,
        checkInDate: { [Op.lt]: endDate },
        checkOutDate: { [Op.gt]: startDate },
      }
    }]
  });

  const bookedSet = new Set(bookedRooms.map((b: any) => b.roomId));

  // 4) Check overlapping provisional holds
  const holds = await ProvisionalHold.findAll({
    where: {
      bungalowId,
      roomId: roomIds,
      expiresAt: { [Op.gt]: now },
      checkInDate: { [Op.lt]: endDate },
      checkOutDate: { [Op.gt]: startDate },
    },
    attributes: ["roomId"],
  });

  const heldSet = new Set(holds.map((h: any) => h.roomId).filter(Boolean));

  // 5) Check room blocks
  const blocks = await RoomBlock.findAll({
    where: {
      roomId: roomIds,
      startDate: { [Op.lt]: endDate },
      endDate: { [Op.gt]: startDate },
    },
    attributes: ["roomId"],
  });

  const blockedSet = new Set(blocks.map((b: any) => b.roomId));

  // 6) Build response
  const response = rooms.map((r: any) => {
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
