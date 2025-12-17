import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminBlocksClient from "./AdminBlocksClient";

export const revalidate = 30;

export default async function AdminBlocksPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const [blocks, rooms] = await Promise.all([
    prisma.roomBlock.findMany({
      select: {
        id: true,
        startDate: true,
        endDate: true,
        reason: true,
        room: {
          select: {
            id: true,
            name: true,
            bungalow: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { startDate: "asc" },
    }),
    prisma.room.findMany({
      select: {
        id: true,
        name: true,
        bungalow: {
          select: { id: true, name: true },
        },
      },
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
  ]);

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
