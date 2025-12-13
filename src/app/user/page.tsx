import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UserDashboardClient from "./UserDashboardClient";

export default async function UserDashboard() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const userId = (session.user as any).id as string;

  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      booking: {
        include: { bungalow: true },
      },
    },
  });

  return (
    <UserDashboardClient
      session={JSON.parse(JSON.stringify(session))}
      notifications={JSON.parse(JSON.stringify(notifications))}
    />
  );
}
