"use client";

import { useRouter } from "next/navigation";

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

export default function ViewBungalowClient({ bungalow }: { bungalow: Bungalow }) {
  const router = useRouter();
  const facilities = bungalow.facilities ? bungalow.facilities.split(",") : [];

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
              <h1 className="text-2xl font-bold text-gray-900">View Bungalow</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                bungalow.isActive ? "bg-green-500 text-white" : "bg-red-500 text-white"
              }`}>
                {bungalow.isActive ? "Open" : "Closed"}
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push("/admin/bungalows")}
              className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700"
            >
              Close
            </button>
            <button
              onClick={() => router.push(`/admin/bungalows/${bungalow.id}/edit`)}
              className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
            >
              Edit Details
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-6">View bungalow details and manage facilities</p>

        {/* Basic Informations */}
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Basic Informations</h3>
          
          {/* Row 1: Bungalow Name, Location */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bungalow Name</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900">
                {bungalow.name}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900">
                {bungalow.location || "Not specified"}
              </div>
            </div>
          </div>

          {/* Row 2: Google Map Link, Facilities, Bungalow Type */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Google map Link</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900 truncate">
                {bungalow.googleMapLink || "Not specified"}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Facilities</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white min-h-[42px]">
                {facilities.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {facilities.map((facility, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                      >
                        {facility.trim()}
                        <button type="button" className="text-purple-700">×</button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-900">Not specified</span>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bungalow Type</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900">
                {bungalow.bungalowType || "Not specified"}
              </div>
            </div>
          </div>

          {/* Row 3: Description and Cover Upload */}
          <div className="flex flex-row flex-nowrap gap-4 items-start">
            <div className="flex flex-col flex-1 min-w-0">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900 min-h-[168px]">
                {bungalow.description || "No description provided"}
              </div>
            </div>
            <div className="flex flex-col w-[160px] shrink-0">
              <label className="block text-sm font-medium text-gray-700 mb-2">Cover Upload</label>
              <div className="border-2 border-gray-300 rounded-lg h-[168px] w-full flex items-center justify-center overflow-hidden bg-white">
                {bungalow.coverImage ? (
                  <img src={bungalow.coverImage} alt="Cover" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
