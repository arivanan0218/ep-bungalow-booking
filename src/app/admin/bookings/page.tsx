// src/app/admin/bookings/page.tsx
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Suspense } from "react";
import dynamic from "next/dynamic";

const AdminBookingsClient = dynamic(() => import("./AdminBookingsClient"), {
  loading: () => (
    <div className="p-6">
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading bookings...</div>
      </div>
    </div>
  ),
});

export const revalidate = 20;

export default async function AdminBookingsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const bookings = await prisma.booking.findMany({
    select: {
      id: true,
      status: true,
      createdAt: true,
      checkInDate: true,
      checkOutDate: true,
      user: {
        select: { name: true, email: true },
      },
      bungalow: {
        select: { name: true },
      },
      rooms: {
        select: {
          room: {
            select: { id: true, name: true, type: true },
          },
        },
      },
      beds: {
        select: {
          id: true,
          bedId: true,
          gender: true,
          bed: {
            select: { bedLabel: true },
          },
        },
      },
      guests: {
        select: { id: true, name: true, relationship: true, nic: true },
      },
      payments: {
        select: {
          id: true,
          amount: true,
          status: true,
          slipFile: {
            select: { url: true, mimeType: true },
          },
        },
      },
      documents: {
        select: {
          id: true,
          type: true,
          file: {
            select: { url: true, mimeType: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const plain = JSON.parse(JSON.stringify(bookings));

  return (
    <div className="p-6">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-gray-500">Loading...</div>
        </div>
      }>
        <AdminBookingsClient bookings={plain} />
      </Suspense>
    </div>
  );
}
