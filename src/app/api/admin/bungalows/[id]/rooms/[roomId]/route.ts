import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string; roomId: string }>;
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: bungalowId, roomId } = await params;
  const body = await req.json().catch(() => null);
  const { name, type, bathroomType, facilities, totalBeds, capacity, photos, isActive } = body || {};

  try {
    // Build update data object
    const updateData: any = {};
    
    if (name !== undefined) updateData.name = name;
    if (type !== undefined) updateData.type = type;
    if (capacity !== undefined) updateData.capacity = capacity;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (type === "DORM") updateData.isDorm = true;

    const room = await prisma.room.update({
      where: { id: roomId },
      data: updateData,
    });

    // Handle bed creation/update for dorms
    if (type === "DORM" && totalBeds !== undefined) {
      // Get existing beds
      const existingBeds = await prisma.bed.findMany({
        where: { roomId },
      });

      const currentBedCount = existingBeds.length;
      const targetBedCount = parseInt(totalBeds) || 0;

      if (targetBedCount > currentBedCount) {
        // Create additional beds
        const bedsToCreate = targetBedCount - currentBedCount;
        const bedPromises = [];
        for (let i = 1; i <= bedsToCreate; i++) {
          bedPromises.push(
            prisma.bed.create({
              data: {
                roomId,
                bedLabel: `Bed ${currentBedCount + i}`,
                isActive: true,
              },
            })
          );
        }
        await Promise.all(bedPromises);
      } else if (targetBedCount < currentBedCount) {
        // Delete excess beds
        const bedsToDelete = existingBeds.slice(targetBedCount);
        await prisma.bed.deleteMany({
          where: {
            id: { in: bedsToDelete.map((b: { id: any; }) => b.id) },
          },
        });
      }
    }

    return NextResponse.json({ room });
  } catch (err: any) {
    console.error("Error updating room:", err);
    console.error("Error details:", {
      message: err.message,
      code: err.code,
      meta: err.meta,
    });
    return NextResponse.json(
      { 
        error: "Failed to update room",
        details: err.message 
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: bungalowId, roomId } = await params;

  try {
    // Delete associated beds first (if it's a dorm)
    await prisma.bed.deleteMany({
      where: { roomId },
    });

    // Delete the room
    await prisma.room.delete({
      where: { id: roomId },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Error deleting room:", err);
    console.error("Error details:", {
      message: err.message,
      code: err.code,
      meta: err.meta,
    });
    return NextResponse.json(
      { 
        error: "Failed to delete room",
        details: err.message 
      },
      { status: 500 }
    );
  }
}
