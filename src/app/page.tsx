// src/app/page.tsx
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">EP Bungalow Booking System</h1>
      <p className="text-gray-600">Please log in to access your portal.</p>
      <Link
        href="/login"
        className="px-4 py-2 rounded bg-blue-600 text-white text-sm"
      >
        Go to Login
      </Link>
    </main>
  );
}
