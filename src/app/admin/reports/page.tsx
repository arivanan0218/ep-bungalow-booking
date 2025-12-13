import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminReportsClient from "./AdminReportsClient";

export default async function AdminReportsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const totalBookings = await prisma.booking.count();
  const approvedBookings = await prisma.booking.count({
    where: { status: "APPROVED" },
  });
  const pendingBookings = await prisma.booking.count({
    where: { status: "PENDING_ADMIN" },
  });
  const rejectedBookings = await prisma.booking.count({
    where: { status: "REJECTED" },
  });
  const cancelledBookings = await prisma.booking.count({
    where: { status: "CANCELLED" },
  });
  const completedBookings = await prisma.booking.count({
    where: { status: "COMPLETED" },
  });
  const noShowBookings = await prisma.booking.count({
    where: { isNoShow: true },
  });

  const payments = await prisma.payment.findMany({
    where: { status: "VERIFIED" },
  });

  const totalRevenue = payments.reduce(
    (sum: number, p: any) => sum + parseFloat(p.amount.toString()),
    0
  );

  const bookingsByBungalow = await prisma.booking.groupBy({
    by: ["bungalowId"],
    _count: true,
  });

  const bungalows = await prisma.bungalow.findMany({
    select: { id: true, name: true },
  });

  const recentBookings = await prisma.booking.findMany({
    take: 10,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      bungalow: { select: { name: true } },
      payments: { select: { amount: true, status: true } },
    },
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
    bookingsByBungalow: bookingsByBungalow.map((b: any) => ({
      bungalowId: b.bungalowId,
      bungalowName:
        bungalows.find((bg: any) => bg.id === b.bungalowId)?.name || "Unknown",
      count: b._count,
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
