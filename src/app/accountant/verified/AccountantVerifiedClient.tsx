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

export default function AccountantVerifiedClient({
  payments,
  session,
}: {
  payments: PaymentItem[];
  session: Session;
}) {
  return (
    <AccountantLayout>
      <AdminHeader
        title="Verified Payments"
        description="History of payments that have been verified and approved."
        userName={session?.user?.name}
      />

      {payments.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 shadow-sm text-center">
          <p className="text-gray-600">No verified payments yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((p) => {
            const start = new Date(p.booking.checkInDate).toLocaleDateString();
            const end = new Date(p.booking.checkOutDate).toLocaleDateString();
            const verified = new Date(p.createdAt).toLocaleString(undefined, {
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
                    <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      ✅ Verified
                    </span>
                    <p className="font-semibold text-gray-900 mt-2">{p.amount}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Verified: {verified}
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
                        className="text-blue-600 hover:underline text-xs"
                      >
                        View Payment Slip
                      </a>
                    )}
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
