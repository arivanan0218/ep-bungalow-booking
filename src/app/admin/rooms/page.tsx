// src/app/admin/rooms/page.tsx
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminRoomsClient from "./AdminRoomsClient";

export default async function AdminRoomsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const rooms = await prisma.room.findMany({
    include: {
      bungalow: true,
    },
    orderBy: [
      { bungalow: { name: "asc" } },
      { name: "asc" },
    ],
  });

  const plain = JSON.parse(JSON.stringify(rooms));

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Manage Rooms
          </h1>
          <p className="text-base text-gray-600">
            View all rooms across bungalows and activate/deactivate them.
          </p>
        </div>
        <AdminRoomsClient initialRooms={plain} />
      </div>
    </main>
  );
}
