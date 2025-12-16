// src/app/admin/bookings/page.tsx
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminBookingsClient from "./AdminBookingsClient";

export default async function AdminBookingsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const bookings = await prisma.booking.findMany({
    where: { status: "PENDING_ADMIN" },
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
    orderBy: { createdAt: "asc" },
  });

  const plain = JSON.parse(JSON.stringify(bookings));

  return (
    <div className="p-6">
      <AdminBookingsClient bookings={plain} />
    </div>
  );
}
