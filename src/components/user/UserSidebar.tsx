"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

export default function UserSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: "/user", label: "Dashboard", icon: "📊" },
    { href: "/user/bookings", label: "My Bookings", icon: "📅" },
    { href: "/user/bookings/new", label: "New Booking", icon: "➕" },
    { href: "/user/bungalows", label: "Browse Bungalows", icon: "🏘️" },
    { href: "/user/notifications", label: "Notifications", icon: "🔔" },
  ];

  const isActive = (href: string) => {
    if (href === "/user") {
      return pathname === "/user";
    }
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-xl font-bold text-purple-600 tracking-wide">
          USER PORTAL
        </h1>
      </div>

      <nav className="flex-1 px-4 overflow-y-auto">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition mb-1 ${isActive(item.href)
                ? "bg-purple-600 text-white"
                : "text-gray-700 hover:bg-gray-100"
              }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t">
        <button
          onClick={() => signOut({ callbackUrl: "/login", redirect: true })}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 w-full px-4 py-2 rounded-lg hover:bg-gray-100 transition"
        >
          <span>🚪</span>
          <span className="text-sm">Sign out</span>
        </button>
      </div>
    </aside>
  );
}
