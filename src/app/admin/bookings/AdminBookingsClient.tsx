"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";

type RoomInfo = {
  room: {
    id: string;
    name: string;
    type: string;
  };
};

type BedInfo = {
  id: string;
  bedId: string;
  gender: string;
  bed: {
    bedLabel: string;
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
  beds: BedInfo[];
  guests: GuestInfo[];
  payments: PaymentInfo[];
  documents: DocumentInfo[];
};

export default function AdminBookingsClient({
  bookings: initialBookings,
}: {
  bookings: BookingItem[];
}) {
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingItem[]>(initialBookings);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBungalow, setSelectedBungalow] = useState("all");
  const [selectedRoom, setSelectedRoom] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const bungalows = useMemo(() => {
    const unique = new Set(bookings.map(b => b.bungalow.name));
    return Array.from(unique);
  }, [bookings]);

  const rooms = useMemo(() => {
    const unique = new Set(
      bookings.flatMap(b => b.rooms.map(r => r.room.name))
    );
    return Array.from(unique);
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const matchesSearch = 
        b.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.bungalow.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesBungalow = selectedBungalow === "all" || b.bungalow.name === selectedBungalow;
      
      const matchesRoom = selectedRoom === "all" || 
        b.rooms.some(r => r.room.name === selectedRoom);
      
      const matchesStatus = 
        statusFilter === "all" ||
        (statusFilter === "pending" && b.status === "PENDING_ADMIN") ||
        (statusFilter === "approved" && b.status === "APPROVED") ||
        (statusFilter === "rejected" && b.status === "REJECTED");
      
      const bookingStart = new Date(b.checkInDate);
      const bookingEnd = new Date(b.checkOutDate);
      const filterStart = startDate ? new Date(startDate) : null;
      const filterEnd = endDate ? new Date(endDate) : null;
      
      const matchesDateRange = 
        (!filterStart || bookingStart >= filterStart) &&
        (!filterEnd || bookingEnd <= filterEnd);
      
      return matchesSearch && matchesBungalow && matchesRoom && matchesStatus && matchesDateRange;
    });
  }, [bookings, searchTerm, selectedBungalow, selectedRoom, statusFilter, startDate, endDate]);

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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

      setBookings((prev) => prev.map((b) => 
        b.id === bookingId ? { ...b, status: action === "APPROVE" ? "APPROVED" : "REJECTED" } : b
      ));
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoadingId(null);
    }
  }

  const getPaymentBadgeColor = (status: string) => {
    switch (status) {
      case "VERIFIED":
        return "bg-green-100 text-green-700";
      case "NOT_VERIFIED":
        return "bg-red-100 text-red-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-600 text-white";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      case "PENDING_ADMIN":
      case "PENDING_ACCOUNTANT":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setStatusFilter("all")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
            statusFilter === "all"
              ? "border-purple-600 text-purple-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          All Bookings
        </button>
        <button
          onClick={() => setStatusFilter("pending")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
            statusFilter === "pending"
              ? "border-purple-600 text-purple-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setStatusFilter("approved")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
            statusFilter === "approved"
              ? "border-purple-600 text-purple-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setStatusFilter("rejected")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
            statusFilter === "rejected"
              ? "border-purple-600 text-purple-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Rejected
        </button>
      </div>

      {/* Header with Title and Date Filters */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Bookings
          </h1>
          <p className="text-sm text-gray-600">
            Review, filter, and manage all booking applications.
          </p>
        </div>
        
        {/* Date Range Filters */}
        <div className="flex items-center gap-3">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 w-[170px]"
          />
        </div>
        <span className="text-gray-500 text-sm font-medium">to</span>
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 w-[170px]"
          />
        </div>
        </div>
      </div>

      {/* Search and Filters Row */}
      <div className="flex gap-3">
        {/* Search */}
        <div className="flex-1 relative max-w-sm">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search for..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 text-sm placeholder:text-gray-400"
          />
        </div>

        {/* Bungalow Filter */}
        <div className="relative">
          <select
            value={selectedBungalow}
            onChange={(e) => setSelectedBungalow(e.target.value)}
            className="appearance-none pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-700 text-sm w-[200px] cursor-pointer"
          >
            <option value="all">Select bungalow</option>
            {bungalows.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Room Filter */}
        <div className="relative">
          <select
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
            className="appearance-none pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-700 text-sm w-[180px] cursor-pointer"
          >
            <option value="all">Select room</option>
            {rooms.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white border-b border-gray-200">
              <tr>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Booking ID
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Applicant Name
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Bungalow
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Room / Bed
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Check-in
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Check-out
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Payment
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Admin Status
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-700">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedBookings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-gray-500 text-sm">
                    No bookings found
                  </td>
                </tr>
              ) : (
                paginatedBookings.map((b) => {
                  const payment = b.payments[0];
                  const roomBedInfo = b.beds.length > 0
                    ? `${b.beds[0].bed.bedLabel} (${b.beds[0].gender})`
                    : b.rooms.map(r => `${r.room.name} (${r.room.type})`).join(", ");

                  return (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3.5 text-sm text-gray-900">
                        {b.id.substring(0, 8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-900">
                        {b.user.name}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-900">
                        {b.bungalow.name}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-900">
                        {roomBedInfo}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-900">
                        {new Date(b.checkInDate).toLocaleDateString('en-CA')}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-900">
                        {new Date(b.checkOutDate).toLocaleDateString('en-CA')}
                      </td>
                      <td className="px-4 py-3.5">
                        {payment ? (
                          <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-md ${getPaymentBadgeColor(payment.status)}`}>
                            {payment.status === "VERIFIED" ? "Paid" : payment.status === "NOT_VERIFIED" ? "Not Paid" : "Pending"}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-md ${getStatusBadgeColor(b.status)}`}>
                          {b.status === "PENDING_ADMIN" ? "Pending" : b.status === "APPROVED" ? "Approved" : b.status === "REJECTED" ? "Rejected" : b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => router.push(`/admin/bookings/${b.id}`)}
                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                            title="View details"
                          >
                            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          {b.status === "PENDING_ADMIN" && (
                            <>
                              <button
                                onClick={() => handleAction(b.id, "APPROVE")}
                                disabled={loadingId === b.id}
                                className="px-3.5 py-1.5 bg-green-600 text-white text-xs font-medium rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleAction(b.id, "REJECT")}
                                disabled={loadingId === b.id}
                                className="px-3.5 py-1.5 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
          <div className="text-sm text-gray-600">
            Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredBookings.length)} to {Math.min(currentPage * itemsPerPage, filteredBookings.length)} of {filteredBookings.length} results
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            {Array.from({ length: Math.min(10, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 10) {
                pageNum = i + 1;
              } else if (currentPage <= 5) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 4) {
                pageNum = totalPages - 9 + i;
              } else {
                pageNum = currentPage - 4 + i;
              }
              
              if (pageNum < 1 || pageNum > totalPages) return null;
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`min-w-[32px] h-8 px-2 rounded text-sm font-medium transition-colors ${
                    currentPage === pageNum
                      ? "bg-purple-600 text-white"
                      : "hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            {totalPages > 10 && currentPage < totalPages - 4 && (
              <span className="px-1 text-gray-400">...</span>
            )}
            
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            
            <div className="flex items-center gap-2 ml-4 pl-4 border-l border-gray-200">
              <span className="text-sm text-gray-600">Results per page:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
