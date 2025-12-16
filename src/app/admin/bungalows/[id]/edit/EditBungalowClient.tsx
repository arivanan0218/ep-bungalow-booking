"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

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
}

export default function EditBungalowClient({ bungalow }: { bungalow: Bungalow }) {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [name, setName] = useState(bungalow.name);
  const [location, setLocation] = useState(bungalow.location || "");
  const [googleMapLink, setGoogleMapLink] = useState(bungalow.googleMapLink || "");
  const [bungalowType, setBungalowType] = useState(bungalow.bungalowType || "");
  const [description, setDescription] = useState(bungalow.description || "");
  const [facilities, setFacilities] = useState<string[]>(
    bungalow.facilities ? bungalow.facilities.split(",").map(f => f.trim()) : []
  );
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(bungalow.coverImage);
  const [saving, setSaving] = useState(false);

  const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteCoverImage = () => {
    setCoverImage(null);
    setCoverImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let coverImageUrl = coverImagePreview;

      // Upload new cover image if selected
      if (coverImage) {
        const formData = new FormData();
        formData.append("file", coverImage);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          coverImageUrl = uploadData.url;
        } else {
          showToast("warning", "Image upload failed, keeping existing image");
        }
      }

      const res = await fetch(`/api/admin/bungalows/${bungalow.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          location,
          googleMapLink,
          facilities: facilities.join(","),
          bungalowType,
          description,
          coverImage: coverImageUrl,
        }),
      });

      if (res.ok) {
        showToast("success", "Bungalow updated successfully!");
        router.push("/admin/bungalows");
        router.refresh();
      } else {
        const data = await res.json();
        showToast("error", data.error || "Failed to update bungalow");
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
              onClick={() => router.push("/admin/bungalows")}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">Edit Bungalow</h1>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500 text-white">
                Open
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.push("/admin/bungalows")}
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

        <p className="text-sm text-gray-500 mb-6">Edit bungalow details and manage facilities</p>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Basic Informations</h3>
            
            {/* Row 1: Bungalow Name, Location */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bungalow Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter bungalow name"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter location"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* Row 2: Google Map Link, Facilities, Bungalow Type */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Google map Link</label>
                <input
                  type="text"
                  value={googleMapLink}
                  onChange={(e) => setGoogleMapLink(e.target.value)}
                  placeholder="Enter Google Maps link"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400"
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
                    <option value="A/C">A/C</option>
                    <option value="Non A/C">Non A/C</option>
                    <option value="Parking">Parking</option>
                    <option value="WiFi">WiFi</option>
                    <option value="Kitchen">Kitchen</option>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Bungalow Type</label>
                <select
                  value={bungalowType}
                  onChange={(e) => setBungalowType(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white text-gray-900"
                >
                  <option value="">Select type</option>
                  <option value="Rooms and Dorm">Rooms and Dorm</option>
                  <option value="Rooms Only">Rooms Only</option>
                  <option value="Dorm Only">Dorm Only</option>
                </select>
              </div>
            </div>

            {/* Row 3: Description and Cover Upload */}
            <div className="flex flex-row flex-nowrap gap-4 items-start">
              <div className="flex flex-col flex-1 min-w-0">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-white flex-1 min-w-0 text-gray-900 placeholder:text-gray-400"
                  rows={6}
                />
              </div>
              <div className="flex flex-col w-[160px] shrink-0">
                <label className="block text-sm font-medium text-gray-700 mb-2">Cover Upload</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg h-[168px] w-full flex flex-col items-center justify-center cursor-pointer hover:border-purple-400 transition relative overflow-hidden bg-white">
                  {coverImagePreview ? (
                    <>
                      <img src={coverImagePreview} alt="Cover" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={handleDeleteCoverImage}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </>
                  ) : (
                    <>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverImageChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <svg className="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-xs text-gray-400">142 x 170 px</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
