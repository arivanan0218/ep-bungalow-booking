"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

interface FileInfo {
  url: string;
  mimeType: string;
}

interface GuestInfo {
  id: string;
  name: string;
  relationship: string;
  nic: string | null;
}

interface PaymentInfo {
  id: string;
  amount: string;
  status: string;
  slipFile: FileInfo;
}

interface DocumentInfo {
  id: string;
  type: string;
  file: FileInfo;
}

interface RoomInfo {
  room: {
    id: string;
    name: string;
    type: string;
  };
}

interface BedInfo {
  id: string;
  bedId: string;
  gender: string;
  bed: {
    bedLabel: string;
  };
}

interface Booking {
  id: string;
  status: string;
  createdAt: string;
  checkInDate: string;
  checkOutDate: string;
  user: {
    name: string;
    email: string;
    nic?: string;
    designation?: string;
    department?: string;
    officeAddress?: string;
    officeTelephone?: string;
    mobile?: string;
  };
  bungalow: {
    name: string;
  };
  rooms: RoomInfo[];
  beds: BedInfo[];
  guests: GuestInfo[];
  payments: PaymentInfo[];
  documents: DocumentInfo[];
}

export default function BookingDetailClient({ booking }: { booking: Booking }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [applicantOpen, setApplicantOpen] = useState(true);
  const [personsOpen, setPersonsOpen] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(true);
  const [documentsOpen, setDocumentsOpen] = useState(true);

  const payment = booking.payments[0];
  const approvalDoc = booking.documents.find(d => d.type === "APPROVAL_FORM");
  const roomBedInfo = booking.beds.length > 0
    ? `${booking.beds[0].bed.bedLabel} (${booking.beds[0].gender})`
    : booking.rooms.map(r => `${r.room.name} (${r.room.type})`).join(", ");

  async function handleAction(action: "APPROVE" | "REJECT") {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/bookings/${booking.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Action failed");
      }

      showToast("success", `Booking ${action === "APPROVE" ? "approved" : "rejected"} successfully`);
      router.push("/admin/bookings");
      router.refresh();
    } catch (err: any) {
      showToast("error", err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-600 text-white";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      case "PENDING_ADMIN":
      case "PENDING_ACCOUNTANT":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/bookings")}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">Detailed Booking Review</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(booking.status)}`}>
                  {booking.status === "PENDING_ADMIN" ? "Pending" : booking.status === "APPROVED" ? "Approved" : booking.status === "REJECTED" ? "Rejected" : booking.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Verify applicant credentials, payment, documents, and bungalow allocation.</p>
            </div>
          </div>
          {booking.status === "PENDING_ADMIN" && (
            <div className="flex gap-3">
              <button
                onClick={() => handleAction("REJECT")}
                disabled={loading}
                className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700 disabled:opacity-50"
              >
                Reject
              </button>
              <button
                onClick={() => handleAction("APPROVE")}
                disabled={loading}
                className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium disabled:opacity-50"
              >
                {loading ? "Processing..." : "Approve"}
              </button>
            </div>
          )}
        </div>

        {/* Applicant Details */}
        <div className="bg-white rounded-xl border border-gray-200 mb-4">
          <button
            onClick={() => setApplicantOpen(!applicantOpen)}
            className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <h3 className="text-base font-semibold text-gray-900">Applicant Details</h3>
            </div>
            <svg className={`w-5 h-5 text-gray-400 transition-transform ${applicantOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {applicantOpen && (
            <div className="px-5 pb-5 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-gray-100 pt-5">
              <div>
                <p className="text-sm text-gray-600 mb-1">Name of Applicant</p>
                <p className="text-sm font-medium text-gray-900">{booking.user.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">NIC Number</p>
                <p className="text-sm font-medium text-gray-900">{booking.user.nic || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Designation</p>
                <p className="text-sm font-medium text-gray-900">{booking.user.designation || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Department / Ministry</p>
                <p className="text-sm font-medium text-gray-900">{booking.user.department || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Office Address</p>
                <p className="text-sm font-medium text-gray-900">{booking.user.officeAddress || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Office Telephone</p>
                <p className="text-sm font-medium text-gray-900">{booking.user.officeTelephone || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Mobile Number</p>
                <p className="text-sm font-medium text-gray-900">{booking.user.mobile || booking.user.email}</p>
              </div>
            </div>
          )}
        </div>

        {/* Accompanying Persons */}
        <div className="bg-white rounded-xl border border-gray-200 mb-4">
          <button
            onClick={() => setPersonsOpen(!personsOpen)}
            className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="text-base font-semibold text-gray-900">Accompanying Persons</h3>
              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">{booking.guests.length} Persons</span>
            </div>
            <svg className={`w-5 h-5 text-gray-400 transition-transform ${personsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {personsOpen && (
            <div className="px-5 pb-5 border-t border-gray-100">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 text-xs font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 text-xs font-semibold text-gray-700">Relationship</th>
                    <th className="text-left py-3 text-xs font-semibold text-gray-700">NIC Number</th>
                  </tr>
                </thead>
                <tbody>
                  {booking.guests.map((guest) => (
                    <tr key={guest.id} className="border-b border-gray-100 last:border-0">
                      <td className="py-3 text-sm text-gray-900">{guest.name}</td>
                      <td className="py-3 text-sm text-gray-900">{guest.relationship}</td>
                      <td className="py-3 text-sm text-gray-900">{guest.nic || "N/A"}</td>
                    </tr>
                  ))}
                  {booking.guests.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-4 text-center text-sm text-gray-500">No accompanying persons</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Booking Information */}
        <div className="bg-white rounded-xl border border-gray-200 mb-4">
          <button
            onClick={() => setBookingOpen(!bookingOpen)}
            className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-base font-semibold text-gray-900">Booking Information</h3>
            </div>
            <svg className={`w-5 h-5 text-gray-400 transition-transform ${bookingOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {bookingOpen && (
            <div className="px-5 pb-5 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-gray-100 pt-5">
              <div>
                <p className="text-sm text-gray-600 mb-1">Bungalow Name</p>
                <p className="text-sm font-medium text-gray-900">{booking.bungalow.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Check-in Date</p>
                <p className="text-sm font-medium text-gray-900">{new Date(booking.checkInDate).toLocaleDateString('en-CA')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Room Type</p>
                <p className="text-sm font-medium text-gray-900">{roomBedInfo}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Check-out Date</p>
                <p className="text-sm font-medium text-gray-900">{new Date(booking.checkOutDate).toLocaleDateString('en-CA')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Room Number</p>
                <p className="text-sm font-medium text-gray-900">{booking.rooms[0]?.room.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Payment Status</p>
                <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-md ${
                  payment?.status === "VERIFIED" ? "bg-green-100 text-green-700" : 
                  payment?.status === "NOT_VERIFIED" ? "bg-red-100 text-red-700" : 
                  "bg-yellow-100 text-yellow-700"
                }`}>
                  {payment?.status === "VERIFIED" ? "Paid" : payment?.status === "NOT_VERIFIED" ? "Not Paid" : "Pending"}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Submitted Date</p>
                <p className="text-sm font-medium text-gray-900">{new Date(booking.createdAt).toLocaleString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Admin Status</p>
                <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-md ${getStatusBadgeColor(booking.status)}`}>
                  {booking.status === "PENDING_ADMIN" ? "Pending" : booking.status}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Uploaded Documents */}
        <div className="bg-white rounded-xl border border-gray-200">
          <button
            onClick={() => setDocumentsOpen(!documentsOpen)}
            className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-base font-semibold text-gray-900">Uploaded Documents</h3>
            </div>
            <svg className={`w-5 h-5 text-gray-400 transition-transform ${documentsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {documentsOpen && (
            <div className="px-5 pb-5 grid grid-cols-2 gap-6 border-t border-gray-100 pt-5">
              <div>
                <p className="text-sm font-medium text-gray-900 mb-3">Signed Approval Form (HOD approved)</p>
                {approvalDoc ? (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="text-sm text-gray-700">{approvalDoc.file.url.split('/').pop()}</span>
                    <div className="flex items-center gap-2">
                      <a
                        href={approvalDoc.file.url}
                        download
                        className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                        title="Download"
                      >
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </a>
                      <a
                        href={approvalDoc.file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 rounded transition-colors"
                      >
                        View
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No document uploaded</p>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 mb-3">Bank Payment Slip</p>
                {payment?.slipFile ? (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="text-sm text-gray-700">{payment.slipFile.url.split('/').pop()}</span>
                    <div className="flex items-center gap-2">
                      <a
                        href={payment.slipFile.url}
                        download
                        className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                        title="Download"
                      >
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </a>
                      <a
                        href={payment.slipFile.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 rounded transition-colors"
                      >
                        View
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No document uploaded</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
