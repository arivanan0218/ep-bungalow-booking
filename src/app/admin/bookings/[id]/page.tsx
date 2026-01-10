import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Booking, User, Bungalow, BookingRoom, Room, BookingBed, Bed, BookingGuest, Payment, File as FileModel, DocumentUpload } from "@/models";
import { Suspense } from "react";
import dynamic from "next/dynamic";
import { DetailsSkeleton } from "@/components/LoadingSkeleton";

const BookingDetailClient = dynamic(() => import("./BookingDetailClient"), {
  loading: () => (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <DetailsSkeleton />
      </div>
    </div>
  ),
});

export const revalidate = 30;

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const { id: bookingId } = await params;

  const booking = await Booking.findByPk(bookingId, {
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
  });

  if (!booking) {
    redirect("/admin/bookings");
  }

  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <DetailsSkeleton />
        </div>
      </div>
    }>
      <BookingDetailClient booking={JSON.parse(JSON.stringify(booking))} />
    </Suspense>
  );
}
