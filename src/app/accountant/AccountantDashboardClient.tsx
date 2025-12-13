"use client";

import Link from "next/link";
import AccountantLayout from "@/components/accountant/AccountantLayout";
import AdminHeader from "@/components/admin/AdminHeader";

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

export default function AccountantDashboardClient({ session }: { session: Session }) {
  const dashboardCards = [
    {
      href: "/accountant/payments",
      icon: "💳",
      title: "Pending Payments",
      description: "Review and verify payment slips submitted by users.",
      color: "bg-yellow-50 hover:bg-yellow-100 border-yellow-200",
    },
    {
      href: "/accountant/verified",
      icon: "✅",
      title: "Verified Payments",
      description: "View all verified and approved payment transactions.",
      color: "bg-green-50 hover:bg-green-100 border-green-200",
    },
    {
      href: "/accountant/rejected",
      icon: "❌",
      title: "Rejected Payments",
      description: "View rejected or flagged payment submissions.",
      color: "bg-red-50 hover:bg-red-100 border-red-200",
    },
  ];

  return (
    <AccountantLayout>
      <AdminHeader
        title="Dashboard"
        description={`Welcome back, ${session?.user?.name || "Accountant"}! Manage payment verifications and bookings.`}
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
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-gray-600 mb-1">Pending Verification</p>
          <p className="text-3xl font-bold text-yellow-600">-</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-gray-600 mb-1">Verified Today</p>
          <p className="text-3xl font-bold text-green-600">-</p>
        </div>
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <p className="text-sm text-gray-600 mb-1">Rejected Today</p>
          <p className="text-3xl font-bold text-red-600">-</p>
        </div>
      </div>
    </AccountantLayout>
  );
}
