import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { RoomBlock, Room, Bungalow } from "@/models";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const blocks = await RoomBlock.findAll({
      include: [
        {
          model: Room,
          include: [Bungalow],
        },
      ],
      order: [["startDate", "ASC"]],
    });

    return NextResponse.json(blocks);
  } catch (error: any) {
    console.error("Error fetching blocks:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch blocks" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { roomId, startDate, endDate, reason } = body;

    if (!roomId || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      return NextResponse.json(
        { error: "End date must be after start date" },
        { status: 400 }
      );
    }

    const block = await RoomBlock.create({
      roomId,
      startDate: start,
      endDate: end,
      reason: reason || "Maintenance",
    });

    const fullBlock = await RoomBlock.findByPk(block.id, {
      include: [
        {
          model: Room,
          include: [Bungalow],
        },
      ],
    });

    return NextResponse.json(fullBlock);
  } catch (error: any) {
    console.error("Error creating block:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create block" },
      { status: 500 }
    );
  }
}
