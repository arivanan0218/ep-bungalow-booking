import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Booking, Payment, Bungalow, User } from "@/models";
import AdminReportsClient from "./AdminReportsClient";

export default async function AdminReportsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const totalBookings = await Booking.count();
  const approvedBookings = await Booking.count({
    where: { status: "APPROVED" },
  });
  const pendingBookings = await Booking.count({
    where: { status: "PENDING_ADMIN" },
  });
  const rejectedBookings = await Booking.count({
    where: { status: "REJECTED" },
  });
  const cancelledBookings = await Booking.count({
    where: { status: "CANCELLED" },
  });
  const completedBookings = await Booking.count({
    where: { status: "COMPLETED" },
  });
  const noShowBookings = await Booking.count({
    where: { isNoShow: true },
  });

  const payments = await Payment.findAll({
    where: { status: "VERIFIED" },
  });

  const totalRevenue = payments.reduce(
    (sum: number, p: any) => sum + parseFloat(p.amount.toString()),
    0
  );

  const bookingsByBungalowRaw = await Booking.findAll({
    attributes: [
      "bungalowId",
      [Booking.sequelize!.fn("COUNT", Booking.sequelize!.col("id")), "count"],
    ],
    group: ["bungalowId"],
    raw: true,
  });

  const bungalows = await Bungalow.findAll({
    attributes: ["id", "name"],
  });

  const recentBookings = await Booking.findAll({
    limit: 10,
    order: [["createdAt", "DESC"]],
    include: [
      { model: User, attributes: ["name", "email"] },
      { model: Bungalow, attributes: ["name"] },
      { model: Payment, attributes: ["amount", "status"] },
    ],
  });

  const stats = {
    totalBookings,
    approvedBookings,
    pendingBookings,
    rejectedBookings,
    cancelledBookings,
    completedBookings,
    noShowBookings,
    totalRevenue,
    bookingsByBungalow: (bookingsByBungalowRaw as any).map((b: any) => ({
      bungalowId: b.bungalowId,
      bungalowName:
        bungalows.find((bg: any) => bg.id === b.bungalowId)?.name || "Unknown",
      count: parseInt(b.count),
    })),
    recentBookings: JSON.parse(JSON.stringify(recentBookings)),
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Reports & Analytics
          </h1>
          <p className="text-gray-600">
            Overview of bookings, revenue, and system statistics
          </p>
        </div>

        <AdminReportsClient stats={stats} />
      </div>
    </main>
  );
}
