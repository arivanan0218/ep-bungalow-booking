"use client";

import { useRouter } from "next/navigation";

interface Room {
  id: string;
  name: string;
  type: string;
  capacity: number;
  isDorm: boolean;
}

export default function ViewRoomClient({ room, bungalowId }: { room: Room; bungalowId: string }) {
  const router = useRouter();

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
              <h1 className="text-2xl font-bold text-gray-900">View Room</h1>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500 text-white">
                Open
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/admin/bungalows/${bungalowId}`)}
              className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700"
            >
              Close
            </button>
            <button
              onClick={() => router.push(`/admin/bungalows/${bungalowId}/rooms/${room.id}/edit`)}
              className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
            >
              Edit Details
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-6">View room details and manage facilities</p>

        {/* Basic Informations */}
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Basic Informations</h3>
          
          {/* Row 1: Room Name, Room Type, Bathroom Type */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Room Name</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900">
                {room.name}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900">
                {room.type}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bathroom Type</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900">
                Attached Bathroom
              </div>
            </div>
          </div>

          {/* Row 2: Facilities, Total Beds, Maximum Occupancy */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Facilities</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white min-h-[42px]">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                    WiFi
                    <button type="button" className="text-purple-700">×</button>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                    T/V
                    <button type="button" className="text-purple-700">×</button>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                    Parking
                    <button type="button" className="text-purple-700">×</button>
                  </span>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Total Beds</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900">
                2
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Maximum Occupancy</label>
              <div className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white text-gray-900">
                {room.capacity}
              </div>
            </div>
          </div>

          {/* Room Photos */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Photos <span className="text-gray-400 font-normal">(JPEG, JPG, HEIC and PNG only up to 3 MB)</span>
            </label>
            <div className="grid grid-cols-3 gap-4">
              {/* Existing photos */}
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg h-[200px] overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop" 
                  alt="Room photo 1" 
                  className="w-full h-full object-cover" 
                />
                <button
                  type="button"
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg h-[200px] overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop" 
                  alt="Room photo 2" 
                  className="w-full h-full object-cover" 
                />
                <button
                  type="button"
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
              {/* Upload placeholder */}
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg h-[200px] flex flex-col items-center justify-center cursor-pointer hover:border-purple-400 transition bg-white">
                <svg className="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-xs text-gray-400">142 x 170 px</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
