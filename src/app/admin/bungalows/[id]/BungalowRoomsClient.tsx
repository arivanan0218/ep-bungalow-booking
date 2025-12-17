"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useToast } from "@/components/Toast";

interface Room {
  id: string;
  name: string;
  type: string;
  capacity: number;
  isDorm: boolean;
  isActive: boolean;
  hasAC?: boolean;
  hasWifi?: boolean;
  hasAttachedBathroom?: boolean;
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
  rooms: Room[];
}

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

export default function BungalowRoomsClient({
  bungalow,
  session,
}: {
  bungalow: Bungalow;
  session: Session;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "closed">("all");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filteredRooms = bungalow.rooms.filter((room) => {
    const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "open" && room.isActive) ||
      (statusFilter === "closed" && !room.isActive);
    
    return matchesSearch && matchesStatus;
  });

  const getRoomFeatures = (room: Room) => {
    const features = [];
    if (room.hasAC) features.push("A/C");
    if (room.hasWifi) features.push("WiFi");
    if (room.hasAttachedBathroom) {
      features.push("Attached bathroom");
    } else {
      features.push("Shared bathroom");
    }
    return features.join(", ");
  };

  return (
    <div className="p-6">
      {/* Header Section with Back Button */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push("/admin/bungalows")}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{bungalow.name}</h1>
              <p className="text-gray-500 text-sm mt-0.5">Manage all room configurations for this bungalow</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/admin/bungalows/${bungalow.id}/rooms/new`)}
              className="px-5 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition flex items-center space-x-2 shadow-sm"
            >
              <span className="text-lg">+</span>
              <span>Add Room</span>
            </button>
            <button
              onClick={() => router.push(`/admin/bungalows/${bungalow.id}/dorms/new`)}
              className="px-5 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition flex items-center space-x-2 shadow-sm"
            >
              <span className="text-lg">+</span>
              <span>Add Dorm</span>
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4">
          <div className="flex-1 relative max-w-md">
            <svg className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="appearance-none pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-700 text-sm min-w-[160px] cursor-pointer"
            >
              <option value="all">Select status</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
            <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Room Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredRooms.map((room) => (
          <div key={room.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-200 group">
            <div className="relative h-56 bg-gray-200">
              <Image
                src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop"
                alt={room.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                className="object-cover"
                loading="lazy"
                quality={75}
              />
              <div className="absolute top-3 left-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  room.isActive
                    ? "bg-green-500 text-white"
                    : "bg-red-500 text-white"
                }`}>
                  {room.isActive ? "Open" : "Closed"}
                </span>
              </div>
              <div className="absolute top-3 right-3">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenuId(openMenuId === room.id ? null : room.id);
                  }}
                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:shadow-lg"
                >
                  <svg className="w-4 h-4 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="5" r="1.5"/>
                    <circle cx="12" cy="12" r="1.5"/>
                    <circle cx="12" cy="19" r="1.5"/>
                  </svg>
                </button>
                {openMenuId === room.id && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(null);
                        router.push(`/admin/bungalows/${bungalow.id}/rooms/${room.id}/view`);
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(null);
                        router.push(`/admin/bungalows/${bungalow.id}/rooms/${room.id}/edit`);
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        setOpenMenuId(null);
                        try {
                          const res = await fetch(`/api/admin/bungalows/${bungalow.id}/rooms/${room.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ isActive: !room.isActive }),
                          });
                          if (res.ok) {
                            showToast("success", `Room ${room.isActive ? "closed" : "opened"} successfully`);
                            router.refresh();
                          } else {
                            showToast("error", "Failed to update room status");
                          }
                        } catch (error) {
                          showToast("error", "Something went wrong");
                        }
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                      </svg>
                      Close
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        setOpenMenuId(null);
                        if (confirm(`Are you sure you want to remove ${room.name}?`)) {
                          try {
                            const res = await fetch(`/api/admin/bungalows/${bungalow.id}/rooms/${room.id}`, {
                              method: "DELETE",
                            });
                            if (res.ok) {
                              showToast("success", "Room removed successfully");
                              router.refresh();
                            } else {
                              showToast("error", "Failed to remove room");
                            }
                          } catch (error) {
                            showToast("error", "Something went wrong");
                          }
                        }
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-gray-900 mb-2 text-base leading-tight">{room.name}</h4>
              <p className="text-sm text-gray-600">
                {getRoomFeatures(room) || "No features specified"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {filteredRooms.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No rooms found</p>
        </div>
      )}
    </div>
  );
}
