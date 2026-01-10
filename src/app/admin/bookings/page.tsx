// src/app/admin/bookings/page.tsx
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Booking, User, Bungalow, BookingRoom, Room, BookingBed, Bed, BookingGuest, Payment, File as FileModel, DocumentUpload } from "@/models";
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

  const bookings = await Booking.findAll({
    include: [
      { model: User, attributes: ["name", "email"] },
      { model: Bungalow, attributes: ["name"] },
      {
        model: BookingRoom,
        include: [{ model: Room, attributes: ["id", "name", "type"] }]
      },
      {
        model: BookingBed,
        include: [{ model: Bed, attributes: ["bedLabel"] }]
      },
      { model: BookingGuest },
      {
        model: Payment,
        include: [{ model: FileModel, attributes: ["url", "mimeType"] }]
      },
      {
        model: DocumentUpload,
        include: [{ model: FileModel, attributes: ["url", "mimeType"] }]
      },
    ],
    order: [["createdAt", "DESC"]],
    limit: 100,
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
