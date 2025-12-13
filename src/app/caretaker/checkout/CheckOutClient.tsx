"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Booking {
  id: string;
  checkInDate: string;
  checkOutDate: string;
  checkedInAt: string;
  user: {
    name: string;
    email: string;
  };
  bungalow: {
    name: string;
  };
  rooms: Array<{
    room: {
      name: string;
      type: string;
    };
  }>;
}

export default function CheckOutClient({ bookings }: { bookings: Booking[] }) {
  const router = useRouter();
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [maintenanceRequired, setMaintenanceRequired] = useState(false);
  const [maintenanceNotes, setMaintenanceNotes] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheckOut = async () => {
    if (!selectedBooking) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/caretaker/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: selectedBooking.id,
          maintenanceRequired,
          maintenanceNotes: maintenanceRequired ? maintenanceNotes : null,
          notes,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to check out");
      }

      alert("Guest checked out successfully!");
      setSelectedBooking(null);
      setMaintenanceRequired(false);
      setMaintenanceNotes("");
      setNotes("");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {bookings.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
          No guests currently checked in
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-1">
                    {booking.user.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    {booking.user.email}
                  </p>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Bungalow:</strong> {booking.bungalow.name}
                  </p>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Rooms:</strong>{" "}
                    {booking.rooms.map((r) => r.room.name).join(", ")}
                  </p>
                  <p className="text-sm text-gray-700">
                    <strong>Checked In:</strong>{" "}
                    {new Date(booking.checkedInAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedBooking(booking)}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Check Out
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Check-Out Details</h2>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                <strong>Guest:</strong> {selectedBooking.user.name}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Bungalow:</strong> {selectedBooking.bungalow.name}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Rooms:</strong>{" "}
                {selectedBooking.rooms.map((r) => r.room.name).join(", ")}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={maintenanceRequired}
                    onChange={(e) => setMaintenanceRequired(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium">
                    Maintenance Required
                  </span>
                </label>
              </div>

              {maintenanceRequired && (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Maintenance Notes <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={maintenanceNotes}
                    onChange={(e) => setMaintenanceNotes(e.target.value)}
                    placeholder="Describe maintenance issues..."
                    rows={3}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">
                  General Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any observations or notes..."
                  rows={3}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setSelectedBooking(null);
                  setError("");
                  setMaintenanceRequired(false);
                  setMaintenanceNotes("");
                  setNotes("");
                }}
                className="flex-1 px-4 py-2 border rounded hover:bg-gray-50"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleCheckOut}
                disabled={loading || (maintenanceRequired && !maintenanceNotes)}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? "Processing..." : "Confirm Check-Out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
