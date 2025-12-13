"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UserLayout from "@/components/user/UserLayout";
import AdminHeader from "@/components/admin/AdminHeader";
import { useToast } from "@/components/Toast";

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
  description: string | null;
  rooms: Room[];
};

type Guest = { name: string; relationship: string; nic: string };

interface Session {
  user: {
    name?: string;
    email?: string;
  };
}

export default function NewBookingClient({
  session,
  user,
  bungalows,
}: {
  session: Session;
  user: { name: string; email: string };
  bungalows: Bungalow[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [bungalowId, setBungalowId] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedRoomIds, setSelectedRoomIds] = useState<string[]>([]);
  const [guests, setGuests] = useState<Guest[]>([
    { name: "", relationship: "", nic: "" },
  ]);
  // Temporarily disabled for Vercel deployment - file uploads not supported
  // const [approvalFile, setApprovalFile] = useState<File | null>(null);
  // const [slipFile, setSlipFile] = useState<File | null>(null);
  const [dormGender, setDormGender] = useState<"MALE" | "FEMALE" | "">("");
  const [dormBedCount, setDormBedCount] = useState<string>("1");
  const [loading, setLoading] = useState(false);

  const currentBungalow = bungalows.find((b) => b.id === bungalowId);

  const dormRoom = currentBungalow?.rooms.find((r) => r.isDorm);
  const dormSelected = dormRoom && selectedRoomIds.includes(dormRoom.id);


  function toggleRoom(roomId: string) {
    setSelectedRoomIds((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    );
  }

  function handleGuestChange(
    index: number,
    field: keyof Guest,
    value: string
  ) {
    setGuests((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }

  function addGuest() {
    setGuests((prev) => [...prev, { name: "", relationship: "", nic: "" }]);
  }

  function removeGuest(index: number) {
    setGuests((prev) => prev.filter((_, i) => i !== index));
  }

  function validateDates(): string | null {
    if (!checkIn || !checkOut) return "Check-in and check-out dates are required.";
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (start >= end) return "Check-out must be after check-in.";
    return null;
  }

  function validateForm(): string | null {
    if (!bungalowId) return "Please select a bungalow.";
    if (selectedRoomIds.length === 0) return "Please select at least one room.";
    if (!amount) return "Please enter the reservation amount.";
    // File upload validation temporarily disabled for Vercel deployment
    // if (!approvalFile) return "Please upload approval document.";
    // if (!slipFile) return "Please upload payment slip.";

    const dormRoom = currentBungalow?.rooms.find((r) => r.isDorm);
    const dormSelected = dormRoom && selectedRoomIds.includes(dormRoom.id);
    if (dormSelected && !dormGender) return "Please select gender for dorm booking.";

    return null;
  }

  // Temporarily disabled for Vercel deployment - file uploads not supported
  // async function uploadFile(file: File) {
  //   const formData = new FormData();
  //   formData.append("file", file);

  //   const res = await fetch("/api/upload", {
  //     method: "POST",
  //     body: formData,
  //   });

  //   if (!res.ok) {
  //     throw new Error("File upload failed");
  //   }

  //   const data = await res.json();
  //   return data.fileId as string;
  // }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const dateErr = validateDates();
    if (dateErr) {
      showToast("error", dateErr);
      return;
    }

    const formErr = validateForm();
    if (formErr) {
      showToast("error", formErr);
      return;
    }

    // File upload temporarily disabled for Vercel deployment
    // if (!approvalFile || !slipFile) {
    //   showToast("error", "Please upload both approval document and payment slip.");
    //   return;
    // }

    // const approval = approvalFile;
    // const slip = slipFile;

    setLoading(true);

    try {
      // 1) Upload files - temporarily disabled for Vercel deployment
      // const approvalFileId = await uploadFile(approval);
      // const slipFileId = await uploadFile(slip);
      const approvalFileId = null; // Placeholder
      const slipFileId = null; // Placeholder

      // 2) Prepare guests
      const filteredGuests = guests.filter(
        (g) => g.name.trim() && g.relationship.trim()
      );

      // 3) Create booking
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bungalowId,
          roomIds: selectedRoomIds,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          guests: filteredGuests,
          approvalFileId,
          slipFileId,
          amount,
          dormGender: dormSelected ? dormGender : null,
          dormBedCount: dormSelected
            ? parseInt(dormBedCount || "1", 10)
            : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Booking failed");
      }

      // success → go to My Bookings
      showToast("success", "Booking request submitted successfully!");
      setTimeout(() => router.push("/user/bookings"), 1000);
    } catch (err: any) {
      showToast("error", err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <UserLayout>
      <AdminHeader
        title="New Booking Request"
        description="Fill in the details below to request a bungalow booking. Your request will first go to the accountant for payment verification."
        userName={session?.user?.name}
      />

      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-xl p-6 shadow-sm space-y-6"
      >

      {/* Applicant info */}
      <section>
        <h2 className="text-lg font-semibold mb-2 text-gray-900">Applicant Details</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Name</label>
            <input
              className="w-full border rounded px-2 py-1 text-sm bg-gray-100 text-gray-900"
              value={user.name}
              disabled
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Email</label>
            <input
              className="w-full border rounded px-2 py-1 text-sm bg-gray-100 text-gray-900"
              value={user.email}
              disabled
            />
          </div>
        </div>
      </section>

      {/* Booking details */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Booking Details</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Bungalow
            </label>
            <select
              className="w-full border rounded px-2 py-1 text-sm text-gray-900"
              value={bungalowId}
              onChange={(e) => {
                setBungalowId(e.target.value);
                setSelectedRoomIds([]);
              }}
            >
              <option value="">Select a bungalow</option>
              {bungalows.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Reservation Amount
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full border rounded px-2 py-1 text-sm text-gray-900"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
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
        </div>

        {/* Rooms */}
        <div>
          <label className="block text-xs font-medium mb-1 text-gray-700">Rooms</label>
          {!currentBungalow && (
            <p className="text-xs text-gray-600">
              Select a bungalow to see available rooms.
            </p>
          )}
          {currentBungalow && currentBungalow.rooms.length === 0 && (
            <p className="text-xs text-gray-600">
              No rooms configured for this bungalow.
            </p>
          )}
          {currentBungalow && currentBungalow.rooms.length > 0 && (
            <div className="space-y-1 max-h-40 overflow-auto border rounded p-2">
              {currentBungalow.rooms.map((room) => (
                <label
                  key={room.id}
                  className="flex items-center gap-2 text-sm text-gray-900"
                >
                  <input
                    type="checkbox"
                    checked={selectedRoomIds.includes(room.id)}
                    onChange={() => toggleRoom(room.id)}
                  />
                  <span>
                    {room.name}{" "}
                    <span className="text-xs text-gray-600">
                      ({room.type} • cap {room.capacity}
                      {room.isDorm ? " • DORM" : ""})
                    </span>
                  </span>
                </label>
              ))}
            </div>
          )}

          {dormSelected && dormRoom && (
            <div className="mt-3 border-t pt-3 space-y-2">
              <h3 className="text-sm font-semibold text-gray-900">
                Dormitory Options ({dormRoom.name})
              </h3>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium mb-1 text-gray-700">
                    Dorm Gender
                  </label>
                  <select
                    className="w-full border rounded px-2 py-1 text-sm text-gray-900"
                    value={dormGender}
                    onChange={(e) =>
                      setDormGender(e.target.value as "MALE" | "FEMALE" | "")
                    }
                  >
                    <option value="">Select gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1 text-gray-700">
                    Number of beds
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={dormRoom.capacity}
                    className="w-full border rounded px-2 py-1 text-sm text-gray-900"
                    value={dormBedCount}
                    onChange={(e) => setDormBedCount(e.target.value)}
                  />
                  <p className="text-[10px] text-gray-500 mt-1">
                    Max {dormRoom.capacity} beds in this dorm.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Guests */}
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-gray-900">Accompanying Guests</h2>
        <p className="text-xs text-gray-600">
          Optional: list family members or colleagues staying with you.
        </p>
        {guests.map((guest, index) => (
          <div
            key={index}
            className="grid gap-2 md:grid-cols-[1.2fr_1fr_1fr_auto] items-center"
          >
            <input
              type="text"
              placeholder="Name"
              className="border rounded px-2 py-1 text-sm text-gray-900 placeholder-gray-400"
              value={guest.name}
              onChange={(e) =>
                handleGuestChange(index, "name", e.target.value)
              }
            />
            <input
              type="text"
              placeholder="Relationship"
              className="border rounded px-2 py-1 text-sm text-gray-900 placeholder-gray-400"
              value={guest.relationship}
              onChange={(e) =>
                handleGuestChange(index, "relationship", e.target.value)
              }
            />
            <input
              type="text"
              placeholder="NIC (optional)"
              className="border rounded px-2 py-1 text-sm text-gray-900 placeholder-gray-400"
              value={guest.nic}
              onChange={(e) =>
                handleGuestChange(index, "nic", e.target.value)
              }
            />
            <button
              type="button"
              onClick={() => removeGuest(index)}
              className="text-xs text-red-600 hover:underline"
              disabled={guests.length === 1}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addGuest}
          className="text-xs text-blue-600 hover:underline"
        >
          + Add another guest
        </button>
      </section>

      {/* Files - Temporarily disabled for Vercel deployment */}
      {/* TODO: Re-enable after migrating to external storage (Vercel Blob, Cloudinary, S3) */}
      {/*
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Required Documents</h2>

        <div>
          <label className="block text-xs font-medium mb-1 text-gray-700">
            Signed Approval Form (Head of Department)
          </label>
          <input
            type="file"
            accept=".pdf,image/*"
            onChange={(e) =>
              setApprovalFile(e.target.files ? e.target.files[0] : null)
            }
            className="text-sm text-gray-700"
          />
          <p className="text-xs text-gray-500 mt-1">
            Choose file (no file chosen)
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1 text-gray-700">
            Bank Payment Slip (Reservation Fee)
          </label>
          <input
            type="file"
            accept=".pdf,image/*"
            onChange={(e) =>
              setSlipFile(e.target.files ? e.target.files[0] : null)
            }
            className="text-sm text-gray-700"
          />
          <p className="text-xs text-gray-500 mt-1">
            Choose file (no file chosen)
          </p>
        </div>
      </section>
      */}

        <div className="pt-4 flex gap-3">
          <button
            disabled={loading}
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-purple-600 text-white font-medium hover:bg-purple-700 disabled:opacity-60 transition"
          >
            {loading ? "Submitting..." : "Submit Booking Request"}
          </button>
          <button
            type="button"
            className="px-6 py-2.5 rounded-lg border-2 border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition"
            onClick={() => router.push("/user/bookings")}
          >
            Cancel
          </button>
        </div>
      </form>
    </UserLayout>
  );
}
