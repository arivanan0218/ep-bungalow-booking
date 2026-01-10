import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Room } from "@/models";
import ViewRoomClient from "./ViewRoomClient";

export default async function ViewRoomPage({ params }: { params: Promise<{ id: string; roomId: string }> }) {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const { id: bungalowId, roomId } = await params;

  const room = await Room.findByPk(roomId);

  if (!room || room.bungalowId !== bungalowId) {
    redirect(`/admin/bungalows/${bungalowId}`);
  }

  return <ViewRoomClient room={JSON.parse(JSON.stringify(room))} bungalowId={bungalowId} />;
}
