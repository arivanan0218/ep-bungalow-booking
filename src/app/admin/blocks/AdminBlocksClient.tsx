"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Block {
  id: string;
  startDate: string;
  endDate: string;
  reason: string | null;
  room: {
    name: string;
    bungalow: {
      name: string;
    };
  };
}

interface Room {
  id: string;
  name: string;
  type: string;
  bungalow: {
    name: string;
  };
}

export default function AdminBlocksClient({
  blocks,
  rooms,
}: {
  blocks: Block[];
  rooms: Room[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, startDate, endDate, reason }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create block");
      }

      setShowForm(false);
      setRoomId("");
      setStartDate("");
      setEndDate("");
      setReason("");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (blockId: string) => {
    if (!confirm("Are you sure you want to remove this block?")) return;

    try {
      const res = await fetch(`/api/admin/blocks/${blockId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete block");
      }

      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const activeBlocks = blocks.filter(
    (b) => new Date(b.endDate) >= new Date()
  );
  const pastBlocks = blocks.filter((b) => new Date(b.endDate) < new Date());

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          {showForm ? "Cancel" : "Create New Block"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Create Room Block</h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Room <span className="text-red-500">*</span>
              </label>
              <select
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                required
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Select a room</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.bungalow.name} - {room.name} ({room.type})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  End Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Reason</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Maintenance, Official event, Repairs..."
                rows={3}
                className="w-full border rounded px-3 py-2"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Block"}
            </button>
          </form>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">
          Active Blocks ({activeBlocks.length})
        </h2>

        {activeBlocks.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No active room blocks
          </p>
        ) : (
          <div className="space-y-3">
            {activeBlocks.map((block) => (
              <div
                key={block.id}
                className="flex justify-between items-start border rounded p-4 hover:bg-gray-50"
              >
                <div className="flex-1">
                  <h3 className="font-semibold">
                    {block.room.bungalow.name} - {block.room.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Period:</strong>{" "}
                    {new Date(block.startDate).toLocaleDateString()} -{" "}
                    {new Date(block.endDate).toLocaleDateString()}
                  </p>
                  {block.reason && (
                    <p className="text-sm text-gray-600 mt-1">
                      <strong>Reason:</strong> {block.reason}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(block.id)}
                  className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {pastBlocks.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">
            Past Blocks ({pastBlocks.length})
          </h2>
          <div className="space-y-3">
            {pastBlocks.map((block) => (
              <div
                key={block.id}
                className="flex justify-between items-start border rounded p-4 bg-gray-50 opacity-75"
              >
                <div className="flex-1">
                  <h3 className="font-semibold">
                    {block.room.bungalow.name} - {block.room.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {new Date(block.startDate).toLocaleDateString()} -{" "}
                    {new Date(block.endDate).toLocaleDateString()}
                  </p>
                  {block.reason && (
                    <p className="text-sm text-gray-600 mt-1">{block.reason}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(block.id)}
                  className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
