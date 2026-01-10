import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Bungalow, Room } from "@/models";
import UserBungalowsClient from "./UserBungalowsClient";

export const revalidate = 30;

export default async function UserBungalowsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const bungalows = await Bungalow.findAll({
    where: { isActive: true },
    include: [
      {
        model: Room,
        where: { isActive: true },
        required: false, // If a bungalow has no active rooms, still show it? Prisma did this.
      },
    ],
    order: [["name", "ASC"]],
  });

  return (
    <UserBungalowsClient
      session={JSON.parse(JSON.stringify(session))}
      bungalows={JSON.parse(JSON.stringify(bungalows))}
    />
  );
}
