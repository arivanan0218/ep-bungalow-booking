import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { User, Bungalow, Room } from "@/models";
import NewBookingClient from "./NewBookingClient";

export default async function NewBookingPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const user = await User.findByPk((session.user as any).id);

  const bungalows = await Bungalow.findAll({
    where: { isActive: true },
    include: [
      {
        model: Room,
        where: { isActive: true },
        required: false,
      },
    ],
    order: [
      ["name", "ASC"],
      [Room, "name", "ASC"],
    ],
  });

  return (
    <NewBookingClient
      session={JSON.parse(JSON.stringify(session))}
      user={{ name: user?.name || "", email: user?.email || "" }}
      bungalows={JSON.parse(JSON.stringify(bungalows))}
    />
  );
}
