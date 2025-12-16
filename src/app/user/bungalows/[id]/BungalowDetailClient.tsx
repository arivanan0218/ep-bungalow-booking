"use client";

import { useState } from "react";

type Room = {
  id: string;
  name: string;
  type: string;
  capacity: number;
  isDorm: boolean;
};

type Bungalow = {
  id: string;
  name: string;
  location: string | null;
  googleMapLink: string | null;
  facilities: string | null;
  bungalowType: string | null;
  description: string | null;
  coverImage: string | null;
  rooms: Room[];
};

type AvailabilityRoom = {
  id: string;
  name: string;
  type: string;
  available: boolean;
};

type BedInfo = {
  id: string;
  label: string;
  occupied: boolean;
  onHold: boolean;
  gender: "MALE" | "FEMALE" | null;
};

type BedsResponse = {
  roomGender: "MALE" | "FEMALE" | null;
  beds: BedInfo[];
};

export default function BungalowDetailClient({
  bungalow,
}: {
  bungalow: Bungalow;
}) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [roomType, setRoomType] = useState<string>("ALL");
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState<AvailabilityRoom[]>([]);
  const [error, setError] = useState("");
  const [dormBedsMap, setDormBedsMap] = useState<Record<string, BedsResponse>>(
    {}
  );
  const [dormLoadingId, setDormLoadingId] = useState<string | null>(null);
  const [dormError, setDormError] = useState("");
  const [expandedDormRoomId, setExpandedDormRoomId] = useState<string | null>(
    null
  );

  async function handleCheckAvailability(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!checkIn || !checkOut) {
      setError("Please select both check-in and check-out dates.");
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        start: checkIn,
        end: checkOut,
      });
      if (roomType !== "ALL") {
        params.set("roomType", roomType);
      }

      const res = await fetch(
        `/api/bungalows/${bungalow.id}/availability?` + params.toString()
      );

      if (!res.ok) {
        throw new Error("Failed to fetch availability");
      }

      const data = await res.json();
      setRooms(data.rooms || []);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function loadDormBeds(roomId: string) {
    setDormError("");

    if (!checkIn || !checkOut) {
      setDormError("Select check-in and check-out dates to view dorm beds.");
      return;
    }

    setDormLoadingId(roomId);
    try {
      const params = new URLSearchParams({
        start: checkIn,
        end: checkOut,
      });

      const res = await fetch(
        `/api/rooms/${roomId}/beds-availability?` + params.toString()
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load dorm beds");
      }

      setDormBedsMap((prev) => ({
        ...prev,
        [roomId]: data,
      }));
      setExpandedDormRoomId(roomId);
    } catch (err: any) {
      setDormError(err.message || "Something went wrong");
    } finally {
      setDormLoadingId(null);
    }
  }

  const uniqueTypes = Array.from(
    new Set(bungalow.rooms.map((r) => r.type))
  );

  return (
    <>
      <h1 className="text-2xl font-bold mb-2 text-gray-900">{bungalow.name}</h1>
      {bungalow.location && (
        <p className="text-sm text-gray-700 mb-1">
          Location: {bungalow.location}
        </p>
      )}
      {bungalow.description && (
        <p className="text-sm text-gray-700 mb-4">{bungalow.description}</p>
      )}

      {/* Form */}
      <form
        onSubmit={handleCheckAvailability}
        className="bg-white border rounded-lg p-4 shadow-sm mb-6 space-y-3"
      >
        <h2 className="text-lg font-semibold mb-2 text-gray-900">Check Availability</h2>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded px-2 py-1">
            {error}
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Check-in Date
            </label>
            <input
              type="date"
              className="w-full border rounded px-2 py-1 text-sm text-gray-900"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Check-out Date
            </label>
            <input
              type="date"
              className="w-full border rounded px-2 py-1 text-sm text-gray-900"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Room Type
            </label>
            <select
              className="w-full border rounded px-2 py-1 text-sm text-gray-900"
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
            >
              <option value="ALL">All</option>
              {uniqueTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          disabled={loading}
          type="submit"
          className="mt-3 px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Checking..." : "Check Availability"}
        </button>
      </form>

      {/* Rooms / Availability section */}
      <section className="bg-white border rounded-lg p-4 shadow-sm">
        <h2 className="text-lg font-semibold mb-3 text-gray-900">Rooms</h2>

        {dormError && (
          <p className="text-xs text-red-600 bg-red-50 rounded px-2 py-1 mb-2">
            {dormError}
          </p>
        )}

        {rooms.length === 0 && (
          <p className="text-sm text-gray-600">
            No availability results yet. Choose dates and click &quot;Check
            Availability&quot;.
          </p>
        )}

        <div className="space-y-2">
          {rooms.map((r) => {
            const fullRoom = bungalow.rooms.find((room) => room.id === r.id);
            const isDorm = fullRoom?.isDorm;

            const dormData = dormBedsMap[r.id];
            const roomGenderLabel =
              dormData && dormData.roomGender
                ? `Room gender: ${dormData.roomGender.toLowerCase()}`
                : null;

            return (
              <div key={r.id} className="border rounded px-3 py-2 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {r.name}
                      {isDorm && (
                        <span className="ml-2 text-[10px] px-2 py-[2px] rounded-full bg-purple-100 text-purple-700">
                          Dorm
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-600">
                      Type: {r.type} • Status:{" "}
                      <span
                        className={
                          r.available ? "text-green-600" : "text-red-600"
                        }
                      >
                        {r.available ? "Available" : "Not Available"}
                      </span>
                    </p>
                    {roomGenderLabel && (
                      <p className="text-[11px] text-gray-600 mt-1">
                        {roomGenderLabel}
                      </p>
                    )}
                  </div>

                  {isDorm && (
                    <button
                      type="button"
                      onClick={() => loadDormBeds(r.id)}
                      disabled={dormLoadingId === r.id}
                      className="text-xs px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {dormLoadingId === r.id ? "Loading..." : "View Beds"}
                    </button>
                  )}
                </div>

                {isDorm && expandedDormRoomId === r.id && dormData && (
                  <div className="mt-2 border-t pt-2">
                    <p className="text-xs font-medium mb-1 text-gray-900">Beds</p>
                    <div className="flex flex-wrap gap-2">
                      {dormData.beds.map((b) => {
                        const colorClass = b.occupied
                          ? "bg-red-100 text-red-700 border-red-300"
                          : b.onHold
                          ? "bg-yellow-100 text-yellow-700 border-yellow-300"
                          : "bg-green-100 text-green-700 border-green-300";
                        const labelParts = [];
                        labelParts.push(b.label);
                        if (b.gender) {
                          labelParts.push(b.gender.toLowerCase());
                        }
                        if (b.occupied) {
                          labelParts.push("occupied");
                        } else if (b.onHold) {
                          labelParts.push("on hold");
                        } else {
                          labelParts.push("free");
                        }

                        return (
                          <span
                            key={b.id}
                            className={
                              "text-[11px] px-2 py-[2px] rounded-full border " +
                              colorClass
                            }
                          >
                            {labelParts.join(" • ")}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
