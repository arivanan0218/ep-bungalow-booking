// src/app/api/admin/bungalows/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { name, location, description } = body || {};

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  try {
    const bungalow = await prisma.bungalow.create({
      data: {
        name,
        location: location || null,
        description: description || null,
        isActive: true,
      },
    });

    return NextResponse.json({ bungalow });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to create bungalow" },
      { status: 500 }
    );
  }
}
