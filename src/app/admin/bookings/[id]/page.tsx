import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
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

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      bungalow: {
        select: { name: true },
      },
      rooms: {
        include: {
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
