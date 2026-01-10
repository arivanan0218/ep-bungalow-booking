import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Bungalow, Room } from "@/models";
import BungalowRoomsClient from "./BungalowRoomsClient";

export default async function BungalowRoomsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const { id } = await params;

  const bungalow = await Bungalow.findByPk(id, {
    include: [
      {
        model: Room,
      },
    ],
    order: [
      [Room, "name", "ASC"],
    ],
  });

  if (!bungalow) {
    redirect("/admin/bungalows");
  }

  return (
    <BungalowRoomsClient
      bungalow={JSON.parse(JSON.stringify(bungalow))}
      session={JSON.parse(JSON.stringify(session))}
    />
  );
}
