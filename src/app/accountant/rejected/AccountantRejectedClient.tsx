"use client";

import AccountantLayout from "@/components/accountant/AccountantLayout";
import AdminHeader from "@/components/admin/AdminHeader";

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

export default function AccountantRejectedClient({
  payments,
  session,
}: {
  payments: PaymentItem[];
  session: Session;
}) {
  return (
    <AccountantLayout>
      <AdminHeader
        title="Rejected Payments"
        description="List of payments that have been rejected or marked as suspected fraud."
        userName={session?.user?.name}
      />

      {payments.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 shadow-sm text-center">
          <p className="text-gray-600">No rejected payments.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((p) => {
            const start = new Date(p.booking.checkInDate).toLocaleDateString();
            const end = new Date(p.booking.checkOutDate).toLocaleDateString();
            const rejected = new Date(p.createdAt).toLocaleString(undefined, {
              dateStyle: "short",
              timeStyle: "short",
            });

            const isImage = p.slipFile.mimeType.startsWith("image/");
            const isFraud = p.status === "SUSPECTED_FRAUD";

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
                      Rejected: {rejected}
                    </p>
                    <span
                      className={`inline-block mt-2 px-2 py-1 text-xs rounded-full ${
                        isFraud
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {isFraud ? "⚠️ Suspected Fraud" : "❌ Rejected"}
                    </span>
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
                          className="max-h-48 rounded border object-contain cursor-pointer hover:opacity-80"
                        />
                      </a>
                    ) : (
                      <a
                        href={p.slipFile.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 underline text-xs"
                      >
                        View Document
                      </a>
                    )}
                  </div>
                  <div className="md:w-1/2">
                    <p className="text-xs font-medium mb-1 text-gray-700">Booking ID</p>
                    <p className="text-xs text-gray-600 font-mono">{p.booking.id}</p>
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
