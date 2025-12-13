// src/app/admin/bookings/page.tsx
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminBookingsClient from "./AdminBookingsClient";

export default async function AdminBookingsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const bookings = await prisma.booking.findMany({
    where: { status: "PENDING_ADMIN" },
    include: {
      user: true,
      bungalow: true,
      rooms: {
        include: { room: true },
      },
      guests: true,
      payments: {
        include: {
          slipFile: true,
        },
      },
      documents: {
        include: { file: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const plain = JSON.parse(JSON.stringify(bookings));

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bookings Pending Admin Approval
          </h1>
          <p className="text-base text-gray-600">
            Review verified bookings and approve or reject them. A basic conflict
            check will prevent double-booking rooms for overlapping dates.
          </p>
        </div>

        <AdminBookingsClient bookings={plain} />
      </div>
    </main>
  );
}
