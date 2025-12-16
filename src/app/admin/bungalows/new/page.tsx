import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import AddBungalowClient from "./AddBungalowClient";

export default async function AddBungalowPage() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  return <AddBungalowClient session={JSON.parse(JSON.stringify(session))} />;
}
