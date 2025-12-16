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

  const { id: bungalowId } = await params;
  const body = await req.json().catch(() => null);
  const { name, type, bathroomType, facilities, totalBeds, capacity, photos } = body || {};

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Room name is required" }, { status: 400 });
  }

  if (!type || typeof type !== "string") {
    return NextResponse.json({ error: "Room type is required" }, { status: 400 });
  }

  try {
    const isDorm = type === "DORM";
    
    const room = await prisma.room.create({
      data: {
        bungalowId,
        name,
        type,
        capacity: capacity || 1,
        isDorm,
        isActive: true,
      },
    });

    // If it's a dorm and totalBeds is specified, create bed records
    if (isDorm && totalBeds && totalBeds > 0) {
      const bedPromises = [];
      for (let i = 1; i <= totalBeds; i++) {
        bedPromises.push(
          prisma.bed.create({
            data: {
              roomId: room.id,
              bedLabel: `Bed ${i}`,
              isActive: true,
            },
          })
        );
      }
      await Promise.all(bedPromises);
    }

    return NextResponse.json({ room });
  } catch (err: any) {
    console.error("Error creating room:", err);
    console.error("Error details:", {
      message: err.message,
      code: err.code,
      meta: err.meta,
    });
    return NextResponse.json(
      { 
        error: "Failed to create room",
        details: err.message 
      },
      { status: 500 }
    );
  }
}
