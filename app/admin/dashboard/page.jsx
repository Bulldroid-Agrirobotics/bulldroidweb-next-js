
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await fetch("/api/admin/events", {
          credentials: "same-origin",
        });

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          router.replace("/admin/login");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch events");
        }

        setEvents(data.events || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, [router]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });

    router.replace("/admin/login");
    router.refresh();
  }

  const published = events.filter(
    (event) => event.status === "published"
  ).length;

  const drafts = events.filter(
    (event) => event.status === "draft"
  ).length;

  return (
    <main className="min-h-screen bg-[#101713] p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">BULLDROID</h1>
            <p className="mt-1 text-sm text-green-400">
              ADMIN DASHBOARD
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-white/20 px-4 py-2 hover:bg-white/10"
          >
            Logout
          </button>
        </header>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
  <h2 className="text-2xl font-semibold">
    Dashboard Overview
  </h2>

  <button
    onClick={() => router.push("/admin/dashboard/events/new")}
    className="rounded-lg bg-green-500 px-5 py-3 font-semibold text-black transition hover:bg-green-400"
  >
    + Add New Event
  </button>
</div>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {[
            ["Total Events", events.length],
            ["Published", published],
            ["Drafts", drafts],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-white/10 bg-[#19231c] p-6"
            >
              <p className="text-sm text-gray-400">{label}</p>
              <p className="mt-3 text-3xl font-bold text-green-400">
                {value}
              </p>
            </div>
          ))}
        </div>

        <section className="rounded-xl border border-white/10 bg-[#19231c] p-6">
          <h3 className="mb-5 text-xl font-semibold">Recent Events</h3>

          {loading ? (
            <p className="text-gray-400">Loading events...</p>
          ) : error ? (
            <p className="text-red-400">{error}</p>
          ) : events.length === 0 ? (
            <p className="text-gray-400">No events found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-gray-400">
                  <tr>
                    <th className="p-3">Title</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-white/5"
                    >
                      <td className="p-3">{event.title}</td>
                      <td className="p-3">{event.category}</td>
                      <td className="p-3">{event.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
