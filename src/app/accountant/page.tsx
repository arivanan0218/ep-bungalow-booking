import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import AccountantDashboardClient from "./AccountantDashboardClient";

export default async function AccountantDashboard() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ACCOUNTANT") {
    redirect("/login");
  }

  return <AccountantDashboardClient session={JSON.parse(JSON.stringify(session))} />;
}
