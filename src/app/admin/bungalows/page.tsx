// src/app/admin/bungalows/page.tsx
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Bungalow, Room } from "@/models";
import { Suspense } from "react";
import dynamic from "next/dynamic";

const AdminBungalowsClient = dynamic(() => import("./AdminBungalowsClient"), {
  loading: () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-gray-500">Loading bungalows...</div>
    </div>
  ),
});

export const revalidate = 30;

export default async function AdminBungalowsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const bungalows = await Bungalow.findAll({
    include: [
      {
        model: Room,
        attributes: ["id", "name", "type", "isActive"],
      },
    ],
    order: [["name", "ASC"]],
  });

  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading...</div>
      </div>
    }>
      <AdminBungalowsClient bungalows={JSON.parse(JSON.stringify(bungalows))} session={JSON.parse(JSON.stringify(session))} />
    </Suspense>
  );
}
