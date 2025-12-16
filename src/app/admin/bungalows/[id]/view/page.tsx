import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ViewBungalowClient from "./ViewBungalowClient";

export default async function ViewBungalowPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const { id: bungalowId } = await params;

  const bungalow = await prisma.bungalow.findUnique({
    where: { id: bungalowId },
  });

  if (!bungalow) {
    redirect("/admin/bungalows");
  }

  return <ViewBungalowClient bungalow={JSON.parse(JSON.stringify(bungalow))} />;
}