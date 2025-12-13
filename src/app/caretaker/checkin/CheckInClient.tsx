"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Booking {
  id: string;
  checkInDate: string;
  checkOutDate: string;
  user: {
    name: string;
    email: string;
    nic?: string;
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
  guests: Array<{
    name: string;
    relationship: string;
  }>;
}

export default function CheckInClient({ bookings }: { bookings: Booking[] }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [nicVerified, setNicVerified] = useState("");
  const [peopleCount, setPeopleCount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const filteredBookings = bookings.filter(
    (b) =>
      b.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.user.nic && b.user.nic.includes(searchTerm))
  );

  const handleCheckIn = async () => {
    if (!selectedBooking) return;

    if (!nicVerified || !peopleCount) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/caretaker/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: selectedBooking.id,
          nicVerified,
          peopleCount: parseInt(peopleCount),
          notes,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to check in");
      }

      alert("Guest checked in successfully!");
      setSelectedBooking(null);
      setNicVerified("");
      setPeopleCount("");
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
      <div className="bg-white p-6 rounded-lg shadow">
        <label className="block text-sm font-medium mb-2">
          Search by Name, Email, or NIC
        </label>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Enter name, email, or NIC..."
          className="w-full border rounded px-3 py-2"
        />
      </div>

      {filteredBookings.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
          {searchTerm
            ? "No bookings found matching your search"
            : "No check-ins scheduled for today"}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredBookings.map((booking) => (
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
                    {booking.user.nic && ` • NIC: ${booking.user.nic}`}
                  </p>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Bungalow:</strong> {booking.bungalow.name}
                  </p>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Rooms:</strong>{" "}
                    {booking.rooms.map((r) => r.room.name).join(", ")}
                  </p>
                  <p className="text-sm text-gray-700">
                    <strong>Guests:</strong> {booking.guests.length + 1} people
                    {booking.guests.length > 0 &&
                      ` (${booking.guests.map((g) => g.name).join(", ")})`}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedBooking(booking)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Check In
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Check-In Details</h2>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                <strong>Guest:</strong> {selectedBooking.user.name}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Bungalow:</strong> {selectedBooking.bungalow.name}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  NIC Verified <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={nicVerified}
                  onChange={(e) => setNicVerified(e.target.value)}
                  placeholder="Enter verified NIC number"
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Number of People Arrived <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={peopleCount}
                  onChange={(e) => setPeopleCount(e.target.value)}
                  placeholder="Enter count"
                  min="1"
                  className="w-full border rounded px-3 py-2"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Expected: {selectedBooking.guests.length + 1} people
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special notes or observations..."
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
                }}
                className="flex-1 px-4 py-2 border rounded hover:bg-gray-50"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleCheckIn}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Processing..." : "Confirm Check-In"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
