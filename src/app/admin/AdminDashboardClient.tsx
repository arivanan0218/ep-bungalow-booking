"use client";

import Link from "next/link";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminHeader from "@/components/admin/AdminHeader";

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

export default function AdminDashboardClient({ session }: { session: Session }) {
  const dashboardCards = [
    {
      href: "/admin/bookings",
      icon: "📅",
      title: "Pending Bookings",
      description: "Review bookings after accountant verification and approve or reject.",
      color: "bg-blue-50 hover:bg-blue-100 border-blue-200",
    },
    {
      href: "/admin/bungalows",
      icon: "🏘️",
      title: "Manage Bungalows",
      description: "Add new circuit bungalows or activate/deactivate existing ones.",
      color: "bg-purple-50 hover:bg-purple-100 border-purple-200",
    },
    {
      href: "/admin/rooms",
      icon: "🚪",
      title: "Manage Rooms",
      description: "View rooms across bungalows and toggle their availability.",
      color: "bg-green-50 hover:bg-green-100 border-green-200",
    },
    {
      href: "/admin/blocks",
      icon: "🚫",
      title: "Room Blocks",
      description: "Block rooms for maintenance or official use.",
      color: "bg-red-50 hover:bg-red-100 border-red-200",
    },
    {
      href: "/admin/users",
      icon: "👥",
      title: "User Management",
      description: "Manage user accounts and access control.",
      color: "bg-yellow-50 hover:bg-yellow-100 border-yellow-200",
    },
    {
      href: "/admin/reports",
      icon: "📊",
      title: "Reports & Analytics",
      description: "View bookings, revenue, and system statistics.",
      color: "bg-indigo-50 hover:bg-indigo-100 border-indigo-200",
    },
  ];

  return (
    <AdminLayout>
      <AdminHeader
        title="Dashboard"
        description={`Welcome back, ${session?.user?.name || "Admin"}! Here's an overview of your admin portal.`}
        userName={session?.user?.name}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

      {/* Quick Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-gray-600 mb-1">Total Bungalows</p>
          <p className="text-3xl font-bold text-gray-900">3</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-gray-600 mb-1">Active Rooms</p>
          <p className="text-3xl font-bold text-green-600">7</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-gray-600 mb-1">Pending Bookings</p>
          <p className="text-3xl font-bold text-yellow-600">-</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-gray-600 mb-1">Total Users</p>
          <p className="text-3xl font-bold text-blue-600">-</p>
        </div>
      </div>
    </AdminLayout>
  );
}
