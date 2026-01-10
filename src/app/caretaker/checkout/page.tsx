import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Booking, User, Bungalow, Room, BookingRoom } from "@/models";
import { Op } from "sequelize";
import CheckOutClient from "./CheckOutClient";

export default async function CheckOutPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "CARETAKER") {
    redirect("/login");
  }

  const checkedInBookings = await Booking.findAll({
    where: {
      status: "APPROVED",
      checkedInAt: { [Op.not]: null },
      checkedOutAt: null,
    },
    include: [
      { model: User },
      { model: Bungalow },
      {
        model: BookingRoom,
        include: [{ model: Room }]
      },
    ],
    order: [["checkedInAt", "DESC"]],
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
