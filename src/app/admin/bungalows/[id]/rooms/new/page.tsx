import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Bungalow } from "@/models";
import AddRoomClient from "./AddRoomClient";

export default async function AddRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const { id: bungalowId } = await params;

  const bungalow = await Bungalow.findByPk(bungalowId);

  if (!bungalow) {
    redirect("/admin/bungalows");
  }

  return <AddRoomClient bungalow={JSON.parse(JSON.stringify(bungalow))} />;
}
