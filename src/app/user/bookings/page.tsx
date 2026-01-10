import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Booking, Bungalow, BookingRoom, Room, Payment } from "@/models";
import UserBookingsClient from "./UserBookingsClient";

export const revalidate = 20;

export default async function MyBookingsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const userId = (session.user as any).id as string;

  const bookings = await Booking.findAll({
    where: { userId },
    include: [
      {
        model: Bungalow,
      },
      {
        model: BookingRoom,
        include: [Room],
      },
      {
        model: Payment,
      },
    ],
    order: [["createdAt", "DESC"]],
    limit: 50,
  });

  return (
    <UserBookingsClient
      session={JSON.parse(JSON.stringify(session))}
      bookings={JSON.parse(JSON.stringify(bookings))}
    />
  );
}
