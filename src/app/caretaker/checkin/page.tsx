import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CheckInClient from "./CheckInClient";

export default async function CheckInPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "CARETAKER") {
    redirect("/login");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayBookings = await prisma.booking.findMany({
    where: {
      status: "APPROVED",
      checkInDate: {
        gte: today,
        lt: tomorrow,
      },
      checkedInAt: null,
    },
    include: {
      user: true,
      bungalow: true,
      rooms: {
        include: { room: true },
      },
      guests: true,
    },
    orderBy: { checkInDate: "asc" },
  });

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Guest Check-In
          </h1>
          <p className="text-gray-600">
            Process arrivals for today ({today.toLocaleDateString()})
          </p>
        </div>

        <CheckInClient bookings={JSON.parse(JSON.stringify(todayBookings))} />
      </div>
    </main>
  );
}
