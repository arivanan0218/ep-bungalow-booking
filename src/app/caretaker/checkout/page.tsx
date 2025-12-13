import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CheckOutClient from "./CheckOutClient";

export default async function CheckOutPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "CARETAKER") {
    redirect("/login");
  }

  const checkedInBookings = await prisma.booking.findMany({
    where: {
      status: "APPROVED",
      checkedInAt: { not: null },
      checkedOutAt: null,
    },
    include: {
      user: true,
      bungalow: true,
      rooms: {
        include: { room: true },
      },
    },
    orderBy: { checkedInAt: "desc" },
  });

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Guest Check-Out
          </h1>
          <p className="text-gray-600">
            Process departures and log maintenance requirements
          </p>
        </div>

        <CheckOutClient bookings={JSON.parse(JSON.stringify(checkedInBookings))} />
      </div>
    </main>
  );
}
