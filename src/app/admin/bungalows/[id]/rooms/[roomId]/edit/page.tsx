import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Room } from "@/models";
import EditRoomClient from "./EditRoomClient";

export default async function EditRoomPage({ params }: { params: Promise<{ id: string; roomId: string }> }) {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const { id: bungalowId, roomId } = await params;

  const room = await Room.findByPk(roomId);

  if (!room || room.bungalowId !== bungalowId) {
    redirect(`/admin/bungalows/${bungalowId}`);
  }

  return <EditRoomClient room={JSON.parse(JSON.stringify(room))} bungalowId={bungalowId} />;
}
