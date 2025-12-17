import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AccountantPaymentsClient from "./AccountantPaymentsClient";

export const revalidate = 15;

export default async function AccountantPaymentsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ACCOUNTANT") {
    redirect("/login");
  }

  const payments = await prisma.payment.findMany({
    where: { status: "PENDING" },
    select: {
      id: true,
      amount: true,
      status: true,
      createdAt: true,
      slipFile: {
        select: { id: true, url: true, mimeType: true },
      },
      booking: {
        select: {
          id: true,
          checkInDate: true,
          checkOutDate: true,
          user: {
            select: { id: true, name: true, email: true },
          },
          bungalow: {
            select: { id: true, name: true },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
    take: 100,
  });

  const plain = JSON.parse(JSON.stringify(payments));

  return <AccountantPaymentsClient payments={plain} session={JSON.parse(JSON.stringify(session))} />;
}
