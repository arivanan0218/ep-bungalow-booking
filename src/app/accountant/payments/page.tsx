import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { Payment, Booking, User, Bungalow, File as FileModel } from "@/models";
import AccountantPaymentsClient from "./AccountantPaymentsClient";

export const revalidate = 15;

export default async function AccountantPaymentsPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ACCOUNTANT") {
    redirect("/login");
  }

  const payments = await Payment.findAll({
    where: { status: "PENDING" },
    include: [
      {
        model: FileModel,
      },
      {
        model: Booking,
        include: [User, Bungalow],
      },
    ],
    order: [["createdAt", "ASC"]],
    limit: 100,
  });

  const plain = JSON.parse(JSON.stringify(payments));

  return <AccountantPaymentsClient payments={plain} session={JSON.parse(JSON.stringify(session))} />;
}
