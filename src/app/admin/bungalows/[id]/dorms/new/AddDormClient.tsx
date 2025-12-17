"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

interface Bungalow {
  id: string;
  name: string;
}

export default function AddDormClient({ bungalow }: { bungalow: Bungalow }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [dormName, setDormName] = useState("");
  const [dormType, setDormType] = useState("");
  const [bathroomType, setBathroomType] = useState("");
  const [facilities, setFacilities] = useState<string[]>([]);
  const [totalBeds, setTotalBeds] = useState("");
  const [bedLabels, setBedLabels] = useState<string[]>([]);
  const [roomPhotos, setRoomPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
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
    setRoomPhotos(roomPhotos.filter((_, i) => i !== index));
    setPhotoPreviews(photoPreviews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let photoUrls: string[] = [];

      // Upload all photos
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

      const res = await fetch(`/api/admin/bungalows/${bungalow.id}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: dormName,
          type: dormType,
          bathroomType,
          facilities: facilities.join(","),
          totalBeds: parseInt(totalBeds) || 0,
          capacity: parseInt(totalBeds) || 0,
          photos: photoUrls,
          isDorm: true,
          bedLabels: bedLabels.filter(label => label.trim() !== ""),
        }),
      });

      if (res.ok) {
        showToast("success", "Dorm added successfully!");
        router.push(`/admin/bungalows/${bungalow.id}`);
        router.refresh();
      } else {
        const data = await res.json();
        showToast("error", data.error || "Failed to add dorm");
      }
    } catch (error: any) {
      showToast("error", error.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push(`/admin/bungalows/${bungalow.id}`)}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Add New Dorm</h1>
              <p className="text-sm text-gray-500 mt-1">Create and configure a new dorm by adding its details</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.push(`/admin/bungalows/${bungalow.id}`)}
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

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Basic Informations</h3>
            
            {/* Row 1: Dorm Room Name, Dorm Room Type, Bathroom Type */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dorm Room Name</label>
                <input
                  type="text"
                  value={dormName}
                  onChange={(e) => setDormName(e.target.value)}
                  placeholder="Enter room name"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dorm Room Type</label>
                <select
                  value={dormType}
                  onChange={(e) => setDormType(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white text-gray-900"
                  required
                >
                  <option value="">Select dorm type</option>
                  <option value="AC">AC</option>
                  <option value="NON_AC">Non AC</option>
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
                  <option value="Attached">Attached</option>
                  <option value="Shared">Shared</option>
                </select>
              </div>
            </div>

            {/* Row 2: Total Beds, Facilities */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Beds</label>
                <input
                  type="number"
                  value={totalBeds}
                  onChange={(e) => {
                    const count = parseInt(e.target.value) || 0;
                    setTotalBeds(e.target.value);
                    // Auto-generate bed labels
                    const labels = Array.from({ length: count }, (_, i) => `Bed ${i + 1}`);
                    setBedLabels(labels);
                  }}
                  placeholder="Enter total beds"
                  min="1"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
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
                    <option value="TV">TV</option>
                    <option value="Mini Fridge">Mini Fridge</option>
                    <option value="Balcony">Balcony</option>
                    <option value="Lockers">Lockers</option>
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
            </div>

            {/* Bed Labels Section */}
            {parseInt(totalBeds) > 0 && bedLabels.length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bed Labels (Individual bed names for booking)
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {bedLabels.map((label, index) => (
                    <input
                      key={index}
                      type="text"
                      value={label}
                      onChange={(e) => {
                        const newLabels = [...bedLabels];
                        newLabels[index] = e.target.value;
                        setBedLabels(newLabels);
                      }}
                      placeholder={`Bed ${index + 1}`}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900"
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  💡 Each bed will be individually bookable with gender-based allocation (like Dehiwala system)
                </p>
              </div>
            )}

            {/* Room Photos */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room Photos <span className="text-gray-400 font-normal">(JPEG, JPG, HEIC and PNG only up to 3 MB)</span>
              </label>
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg min-h-[400px] flex flex-col items-center justify-center cursor-pointer hover:border-purple-400 transition bg-white p-8">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <svg className="w-16 h-16 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm text-gray-400 mb-1">142 x 170 px</span>
                <p className="text-xs text-gray-400 text-center max-w-md">The first uploaded image will be displayed as the cover photo for this room.</p>
                
                {photoPreviews.length > 0 && (
                  <div className="mt-6 w-full">
                    <div className="grid grid-cols-3 gap-4">
                      {photoPreviews.map((preview, index) => (
                        <div key={index} className="relative border-2 border-gray-300 rounded-lg h-[150px] overflow-hidden">
                          <img src={preview} alt={`Room photo ${index + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removePhoto(index);
                            }}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex gap-3">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h4 className="text-sm font-semibold text-blue-900 mb-1">Dorm Booking System</h4>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• Each bed can be booked individually by users</li>
                <li>• Gender-based allocation: Once a bed is booked for a gender, the entire dorm is locked to that gender for those dates</li>
                <li>• Users must select gender (Male/Female) when booking dorm beds</li>
                <li>• System prevents mixed-gender bookings in the same dorm for overlapping dates</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
