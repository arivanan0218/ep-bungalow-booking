import { NextRequest, NextResponse } from "next/server";
import { Room } from "@/models";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: roomId } = await params;
  const body = await req.json().catch(() => null);
  const { isActive } = body || {};

  try {
    await Room.update(
      { ...(typeof isActive === "boolean" ? { isActive } : {}) },
      { where: { id: roomId } }
    );

    const room = await Room.findByPk(roomId);

    return NextResponse.json({ room });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to update room" },
      { status: 500 }
    );
  }
}
