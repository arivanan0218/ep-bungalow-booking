"use client";

import { useState } from "react";
import AccountantLayout from "@/components/accountant/AccountantLayout";
import AdminHeader from "@/components/admin/AdminHeader";
import { useToast } from "@/components/Toast";

type PaymentStatus = "PENDING" | "VERIFIED" | "NOT_VERIFIED" | "SUSPECTED_FRAUD";

type PaymentItem = {
  id: string;
  amount: string;
  status: PaymentStatus;
  createdAt: string;
  slipFile: {
    url: string;
    mimeType: string;
  };
  booking: {
    id: string;
    checkInDate: string;
    checkOutDate: string;
    status: string;
    bungalow: {
      name: string;
    };
    user: {
      id: string;
      name: string;
      email: string;
    };
  };
};

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

export default function AccountantPaymentsClient({
  payments: initialPayments,
  session,
}: {
  payments: PaymentItem[];
  session: Session;
}) {
  const { showToast } = useToast();
  const [payments, setPayments] = useState<PaymentItem[]>(initialPayments);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(null);

  async function handleAction(paymentId: string, action: "VERIFY" | "REJECT" | "FRAUD") {
    setLoadingId(paymentId);
    try {
      const res = await fetch(`/api/accountant/payments/${paymentId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Action failed");
      }

      // Remove from list once handled
      setPayments((prev) => prev.filter((p) => p.id !== paymentId));
      
      const actionMessages = {
        VERIFY: "Payment verified successfully!",
        REJECT: "Payment rejected.",
        FRAUD: "Payment marked as suspected fraud."
      };
      showToast("success", actionMessages[action]);
    } catch (err: any) {
      showToast("error", err.message || "Something went wrong");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <AccountantLayout>
      <AdminHeader
        title="Pending Payments"
        description="Review bank slips and verify payments. Verified bookings will move to the admin approval queue."
        userName={session?.user?.name}
      />

      {payments.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 shadow-sm text-center">
          <p className="text-gray-600">No pending payments at the moment.</p>
        </div>
      ) : (
        <div className="space-y-4">

      {payments.map((p) => {
        const start = new Date(p.booking.checkInDate).toLocaleDateString();
        const end = new Date(p.booking.checkOutDate).toLocaleDateString();
        const created = new Date(p.createdAt).toLocaleString(undefined, {
          dateStyle: "short",
          timeStyle: "short",
        });

        const isImage = p.slipFile.mimeType.startsWith("image/");

        return (
          <div
            key={p.id}
            className="bg-white border rounded-lg p-4 shadow-sm text-sm flex flex-col gap-3"
          >
            <div className="flex justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-900">
                  {p.booking.bungalow.name}
                </p>
                <p className="text-xs text-gray-700">
                  {start} — {end}
                </p>
                <p className="text-xs text-gray-700 mt-1">
                  Applicant: {p.booking.user.name} ({p.booking.user.email})
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600">Amount</p>
                <p className="font-semibold text-gray-900">{p.amount}</p>
                <p className="text-xs text-gray-600 mt-1">
                  Submitted: {created}
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="md:w-1/2">
                <p className="text-xs font-medium mb-1 text-gray-700">Payment Slip</p>
                {isImage ? (
                  <a href={p.slipFile.url} target="_blank" rel="noreferrer">
                    <img
                      src={p.slipFile.url}
                      alt="Payment slip"
                      className="max-h-48 rounded border object-contain"
                    />
                  </a>
                ) : (
                  <a
                    href={p.slipFile.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-600 underline"
                  >
                    View slip document
                  </a>
                )}
              </div>

              <div className="md:w-1/2 flex flex-col justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-gray-700">
                    Booking Status:{" "}
                    <span className="font-medium text-gray-900">{p.booking.status}</span>
                  </p>
                  <p className="text-xs text-gray-700">
                    Payment Status:{" "}
                    <span className="font-medium text-gray-900">{p.status}</span>
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={loadingId === p.id}
                    onClick={() => handleAction(p.id, "VERIFY")}
                    className="px-3 py-1 rounded bg-green-600 text-white text-xs hover:bg-green-700 disabled:opacity-60"
                  >
                    {loadingId === p.id ? "Processing..." : "Verify"}
                  </button>
                  <button
                    type="button"
                    disabled={loadingId === p.id}
                    onClick={() => handleAction(p.id, "REJECT")}
                    className="px-3 py-1 rounded bg-yellow-500 text-white text-xs hover:bg-yellow-600 disabled:opacity-60"
                  >
                    Not Verified
                  </button>
                  <button
                    type="button"
                    disabled={loadingId === p.id}
                    onClick={() => handleAction(p.id, "FRAUD")}
                    className="px-3 py-1 rounded bg-red-600 text-white text-xs hover:bg-red-700 disabled:opacity-60"
                  >
                    Suspected Fraud
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
        </div>
      )}
    </AccountantLayout>
  );
}
