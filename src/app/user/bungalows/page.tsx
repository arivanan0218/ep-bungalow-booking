import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UserBungalowsClient from "./UserBungalowsClient";

export default async function UserBungalowsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const bungalows = await prisma.bungalow.findMany({
    where: { isActive: true },
    include: {
      rooms: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <UserBungalowsClient
      session={JSON.parse(JSON.stringify(session))}
      bungalows={JSON.parse(JSON.stringify(bungalows))}
    />
  );
}
