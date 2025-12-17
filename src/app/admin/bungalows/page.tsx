// src/app/admin/bungalows/page.tsx
import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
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

  const bungalows = await prisma.bungalow.findMany({
    select: {
      id: true,
      name: true,
      location: true,
      description: true,
      isActive: true,
      googleMapLink: true,
      facilities: true,
      bungalowType: true,
      coverImage: true,
      rooms: {
        select: {
          id: true,
          name: true,
          type: true,
          isActive: true,
        },
      },
    },
    orderBy: { name: "asc" },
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
