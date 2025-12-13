"use client";

import Link from "next/link";
import UserLayout from "@/components/user/UserLayout";
import AdminHeader from "@/components/admin/AdminHeader";

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

interface Notification {
  id: string;
  message: string;
  createdAt: string;
  booking?: {
    bungalow?: {
      name: string;
    };
  };
}

export default function UserDashboardClient({
  session,
  notifications,
}: {
  session: Session;
  notifications: Notification[];
}) {
  const dashboardCards = [
    {
      href: "/user/bookings/new",
      icon: "➕",
      title: "New Booking",
      description: "Create a new bungalow booking request.",
      color: "bg-purple-50 hover:bg-purple-100 border-purple-200",
    },
    {
      href: "/user/bookings",
      icon: "📅",
      title: "My Bookings",
      description: "View and manage your booking history.",
      color: "bg-blue-50 hover:bg-blue-100 border-blue-200",
    },
    {
      href: "/user/bungalows",
      icon: "🏘️",
      title: "Browse Bungalows",
      description: "Explore available circuit bungalows.",
      color: "bg-green-50 hover:bg-green-100 border-green-200",
    },
  ];

  return (
    <UserLayout>
      <AdminHeader
        title="Dashboard"
        description={`Welcome back, ${session?.user?.name || "User"}! Manage your bookings and explore bungalows.`}
        userName={session?.user?.name}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {dashboardCards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`block rounded-xl p-6 border-2 transition-all ${card.color}`}
          >
            <div className="flex items-start space-x-4">
              <div className="text-4xl">{card.icon}</div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {card.title}
                </h3>
                <p className="text-sm text-gray-600">{card.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Notifications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Recent Notifications
        </h2>
        {notifications.length === 0 ? (
          <p className="text-sm text-gray-500">
            No notifications yet. Your booking updates will appear here.
          </p>
        ) : (
          <ul className="space-y-3">
            {notifications.map((n) => (
              <li
                key={n.id}
                className="border-b last:border-b-0 pb-3 last:pb-0"
              >
                <p className="text-sm text-gray-800">{n.message}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {n.booking?.bungalow
                    ? `Booking: ${n.booking.bungalow.name} • `
                    : null}
                  {new Date(n.createdAt).toLocaleString(undefined, {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </UserLayout>
  );
}
