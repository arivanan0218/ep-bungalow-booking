import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminBlocksClient from "./AdminBlocksClient";

export default async function AdminBlocksPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const blocks = await prisma.roomBlock.findMany({
    include: {
      room: {
        include: { bungalow: true },
      },
    },
    orderBy: { startDate: "asc" },
  });

  const rooms = await prisma.room.findMany({
    include: { bungalow: true },
    where: { isActive: true },
    orderBy: { name: "asc" },
  });

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Room Blocks Management
          </h1>
          <p className="text-gray-600">
            Block rooms for maintenance or official use
          </p>
        </div>

        <AdminBlocksClient
          blocks={JSON.parse(JSON.stringify(blocks))}
          rooms={JSON.parse(JSON.stringify(rooms))}
        />
      </div>
    </main>
  );
}
