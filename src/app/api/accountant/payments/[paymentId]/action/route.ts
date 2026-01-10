import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Payment, Booking, Notification, User, Bungalow } from "@/models";
import sequelize from "@/lib/sequelize";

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
    const payment = await Payment.findByPk(paymentId, {
      include: [{
        model: Booking,
        include: [User, Bungalow]
      }],
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    // Map action to payment status
    let newPaymentStatus: "VERIFIED" | "NOT_VERIFIED" | "SUSPECTED_FRAUD";
    let newBookingStatus: string | undefined;
    let notificationMessage: string;
    let notificationType: string;

    const bungalowName = ((payment as any).Booking as any).Bungalow.name;
    const bookingId = ((payment as any).Booking as any).id;
    const userId = ((payment as any).Booking as any).userId;

    switch (action) {
      case "VERIFY":
        newPaymentStatus = "VERIFIED";
        newBookingStatus = "PENDING_ADMIN";
        notificationType = "PAYMENT_VERIFIED";
        notificationMessage = `Your payment for ${bungalowName} has been verified and is now pending admin approval.`;
        break;
      case "REJECT":
        newPaymentStatus = "NOT_VERIFIED";
        newBookingStatus = "PAYMENT_REJECTED";
        notificationType = "PAYMENT_REJECTED";
        notificationMessage = `Your payment for ${bungalowName} could not be verified. Please check your payment slip and resubmit.`;
        break;
      case "FRAUD":
        newPaymentStatus = "SUSPECTED_FRAUD";
        newBookingStatus = "REJECTED";
        notificationType = "SUSPECTED_FRAUD";
        notificationMessage = `Your booking for ${bungalowName} has been flagged for suspected fraud and has been rejected.`;
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    await sequelize.transaction(async (t) => {
      // Update payment status
      await Payment.update(
        { status: newPaymentStatus },
        { where: { id: paymentId }, transaction: t }
      );

      // Update booking status if needed
      if (newBookingStatus) {
        await Booking.update(
          { status: newBookingStatus },
          { where: { id: bookingId }, transaction: t }
        );
      }

      // Create notification for user
      await Notification.create({
        userId,
        bookingId,
        type: notificationType,
        message: notificationMessage,
      }, { transaction: t });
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
