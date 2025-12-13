"use client";

import UserLayout from "@/components/user/UserLayout";
import AdminHeader from "@/components/admin/AdminHeader";
import StatusBadge from "@/components/StatusBadge";
import { useRouter } from "next/navigation";

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

interface Booking {
  id: string;
  checkInDate: string;
  checkOutDate: string;
  status: string;
  createdAt: string;
  bungalow: {
    name: string;
  };
  rooms: Array<{
    room: {
      name: string;
    };
  }>;
  payments: Array<{
    amount: string;
    status: string;
  }>;
}

export default function UserBookingsClient({
  session,
  bookings,
}: {
  session: Session;
  bookings: Booking[];
}) {
  const router = useRouter();

  return (
    <UserLayout>
      <AdminHeader
        title="My Bookings"
        description="View and manage your booking history."
        userName={session?.user?.name}
        actionButton={{
          label: "New Booking",
          onClick: () => router.push("/user/bookings/new"),
        }}
      />

      {bookings.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 shadow-sm text-center">
          <p className="text-gray-600 mb-4">
            You don't have any bookings yet.
          </p>
          <button
            onClick={() => router.push("/user/bookings/new")}
            className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition"
          >
            Create Your First Booking
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((b) => {
            const rooms = b.rooms.map((br) => br.room.name).join(", ");
            const payment = b.payments[0];
            return (
              <div
                key={b.id}
                className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {b.bungalow.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(b.checkInDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}{" "}
                      —{" "}
                      {new Date(b.checkOutDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>

                <div className="space-y-2 text-sm">
                  {rooms && (
                    <div className="flex items-start">
                      <span className="text-gray-600 w-32">Rooms:</span>
                      <span className="text-gray-900 font-medium">{rooms}</span>
                    </div>
                  )}

                  {payment && (
                    <>
                      <div className="flex items-start">
                        <span className="text-gray-600 w-32">Amount:</span>
                        <span className="text-gray-900 font-medium">
                          {payment.amount}
                        </span>
                      </div>
                      <div className="flex items-start">
                        <span className="text-gray-600 w-32">Payment Status:</span>
                        <StatusBadge status={payment.status} />
                      </div>
                    </>
                  )}

                  <div className="flex items-start pt-2 border-t">
                    <span className="text-gray-500 text-xs">
                      Created on{" "}
                      {new Date(b.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </UserLayout>
  );
}
