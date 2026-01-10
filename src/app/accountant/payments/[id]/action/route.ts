// src/app/accountant/payments/[id]/action/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Payment, Booking, User, Bungalow, Notification, sequelize } from "@/models";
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
    const payment = await Payment.findByPk(paymentId, {
      include: [
        {
          model: Booking,
          include: [User, Bungalow],
        },
      ],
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

    const booking = (payment as any).Booking;
    const user = booking.User;

    await sequelize.transaction(async (t: any) => {
      if (action === "VERIFY") {
        await payment.update({ status: "VERIFIED" }, { transaction: t });
        await booking.update({ status: "PENDING_ADMIN" }, { transaction: t });

        await Notification.create({
          userId: user.id,
          bookingId: booking.id,
          type: "PAYMENT_VERIFIED",
          message: `Your payment for ${booking.Bungalow.name} has been verified. Booking is pending admin approval.`,
        }, { transaction: t });
      } else if (action === "REJECT") {
        await payment.update({ status: "NOT_VERIFIED" }, { transaction: t });
        await booking.update({ status: "REJECTED" }, { transaction: t });

        await Notification.create({
          userId: user.id,
          bookingId: booking.id,
          type: "PAYMENT_REJECTED",
          message:
            `Your payment for ${booking.Bungalow.name} could not be verified. ` +
            `The booking has been rejected. Please contact the accounts office.`,
        }, { transaction: t });
      } else if (action === "FRAUD") {
        await payment.update({ status: "SUSPECTED_FRAUD" }, { transaction: t });
        await booking.update({ status: "REJECTED" }, { transaction: t });
        await user.update({ isLocked: true }, { transaction: t });

        await Notification.create({
          userId: user.id,
          bookingId: booking.id,
          type: "FRAUD_LOCK",
          message:
            "Your account has been locked due to suspected fraudulent payment activity. Please contact administration.",
        }, { transaction: t });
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
