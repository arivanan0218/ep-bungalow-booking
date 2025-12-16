"use client";

import { useState } from "react";
import Link from "next/link";
import UserLayout from "@/components/user/UserLayout";
import AdminHeader from "@/components/admin/AdminHeader";
import BungalowCard from "@/components/BungalowCard";
import SearchBar from "@/components/SearchBar";

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

interface Bungalow {
  id: string;
  name: string;
  location: string | null;
  googleMapLink: string | null;
  facilities: string | null;
  bungalowType: string | null;
  description: string | null;
  coverImage: string | null;
  isActive: boolean;
  rooms?: any[];
}

export default function UserBungalowsClient({
  session,
  bungalows: initialBungalows,
}: {
  session: Session;
  bungalows: Bungalow[];
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBungalows = initialBungalows.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.location && b.location.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  return (
    <UserLayout>
      <AdminHeader
        title="Browse Bungalows"
        description="Explore available circuit bungalows and view their details."
        userName={session?.user?.name}
      />

      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search bungalows by name or location..."
        />
      </div>

      {/* Bungalow Grid */}
      {filteredBungalows.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 shadow-sm text-center">
          <p className="text-gray-600">
            {searchTerm
              ? "No bungalows found matching your search."
              : "No bungalows available at the moment."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBungalows.map((bungalow) => (
            <Link key={bungalow.id} href={`/user/bungalows/${bungalow.id}`}>
              <BungalowCard
                id={bungalow.id}
                name={bungalow.name}
                location={bungalow.location}
                isActive={bungalow.isActive}
              />
            </Link>
          ))}
        </div>
      )}

      {/* Info Section */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          Ready to Book?
        </h3>
        <p className="text-sm text-blue-800 mb-4">
          Click on any bungalow to view detailed information, available rooms, and
          create a booking request.
        </p>
        <Link
          href="/user/bookings/new"
          className="inline-block px-6 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition"
        >
          Create New Booking
        </Link>
      </div>
    </UserLayout>
  );
}
