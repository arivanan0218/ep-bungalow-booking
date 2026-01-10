// src/app/user/bungalows/[id]/page.tsx
import { notFound, redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Bungalow, Room } from "@/models";
import BungalowDetailClient from "./BungalowDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function BungalowDetailPage({ params }: PageProps) {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "USER") {
    redirect("/login");
  }

  const { id } = await params;

  const bungalow = await Bungalow.findByPk(id, {
    include: [
      {
        model: Room,
        where: { isActive: true },
        required: false,
      },
    ],
    order: [
      [Room, "name", "ASC"],
    ],
  });

  if (!bungalow) {
    notFound();
  }

  // Make sure data is serializable
  const plain = JSON.parse(JSON.stringify(bungalow));

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <BungalowDetailClient bungalow={plain} />
      </div>
    </main>
  );
}
