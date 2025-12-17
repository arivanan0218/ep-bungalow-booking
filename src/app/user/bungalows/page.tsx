import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UserBungalowsClient from "./UserBungalowsClient";

export const revalidate = 30;

export default async function UserBungalowsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const bungalows = await prisma.bungalow.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      location: true,
      description: true,
      coverImage: true,
      facilities: true,
      bungalowType: true,
      rooms: {
        select: {
          id: true,
          name: true,
          type: true,
          capacity: true,
          isActive: true,
        },
        where: { isActive: true },
      },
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
