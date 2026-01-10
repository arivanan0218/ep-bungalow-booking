// src/app/user/bungalows/[id]/availability/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Room } from "@/models";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { id: bungalowId } = await params;
  const { searchParams } = new URL(req.url);

  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const roomType = searchParams.get("roomType"); // AC / NON_AC / DORM or undefined

  // In Day 2 we ignore real booking logic and just return all rooms as available.
  // Later we will add date-range conflict checks.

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
    available: true, // STUB: treat all as available for now
  }));

  return NextResponse.json({ rooms: response, meta: { start, end } });
}
