import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UserBookingsClient from "./UserBookingsClient";

export const revalidate = 20;

export default async function MyBookingsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const userId = (session.user as any).id as string;

  const bookings = await prisma.booking.findMany({
    where: { userId },
    select: {
      id: true,
      status: true,
      createdAt: true,
      checkInDate: true,
      checkOutDate: true,
      bungalow: {
        select: { id: true, name: true, location: true },
      },
      rooms: {
        select: {
          room: {
            select: { id: true, name: true, type: true },
          },
        },
      },
      payments: {
        select: { id: true, amount: true, status: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <UserBookingsClient
      session={JSON.parse(JSON.stringify(session))}
      bookings={JSON.parse(JSON.stringify(bookings))}
    />
  );
}
