"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BungalowCard from "@/components/BungalowCard";
import SearchBar from "@/components/SearchBar";
import StatusFilter from "@/components/StatusFilter";
import { useToast } from "@/components/Toast";

interface Bungalow {
  id: string;
  name: string;
  location: string | null;
  description: string | null;
  isActive: boolean;
  rooms?: any[];
}

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

export default function AdminBungalowsClient({
  bungalows: initialBungalows,
  session,
}: {
  bungalows: Bungalow[];
  session: Session;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [bungalows, setBungalows] = useState<Bungalow[]>(initialBungalows);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "closed">("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredBungalows = bungalows.filter((b) => {
    const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.location && b.location.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "open" && b.isActive) ||
      (statusFilter === "closed" && !b.isActive);
    
    return matchesSearch && matchesStatus;
  });

  const handleAddBungalow = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/admin/bungalows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, location, description }),
      });

      if (res.ok) {
        const data = await res.json();
        setBungalows([...bungalows, data.bungalow]);
        setShowAddModal(false);
        setName("");
        setLocation("");
        setDescription("");
        showToast("success", "Bungalow added successfully!");
        router.refresh();
      } else {
        const data = await res.json();
        showToast("error", data.error || "Failed to add bungalow");
      }
    } catch (error: any) {
      showToast("error", error.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };


  return (
    <div className="p-6">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Bungalow</h1>
            <p className="text-gray-500 text-sm">Create, update, activate, deactivate, and manage all bungalow details.</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition flex items-center space-x-2 shadow-sm"
          >
            <span className="text-lg">+</span>
            <span>Add Bungalow</span>
          </button>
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

      {/* Bungalow Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredBungalows.map((bungalow) => (
          <div 
            key={bungalow.id} 
            onClick={() => router.push(`/admin/bungalows/${bungalow.id}`)}
            className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-200 group cursor-pointer"
          >
            <div className="relative h-56 bg-gray-200">
              <img
                src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop"
                alt={bungalow.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  bungalow.isActive
                    ? "bg-green-500 text-white"
                    : "bg-red-500 text-white"
                }`}>
                  {bungalow.isActive ? "Open" : "Closed"}
                </span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:shadow-lg"
              >
                <svg className="w-4 h-4 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5"/>
                  <circle cx="12" cy="12" r="1.5"/>
                  <circle cx="12" cy="19" r="1.5"/>
                </svg>
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent p-4 pt-10">
                <h3 className="font-bold text-white text-base tracking-wide leading-tight">{bungalow.name.toUpperCase()}</h3>
                <p className="text-xs text-white/95 mt-1">CIRCUIT BUNGALOW</p>
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-gray-900 mb-2 text-base leading-tight">{bungalow.name}</h4>
              <p className="text-sm text-gray-600 flex items-center">
                <svg className="w-4 h-4 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {bungalow.location || "Location not specified"}
              </p>
            </div>
          </div>
        ))}
      </div>

        {filteredBungalows.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No bungalows found</p>
          </div>
        )}

      {/* Add Bungalow Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Add New Bungalow</h2>
            <form onSubmit={handleAddBungalow} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                  rows={3}
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  {saving ? "Adding..." : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
