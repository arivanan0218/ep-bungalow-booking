import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import Link from "next/link";

export default async function CaretakerDashboard() {
  const session = await getServerAuthSession();

  if (!session || (session.user as any).role !== "CARETAKER") {
    redirect("/login");
  }

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Caretaker Portal
        </h1>
        <p className="text-gray-600 mb-8">
          Manage guest check-ins and check-outs
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/caretaker/checkin"
            className="p-8 bg-white rounded-lg shadow hover:shadow-lg transition border-2 border-transparent hover:border-blue-500"
          >
            <div className="text-4xl mb-4">📥</div>
            <h2 className="text-2xl font-semibold mb-2">Check-In</h2>
            <p className="text-gray-600">
              Process guest arrivals and verify bookings
            </p>
          </Link>
          
          <Link
            href="/caretaker/checkout"
            className="p-8 bg-white rounded-lg shadow hover:shadow-lg transition border-2 border-transparent hover:border-green-500"
          >
            <div className="text-4xl mb-4">📤</div>
            <h2 className="text-2xl font-semibold mb-2">Check-Out</h2>
            <p className="text-gray-600">
              Process guest departures and log maintenance
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
