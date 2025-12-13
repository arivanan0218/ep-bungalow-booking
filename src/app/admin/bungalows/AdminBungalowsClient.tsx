"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminHeader from "@/components/admin/AdminHeader";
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
    <AdminLayout>
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Bungalow</h1>
            <p className="text-gray-600 text-sm">Create, update, activate, deactivate, and manage all bungalow details.</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition flex items-center space-x-2"
          >
            <span>+</span>
            <span>Add Bungalow</span>
          </button>
        </div>

        {/* Search and Filter */}
        <div className="flex space-x-4">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search for..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white text-gray-700"
          >
            <option value="all">Select status</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Bungalow Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredBungalows.map((bungalow) => (
          <div key={bungalow.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition group">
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
              <button className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-md">
                <span className="text-gray-600 text-lg">⋮</span>
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <h3 className="font-bold text-white text-base">{bungalow.name.toUpperCase()}</h3>
                <p className="text-xs text-white/90">CIRCUIT BUNGALOW</p>
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-gray-900 mb-2">{bungalow.name}</h4>
              <p className="text-sm text-gray-600 flex items-center">
                <span className="mr-1">📍</span>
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
    </AdminLayout>
  );
}
