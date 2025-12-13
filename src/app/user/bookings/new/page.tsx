import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import NewBookingClient from "./NewBookingClient";

export default async function NewBookingPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: (session.user as any).id },
  });

  const bungalows = await prisma.bungalow.findMany({
    where: { isActive: true },
    include: {
      rooms: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <NewBookingClient
      session={JSON.parse(JSON.stringify(session))}
      user={{ name: user?.name || "", email: user?.email || "" }}
      bungalows={JSON.parse(JSON.stringify(bungalows))}
    />
  );
}
