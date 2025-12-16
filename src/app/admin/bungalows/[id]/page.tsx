import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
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

  const bungalow = await prisma.bungalow.findUnique({
    where: { id },
    include: {
      rooms: {
        orderBy: { name: "asc" },
      },
    },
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
