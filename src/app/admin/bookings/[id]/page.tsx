import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import BookingDetailClient from "./BookingDetailClient";

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const { id: bookingId } = await params;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: true,
      bungalow: true,
      rooms: {
        include: { room: true },
      },
      beds: {
        include: { bed: true },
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
  });

  if (!booking) {
    redirect("/admin/bookings");
  }

  return <BookingDetailClient booking={JSON.parse(JSON.stringify(booking))} />;
}
