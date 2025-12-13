"use client";

import { useState } from "react";

type RoomInfo = {
  room: {
    id: string;
    name: string;
    type: string;
  };
};

type GuestInfo = {
  id: string;
  name: string;
  relationship: string;
  nic: string | null;
};

type FileInfo = {
  url: string;
  mimeType: string;
};

type PaymentInfo = {
  id: string;
  amount: string;
  status: string;
  slipFile: FileInfo;
};

type DocumentInfo = {
  id: string;
  type: string;
  file: FileInfo;
};

type BookingItem = {
  id: string;
  status: string;
  createdAt: string;
  checkInDate: string;
  checkOutDate: string;
  user: {
    name: string;
    email: string;
  };
  bungalow: {
    name: string;
  };
  rooms: RoomInfo[];
  guests: GuestInfo[];
  payments: PaymentInfo[];
  documents: DocumentInfo[];
};

export default function AdminBookingsClient({
  bookings: initialBookings,
}: {
  bookings: BookingItem[];
}) {
  const [bookings, setBookings] = useState<BookingItem[]>(initialBookings);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleAction(
    bookingId: string,
    action: "APPROVE" | "REJECT"
  ) {
    setError("");
    setLoadingId(bookingId);
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Action failed");
      }

      // remove from list (handled)
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoadingId(null);
    }
  }

  if (bookings.length === 0) {
    return (
      <div className="bg-white border rounded-lg p-4 shadow-sm text-sm">
        <p className="text-gray-500">No bookings pending admin approval.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded">
          {error}
        </p>
      )}

      {bookings.map((b) => {
        const start = new Date(b.checkInDate).toLocaleDateString();
        const end = new Date(b.checkOutDate).toLocaleDateString();
        const created = new Date(b.createdAt).toLocaleString(undefined, {
          dateStyle: "short",
          timeStyle: "short",
        });

        const payment = b.payments[0];
        const approvalDoc = b.documents.find(
          (d) => d.type === "APPROVAL_FORM"
        );

        return (
          <div
            key={b.id}
            className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            {/* Header Section */}
            <div className="flex justify-between items-start mb-4 pb-4 border-b">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  {b.bungalow.name}
                </h3>
                <p className="text-sm font-medium text-gray-700">
                  {start} — {end}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  <span className="font-medium">Applicant:</span> {b.user.name} ({b.user.email})
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-medium">Rooms:</span>{" "}
                  {b.rooms.map((r) => r.room.name).join(", ") || "N/A"}
                </p>
              </div>
              <div className="text-right ml-4">
                <div className="mb-3">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Booking Status
                  </p>
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                    {b.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-3">
                  <span className="font-medium">Submitted:</span> {created}
                </p>
                {payment && (
                  <div className="bg-gray-50 rounded p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                      Amount
                    </p>
                    <p className="text-lg font-bold text-gray-900 mb-1">
                      {payment.amount}
                    </p>
                    <span className="inline-block px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-800">
                      Payment: {payment.status}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Guests Section */}
            {b.guests.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-900 mb-2">
                  Guests ({b.guests.length})
                </p>
                <ul className="space-y-1">
                  {b.guests.map((g) => (
                    <li key={g.id} className="text-sm text-gray-700 pl-4 border-l-2 border-gray-200">
                      <span className="font-medium">{g.name}</span> – {g.relationship}
                      {g.nic ? ` (NIC: ${g.nic})` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Documents Section */}
            <div className="grid gap-4 md:grid-cols-2 mb-4">
              <div className="bg-gray-50 rounded p-4">
                <p className="text-sm font-semibold text-gray-900 mb-2">
                  Approval Form (Head of Dept)
                </p>
                {approvalDoc ? (
                  <a
                    href={approvalDoc.file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 underline font-medium"
                  >
                    View approval form
                  </a>
                ) : (
                  <p className="text-sm text-gray-500 italic">
                    No approval form attached.
                  </p>
                )}
              </div>

              <div className="bg-gray-50 rounded p-4">
                <p className="text-sm font-semibold text-gray-900 mb-2">
                  Payment Slip
                </p>
                {payment ? (
                  payment.slipFile.mimeType.startsWith("image/") ? (
                    <a
                      href={payment.slipFile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 underline font-medium"
                    >
                      View slip document
                    </a>
                  ) : (
                    <a
                      href={payment.slipFile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 underline font-medium"
                    >
                      View slip document
                    </a>
                  )
                ) : (
                  <p className="text-sm text-gray-500 italic">
                    No payment slip found.
                  </p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                disabled={loadingId === b.id}
                onClick={() => handleAction(b.id, "APPROVE")}
                className="flex-1 px-4 py-2 rounded-lg bg-green-600 text-white font-medium text-sm hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loadingId === b.id ? "Processing..." : "Approve"}
              </button>
              <button
                type="button"
                disabled={loadingId === b.id}
                onClick={() => handleAction(b.id, "REJECT")}
                className="flex-1 px-4 py-2 rounded-lg bg-red-600 text-white font-medium text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loadingId === b.id ? "Processing..." : "Reject"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
