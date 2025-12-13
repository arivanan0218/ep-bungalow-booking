// src/app/api/accountant/payments/[id]/action/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ACCOUNTANT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: paymentId } = await params;
  const body = await req.json().catch(() => null);
  const action = body?.action as "VERIFY" | "REJECT" | "FRAUD" | undefined;

  if (!action) {
    return NextResponse.json({ error: "Missing action" }, { status: 400 });
  }

  try {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          include: {
            user: true,
            bungalow: true,
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    if (payment.status !== "PENDING") {
      return NextResponse.json(
        { error: "Payment is not pending" },
        { status: 400 }
      );
    }

    const booking = payment.booking;
    const user = booking.user;

    await prisma.$transaction(async (tx: any) => {
      if (action === "VERIFY") {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: "VERIFIED" },
        });

        await tx.booking.update({
          where: { id: booking.id },
          data: { status: "PENDING_ADMIN" },
        });

        await tx.notification.create({
          data: {
            userId: user.id,
            bookingId: booking.id,
            type: "PAYMENT_VERIFIED",
            message: `Your payment for ${booking.bungalow.name} has been verified. Booking is pending admin approval.`,
          },
        });
      } else if (action === "REJECT") {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: "NOT_VERIFIED" },
        });

        await tx.booking.update({
          where: { id: booking.id },
          data: { status: "REJECTED" },
        });

        await tx.notification.create({
          data: {
            userId: user.id,
            bookingId: booking.id,
            type: "PAYMENT_REJECTED",
            message:
              `Your payment for ${booking.bungalow.name} could not be verified. ` +
              `The booking has been rejected. Please contact the accounts office.`,
          },
        });
      } else if (action === "FRAUD") {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: "SUSPECTED_FRAUD" },
        });

        await tx.booking.update({
          where: { id: booking.id },
          data: { status: "REJECTED" },
        });

        await tx.user.update({
          where: { id: user.id },
          data: { isLocked: true },
        });

        await tx.notification.create({
          data: {
            userId: user.id,
            bookingId: booking.id,
            type: "FRAUD_LOCK",
            message:
              "Your account has been locked due to suspected fraudulent payment activity. Please contact administration.",
          },
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to update payment" },
      { status: 500 }
    );
  }
}
