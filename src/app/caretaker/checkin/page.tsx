import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Booking, User, Bungalow, Room, BookingRoom, BookingGuest } from "@/models";
import { Op } from "sequelize";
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

  const todayBookings = await Booking.findAll({
    where: {
      status: "APPROVED",
      checkInDate: {
        [Op.gte]: today,
        [Op.lt]: tomorrow,
      },
      checkedInAt: null,
    },
    include: [
      { model: User },
      { model: Bungalow },
      {
        model: BookingRoom,
        include: [{ model: Room }]
      },
      { model: BookingGuest },
    ],
    order: [["checkInDate", "ASC"]],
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
