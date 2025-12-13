// src/app/admin/bungalows/page.tsx
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminBungalowsClient from "./AdminBungalowsClient";

export default async function AdminBungalowsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const bungalows = await prisma.bungalow.findMany({
    include: {
      rooms: true,
    },
    orderBy: { name: "asc" },
  });

  return <AdminBungalowsClient bungalows={JSON.parse(JSON.stringify(bungalows))} session={JSON.parse(JSON.stringify(session))} />;
}
