"use client";

import { signOut, useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";

export default function CaretakerDashboard() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "unauthenticated" || (status === "authenticated" && (session?.user as any)?.role !== "CARETAKER")) {
      redirect("/login");
    }
  }, [session, status]);

  if (status === "loading") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Loading...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Caretaker Portal
            </h1>
            <p className="text-gray-600">
              Manage guest check-ins and check-outs
            </p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center space-x-2 px-4 py-2 bg-white text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition"
          >
            <span>🚪</span>
            <span className="font-medium">Sign out</span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/caretaker/checkin"
            className="p-8 bg-white rounded-lg shadow hover:shadow-lg transition border-2 border-transparent hover:border-blue-500"
          >
            <div className="text-4xl mb-4">📥</div>
            <h2 className="text-2xl font-semibold mb-2">Check-In</h2>
            <p className="text-gray-600">
              Process guest arrivals and verify bookings
            </p>
          </Link>
          
          <Link
            href="/caretaker/checkout"
            className="p-8 bg-white rounded-lg shadow hover:shadow-lg transition border-2 border-transparent hover:border-green-500"
          >
            <div className="text-4xl mb-4">📤</div>
            <h2 className="text-2xl font-semibold mb-2">Check-Out</h2>
            <p className="text-gray-600">
              Process guest departures and log maintenance
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
