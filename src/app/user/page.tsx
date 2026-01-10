import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Notification, Booking, Bungalow } from "@/models";
import UserDashboardClient from "./UserDashboardClient";

export default async function UserDashboard() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const userId = (session.user as any).id as string;

  const notifications = await Notification.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
    limit: 5,
    include: [
      {
        model: Booking,
        include: [Bungalow],
      },
    ],
  });

  return (
    <UserDashboardClient
      session={JSON.parse(JSON.stringify(session))}
      notifications={JSON.parse(JSON.stringify(notifications))}
    />
  );
}
