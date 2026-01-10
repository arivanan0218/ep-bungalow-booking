import { NextRequest, NextResponse } from "next/server";
import { Room, Bed } from "@/models";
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

    await Room.update(updateData, {
      where: { id: roomId },
    });

    const room = await Room.findByPk(roomId);

    // Handle bed creation/update for dorms
    if (type === "DORM" && totalBeds !== undefined) {
      // Get existing beds
      const existingBeds = await Bed.findAll({
        where: { roomId },
      });

      const currentBedCount = existingBeds.length;
      const targetBedCount = parseInt(totalBeds) || 0;

      if (targetBedCount > currentBedCount) {
        // Create additional beds
        const bedsToCreate = targetBedCount - currentBedCount;
        const bedData = [];
        for (let i = 1; i <= bedsToCreate; i++) {
          bedData.push({
            roomId,
            bedLabel: `Bed ${currentBedCount + i}`,
            isActive: true,
          });
        }
        await Bed.bulkCreate(bedData);
      } else if (targetBedCount < currentBedCount) {
        // Delete excess beds
        const bedsToDelete = existingBeds.slice(targetBedCount);
        await Bed.destroy({
          where: {
            id: bedsToDelete.map(b => b.id),
          },
        });
      }
    }

    return NextResponse.json({ room });
  } catch (err: any) {
    console.error("Error updating room:", err);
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
    await Bed.destroy({
      where: { roomId },
    });

    // Delete the room
    await Room.destroy({
      where: { id: roomId },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Error deleting room:", err);
    return NextResponse.json(
      {
        error: "Failed to delete room",
        details: err.message
      },
      { status: 500 }
    );
  }
}
