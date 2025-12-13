// src/app/api/accountant/payments/[paymentId]/action/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ paymentId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "ACCOUNTANT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { paymentId } = await params;
    const body = await req.json();
    const { action } = body;

    if (!action || !["VERIFY", "REJECT", "FRAUD"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Find the payment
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

    // Map action to payment status
    let newPaymentStatus: "VERIFIED" | "NOT_VERIFIED" | "SUSPECTED_FRAUD";
    let newBookingStatus: string | undefined;
    let notificationMessage: string;
    let notificationType: string;

    switch (action) {
      case "VERIFY":
        newPaymentStatus = "VERIFIED";
        newBookingStatus = "PENDING_ADMIN";
        notificationType = "PAYMENT_VERIFIED";
        notificationMessage = `Your payment for ${payment.booking.bungalow.name} has been verified and is now pending admin approval.`;
        break;
      case "REJECT":
        newPaymentStatus = "NOT_VERIFIED";
        newBookingStatus = "PAYMENT_REJECTED";
        notificationType = "PAYMENT_REJECTED";
        notificationMessage = `Your payment for ${payment.booking.bungalow.name} could not be verified. Please check your payment slip and resubmit.`;
        break;
      case "FRAUD":
        newPaymentStatus = "SUSPECTED_FRAUD";
        newBookingStatus = "REJECTED";
        notificationType = "SUSPECTED_FRAUD";
        notificationMessage = `Your booking for ${payment.booking.bungalow.name} has been flagged for suspected fraud and has been rejected.`;
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Update payment status
    await prisma.payment.update({
      where: { id: paymentId },
      data: { status: newPaymentStatus },
    });

    // Update booking status if needed
    if (newBookingStatus) {
      await prisma.booking.update({
        where: { id: payment.booking.id },
        data: { status: newBookingStatus },
      });
    }

    // Create notification for user
    await prisma.notification.create({
      data: {
        userId: payment.booking.user.id,
        bookingId: payment.booking.id,
        type: notificationType,
        message: notificationMessage,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Payment status updated successfully",
    });
  } catch (error: any) {
    console.error("Error updating payment:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
