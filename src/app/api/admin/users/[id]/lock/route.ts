import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id: userId } = await params;
    const body = await req.json();
    const { lock } = body;

    if (typeof lock !== "boolean") {
      return NextResponse.json(
        { error: "Invalid lock parameter" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.role !== "USER") {
      return NextResponse.json(
        { error: "Cannot lock/unlock non-user accounts" },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: userId },
      data: { isLocked: lock },
    });

    if (lock) {
      await prisma.notification.create({
        data: {
          userId,
          type: "ACCOUNT_LOCKED",
          message:
            "Your account has been locked by administration. Please contact support for assistance.",
        },
      });
    } else {
      await prisma.notification.create({
        data: {
          userId,
          type: "ACCOUNT_UNLOCKED",
          message: "Your account has been unlocked. You can now make bookings.",
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error toggling user lock:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update user" },
      { status: 500 }
    );
  }
}
