"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError("Invalid email or password");
      setLoading(false);
      return;
    }

    // Fetch session to get user role
    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json();

    // Role-based routing
    if (session?.user) {
      const role = (session.user as any).role;

      switch (role) {
        case "USER":
          router.push("/user");
          break;
        case "ACCOUNTANT":
          router.push("/accountant");
          break;
        case "ADMIN":
          router.push("/admin");
          break;
        case "CARETAKER":
          router.push("/caretaker");
          break;
        default:
          router.push("/");
      }
    } else {
      router.push(callbackUrl);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
      <div className="w-full max-w-md">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-xl p-8 space-y-6"
        >
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              EP Bungalow Booking - Login
            </h1>
            <p className="text-sm text-gray-500">Sign in to access your account</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white text-gray-900 placeholder:text-gray-400"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition bg-white text-gray-900 placeholder:text-gray-400"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-purple-600 text-white font-medium hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <div className="pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">Demo Accounts:</p>
            <div className="mt-2 space-y-1 text-xs text-gray-600">
              <p>
                <strong>Admin:</strong> admin@example.com
              </p>
              <p>
                <strong>User:</strong> user@example.com
              </p>
              <p>
                <strong>Accountant:</strong> accountant@example.com
              </p>
              <p>
                <strong>Caretaker:</strong> caretaker@example.com
              </p>
              <p className="text-center mt-2 text-gray-500">
                Password: <strong>password123</strong>
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
