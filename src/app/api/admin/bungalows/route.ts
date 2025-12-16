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
  const { name, location, googleMapLink, facilities, bungalowType, description, coverImage } = body || {};

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  try {
    const bungalow = await prisma.bungalow.create({
      data: {
        name,
        location: location || null,
        googleMapLink: googleMapLink || null,
        facilities: facilities || null,
        bungalowType: bungalowType || null,
        description: description || null,
        coverImage: coverImage || null,
        isActive: true,
      },
    });

    return NextResponse.json({ bungalow });
  } catch (err: any) {
    console.error("Error creating bungalow:", err);
    console.error("Error details:", {
      message: err.message,
      code: err.code,
      meta: err.meta,
    });
    return NextResponse.json(
      { 
        error: "Failed to create bungalow",
        details: err.message 
      },
      { status: 500 }
    );
  }
}
