import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UserBookingsClient from "./UserBookingsClient";

export default async function MyBookingsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const userId = (session.user as any).id as string;

  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: {
      bungalow: true,
      rooms: {
        include: {
          room: true,
        },
      },
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <UserBookingsClient
      session={JSON.parse(JSON.stringify(session))}
      bookings={JSON.parse(JSON.stringify(bookings))}
    />
  );
}
