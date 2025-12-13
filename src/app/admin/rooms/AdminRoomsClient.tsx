"use client";

import { useState } from "react";

type Room = {
  id: string;
  name: string;
  type: string;
  capacity: number;
  isDorm: boolean;
  isActive: boolean;
  bungalow: {
    name: string;
  };
};

export default function AdminRoomsClient({
  initialRooms,
}: {
  initialRooms: Room[];
}) {
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [error, setError] = useState("");

  async function toggleActive(id: string, isActive: boolean) {
    setError("");
    try {
      const res = await fetch(`/api/admin/rooms/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update room");
      }

      setRooms((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isActive: !isActive } : r))
      );
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    }
  }

  return (
    <div className="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {error && (
        <div className="m-6 mb-0 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {rooms.length === 0 ? (
        <div className="p-6">
          <p className="text-sm text-gray-500 italic">No rooms found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-gray-200">
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">
                  Bungalow
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">
                  Room
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">
                  Type
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">
                  Capacity
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">
                  Dorm?
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">
                  Status
                </th>
                <th className="text-left px-6 py-4 text-sm font-bold text-gray-700">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rooms.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                    {r.bungalow.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                    {r.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {r.type}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {r.capacity}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {r.isDorm ? "Yes" : "No"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={
                        r.isActive
                          ? "inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800"
                          : "inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600"
                      }
                    >
                      {r.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => toggleActive(r.id, r.isActive)}
                      className={
                        r.isActive
                          ? "px-4 py-1.5 rounded-lg border-2 border-gray-300 text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                          : "px-4 py-1.5 rounded-lg border-2 border-green-600 text-xs font-medium text-green-700 bg-white hover:bg-green-50 transition-colors"
                      }
                    >
                      {r.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
