// src/app/api/admin/bungalows/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Bungalow } from "@/models";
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

  const { id: bungalowId } = await params;
  const body = await req.json().catch(() => null);
  const { isActive, name, location, googleMapLink, facilities, bungalowType, description, coverImage } = body || {};

  try {
    await Bungalow.update(
      {
        ...(typeof isActive === "boolean" ? { isActive } : {}),
        ...(name ? { name } : {}),
        ...(location !== undefined ? { location } : {}),
        ...(googleMapLink !== undefined ? { googleMapLink } : {}),
        ...(facilities !== undefined ? { facilities } : {}),
        ...(bungalowType !== undefined ? { bungalowType } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(coverImage !== undefined ? { coverImage } : {}),
      },
      { where: { id: bungalowId } }
    );

    const bungalow = await Bungalow.findByPk(bungalowId);

    return NextResponse.json({ bungalow });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to update bungalow" },
      { status: 500 }
    );
  }
}
