// src/app/api/admin/bungalows/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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
  const { isActive } = body || {};

  try {
    const bungalow = await prisma.bungalow.update({
      where: { id: bungalowId },
      data: {
        ...(typeof isActive === "boolean" ? { isActive } : {}),
      },
    });

    return NextResponse.json({ bungalow });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to update bungalow" },
      { status: 500 }
    );
  }
}
