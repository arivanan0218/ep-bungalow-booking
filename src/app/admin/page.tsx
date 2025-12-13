import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import AdminDashboardClient from "./AdminDashboardClient";

export default async function AdminDashboard() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  return <AdminDashboardClient session={JSON.parse(JSON.stringify(session))} />;
}
