
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ userId, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || data.error || "Invalid user ID or password");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 px-5 py-10">

      {/* Login Card */}
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">

        {/* Red Brand Accent */}
        <div className="h-2 w-full bg-red-600" />

        <div className="p-7 sm:p-10">

          {/* Branding */}
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-extrabold tracking-wider text-gray-900">
              BULL<span className="text-red-600">DROID</span>
            </h1>

            <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-red-600" />

            <p className="mt-3 text-xs font-bold tracking-[0.2em] text-gray-500">
              ADMINISTRATION PORTAL
            </p>
          </div>

          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Welcome back
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Sign in to manage company events, news and updates.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">

            {/* User ID */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Admin User ID
              </label>

              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter your user ID"
                required
                autoComplete="username"
                className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-600 focus:bg-white focus:ring-2 focus:ring-red-100"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-600 focus:bg-white focus:ring-2 focus:ring-red-100"
              />
            </div>

            {/* Error */}
            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-red-600 py-3.5 font-semibold text-white shadow-md transition duration-200 hover:bg-red-700 hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

          </form>

          {/* Footer */}
          <div className="mt-9 border-t border-gray-200 pt-6 text-center">
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} Bulldroid. All rights reserved.
            </p>

            <p className="mt-1 text-xs font-medium text-gray-400">
              Restricted administrator access
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}
