"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();

  if (!session) {
    return <>{children}</>;
  }

  const role = (session.user as any).role;

  const getNavItems = () => {
    switch (role) {
      case "USER":
        return [
          { href: "/user", label: "Dashboard", icon: "🏠" },
          { href: "/user/bungalows", label: "Bungalows", icon: "🏘️" },
          { href: "/user/bookings", label: "My Bookings", icon: "📅" },
        ];
      case "ACCOUNTANT":
        return [
          { href: "/accountant", label: "Dashboard", icon: "🏠" },
          { href: "/accountant/payments", label: "Payments", icon: "💳" },
        ];
      case "ADMIN":
        return [
          { href: "/admin", label: "Dashboard", icon: "🏠" },
          { href: "/admin/bookings", label: "Bookings", icon: "📅" },
          { href: "/admin/bungalows", label: "Bungalows", icon: "🏘️" },
          { href: "/admin/rooms", label: "Rooms", icon: "🚪" },
          { href: "/admin/blocks", label: "Room Blocks", icon: "🚫" },
          { href: "/admin/users", label: "Users", icon: "👥" },
          { href: "/admin/reports", label: "Reports", icon: "📊" },
        ];
      case "CARETAKER":
        return [
          { href: "/caretaker", label: "Dashboard", icon: "🏠" },
          { href: "/caretaker/checkin", label: "Check-In", icon: "📥" },
          { href: "/caretaker/checkout", label: "Check-Out", icon: "📤" },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href={`/${role.toLowerCase()}`} className="flex items-center space-x-2">
                <span className="text-2xl">🏛️</span>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">
                    EP Circuit Bungalow
                  </h1>
                  <p className="text-xs text-gray-500">{role} Portal</p>
                </div>
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {session.user?.name}
                </p>
                <p className="text-xs text-gray-500">{session.user?.email}</p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                    isActive
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300"
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            © 2025 Eastern Province Circuit Bungalow Booking System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
