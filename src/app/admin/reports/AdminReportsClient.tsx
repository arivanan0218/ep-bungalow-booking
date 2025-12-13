"use client";

import { useState } from "react";

interface Stats {
  totalBookings: number;
  approvedBookings: number;
  pendingBookings: number;
  rejectedBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  noShowBookings: number;
  totalRevenue: number;
  bookingsByBungalow: Array<{
    bungalowId: string;
    bungalowName: string;
    count: number;
  }>;
  recentBookings: Array<{
    id: string;
    checkInDate: string;
    checkOutDate: string;
    status: string;
    createdAt: string;
    user: { name: string; email: string };
    bungalow: { name: string };
    payments: Array<{ amount: string; status: string }>;
  }>;
}

export default function AdminReportsClient({ stats }: { stats: Stats }) {
  const [dateRange, setDateRange] = useState<"all" | "month" | "week">("all");

  const exportToCSV = () => {
    const csvData = stats.recentBookings.map((b) => ({
      ID: b.id,
      User: b.user.name,
      Email: b.user.email,
      Bungalow: b.bungalow.name,
      CheckIn: new Date(b.checkInDate).toLocaleDateString(),
      CheckOut: new Date(b.checkOutDate).toLocaleDateString(),
      Status: b.status,
      Amount: b.payments[0]?.amount || "0",
      Created: new Date(b.createdAt).toLocaleDateString(),
    }));

    const headers = Object.keys(csvData[0] || {}).join(",");
    const rows = csvData.map((row) => Object.values(row).join(","));
    const csv = [headers, ...rows].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookings-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Total Bookings</h3>
          <p className="text-3xl font-bold text-gray-900">
            {stats.totalBookings}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Approved</h3>
          <p className="text-3xl font-bold text-green-600">
            {stats.approvedBookings}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Completed: {stats.completedBookings}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Pending</h3>
          <p className="text-3xl font-bold text-yellow-600">
            {stats.pendingBookings}
          </p>
          <p className="text-xs text-gray-500 mt-1">Awaiting approval</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Total Revenue</h3>
          <p className="text-3xl font-bold text-blue-600">
            Rs. {stats.totalRevenue.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1">Verified payments</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Rejected</h3>
          <p className="text-2xl font-bold text-red-600">
            {stats.rejectedBookings}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">Cancelled</h3>
          <p className="text-2xl font-bold text-orange-600">
            {stats.cancelledBookings}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-600 mb-2">No-Shows</h3>
          <p className="text-2xl font-bold text-purple-600">
            {stats.noShowBookings}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Bookings by Bungalow</h2>
        <div className="space-y-3">
          {stats.bookingsByBungalow.map((item) => (
            <div
              key={item.bungalowId}
              className="flex justify-between items-center border-b pb-2"
            >
              <span className="font-medium">{item.bungalowName}</span>
              <span className="text-gray-600">{item.count} bookings</span>
            </div>
          ))}
          {stats.bookingsByBungalow.length === 0 && (
            <p className="text-gray-500 text-center py-4">No bookings yet</p>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Recent Bookings</h2>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Export to CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Bungalow
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Check-In
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {stats.recentBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-gray-900">
                      {booking.user.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {booking.user.email}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {booking.bungalow.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {new Date(booking.checkInDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        booking.status === "APPROVED"
                          ? "bg-green-100 text-green-800"
                          : booking.status === "PENDING_ADMIN"
                          ? "bg-yellow-100 text-yellow-800"
                          : booking.status === "REJECTED"
                          ? "bg-red-100 text-red-800"
                          : booking.status === "COMPLETED"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    Rs. {booking.payments[0]?.amount || "0"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {stats.recentBookings.length === 0 && (
            <p className="text-gray-500 text-center py-8">
              No bookings to display
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
