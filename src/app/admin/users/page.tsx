import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { User, Booking } from "@/models";
import AdminUsersClient from "./AdminUsersClient";

export const revalidate = 30;

export default async function AdminUsersPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const users = await User.findAll({
    where: { role: "USER" },
    attributes: {
      include: [
        [
          User.sequelize!.literal(`(
            SELECT COUNT(*)
            FROM Bookings AS b
            WHERE b.userId = User.id
          )`),
          "bookingsCount"
        ]
      ]
    },
    order: [["createdAt", "DESC"]],
  });

  // Re-map to match Prisma's output shape for the client component
  const plain = JSON.parse(JSON.stringify(users)).map((u: any) => ({
    ...u,
    _count: { bookings: parseInt(u.bookingsCount) || 0 }
  }));

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            User Management
          </h1>
          <p className="text-gray-600">
            Manage user accounts and access control
          </p>
        </div>

        <AdminUsersClient users={plain} />
      </div>
    </main>
  );
}
