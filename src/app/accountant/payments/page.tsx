import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AccountantPaymentsClient from "./AccountantPaymentsClient";

export default async function AccountantPaymentsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ACCOUNTANT") {
    redirect("/login");
  }

  const payments = await prisma.payment.findMany({
    where: { status: "PENDING" },
    include: {
      slipFile: true,
      booking: {
        include: {
          user: true,
          bungalow: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const plain = JSON.parse(JSON.stringify(payments));

  return <AccountantPaymentsClient payments={plain} session={JSON.parse(JSON.stringify(session))} />;
}
