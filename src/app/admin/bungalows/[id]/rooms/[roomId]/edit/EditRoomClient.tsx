"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

interface Room {
  id: string;
  name: string;
  type: string;
  capacity: number;
  isDorm: boolean;
}

export default function EditRoomClient({ room, bungalowId }: { room: Room; bungalowId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [roomName, setRoomName] = useState(room.name);
  const [roomType, setRoomType] = useState(room.type);
  const [bathroomType, setBathroomType] = useState("Attached");
  const [facilities, setFacilities] = useState<string[]>(["WiFi", "T/V", "Parking"]);
  const [totalBeds, setTotalBeds] = useState("2");
  const [maxOccupancy, setMaxOccupancy] = useState(room.capacity.toString());
  const [roomPhotos, setRoomPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop"
  ]);
  const [saving, setSaving] = useState(false);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setRoomPhotos([...roomPhotos, ...files]);
      
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotoPreviews((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setPhotoPreviews(photoPreviews.filter((_, i) => i !== index));
    if (index >= photoPreviews.length - roomPhotos.length) {
      const photoIndex = index - (photoPreviews.length - roomPhotos.length);
      setRoomPhotos(roomPhotos.filter((_, i) => i !== photoIndex));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let photoUrls: string[] = [...photoPreviews.filter(p => p.startsWith("http"))];

      // Upload new photos
      if (roomPhotos.length > 0) {
        for (const photo of roomPhotos) {
          try {
            const formData = new FormData();
            formData.append("file", photo);

            const uploadRes = await fetch("/api/upload", {
              method: "POST",
              body: formData,
            });

            if (uploadRes.ok) {
              const uploadData = await uploadRes.json();
              photoUrls.push(uploadData.url);
            }
          } catch (uploadError) {
            console.error("Photo upload error:", uploadError);
          }
        }
      }

      const res = await fetch(`/api/admin/bungalows/${bungalowId}/rooms/${room.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: roomName,
          type: roomType,
          bathroomType,
          facilities: facilities.join(","),
          totalBeds: parseInt(totalBeds) || 0,
          capacity: parseInt(maxOccupancy) || 1,
          photos: photoUrls,
        }),
      });

      if (res.ok) {
        showToast("success", "Room updated successfully!");
        router.push(`/admin/bungalows/${bungalowId}`);
        router.refresh();
      } else {
        const data = await res.json();
        showToast("error", data.error || "Failed to update room");
      }
    } catch (error: any) {
      showToast("error", error.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push(`/admin/bungalows/${bungalowId}`)}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">Edit Room</h1>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500 text-white">
                Open
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.push(`/admin/bungalows/${bungalowId}`)}
              className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-6">Edit room details and manage facilities</p>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Basic Informations</h3>
            
            {/* Row 1: Room Name, Room Type, Bathroom Type */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Room Name</label>
                <input
                  type="text"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="Enter room name"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
                <select
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white text-gray-900"
                  required
                >
                  <option value="">Select room type</option>
                  <option value="AC">A/C</option>
                  <option value="NON_AC">Non A/C</option>
                  <option value="DORM">Dorm</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bathroom Type</label>
                <select
                  value={bathroomType}
                  onChange={(e) => setBathroomType(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white text-gray-900"
                  required
                >
                  <option value="">Select bathroom type</option>
                  <option value="Attached">Attached Bathroom</option>
                  <option value="Shared">Shared Bathroom</option>
                </select>
              </div>
            </div>

            {/* Row 2: Facilities, Total Beds, Maximum Occupancy */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Facilities</label>
                <div className="relative">
                  <select
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value && !facilities.includes(value)) {
                        setFacilities([...facilities, value]);
                      }
                      e.target.value = "";
                    }}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white text-gray-900"
                  >
                    <option value="">Select facilities</option>
                    <option value="WiFi">WiFi</option>
                    <option value="T/V">T/V</option>
                    <option value="Mini Fridge">Mini Fridge</option>
                    <option value="Parking">Parking</option>
                    <option value="Balcony">Balcony</option>
                  </select>
                  {facilities.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {facilities.map((facility) => (
                        <span
                          key={facility}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                        >
                          {facility}
                          <button
                            type="button"
                            onClick={() => setFacilities(facilities.filter(f => f !== facility))}
                            className="hover:text-purple-900"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Beds</label>
                <input
                  type="number"
                  value={totalBeds}
                  onChange={(e) => setTotalBeds(e.target.value)}
                  placeholder="Enter total bed count"
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Maximum Occupancy</label>
                <input
                  type="number"
                  value={maxOccupancy}
                  onChange={(e) => setMaxOccupancy(e.target.value)}
                  placeholder="Enter max occupants"
                  min="1"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
            </div>

            {/* Room Photos */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room Photos <span className="text-gray-400 font-normal">(JPEG, JPG, HEIC and PNG only up to 3 MB)</span>
              </label>
              <div className="grid grid-cols-3 gap-4">
                {photoPreviews.map((preview, index) => (
                  <div key={index} className="relative border-2 border-dashed border-gray-300 rounded-lg h-[200px] overflow-hidden">
                    <img src={preview} alt={`Room photo ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
                {photoPreviews.length < 6 && (
                  <div className="relative border-2 border-dashed border-gray-300 rounded-lg h-[200px] flex flex-col items-center justify-center cursor-pointer hover:border-purple-400 transition bg-white">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <svg className="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-xs text-gray-400">142 x 170 px</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
