
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const router = useRouter();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  async function fetchEvents() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/events", {
        credentials: "same-origin",
        cache: "no-store",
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

  useEffect(() => {
    fetchEvents();
  }, []);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });

    router.replace("/admin/login");
    router.refresh();
  }

  async function handleDelete(event) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(event.id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/events/${encodeURIComponent(event.id)}`,
        {
          method: "DELETE",
          credentials: "same-origin",
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete event");
      }

      setEvents((previous) =>
        previous.filter((item) => item.id !== event.id)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const published = events.filter(
    (event) => event.status === "published"
  ).length;

  const drafts = events.filter(
    (event) => event.status === "draft"
  ).length;

  const stats = [
    {
      label: "Total Events",
      value: events.length,
      description: "All recorded events",
      accent: "bg-gray-800",
    },
    {
      label: "Published",
      value: published,
      description: "Visible on website",
      accent: "bg-red-600",
    },
    {
      label: "Drafts",
      value: drafts,
      description: "Not yet published",
      accent: "bg-gray-400",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">

      {/* TOP HEADER */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

          <div>
            <h1 className="text-2xl font-extrabold tracking-wider text-gray-900">
              BULL<span className="text-red-600">DROID</span>
            </h1>
            <p className="mt-0.5 text-[10px] font-bold tracking-[0.2em] text-gray-500">
              ADMINISTRATION PORTAL
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-600 hover:bg-red-50 hover:text-red-600"
          >
            Logout
          </button>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">

        {/* PAGE TITLE */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-red-600">
              Overview
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-gray-900">
              Dashboard
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Manage Bulldroid company events, news and updates.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin/dashboard/events/new")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 hover:shadow-md"
          >
            <span className="text-lg leading-none">+</span>
            Add New Event
          </button>

        </div>

        {/* STATISTICS */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {stats.map((stat) => (
            <div
              key={stat.label}
              className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className={`absolute left-0 top-0 h-full w-1 ${stat.accent}`} />

              <p className="text-sm font-semibold text-gray-500">
                {stat.label}
              </p>

              <p className="mt-3 text-4xl font-extrabold tracking-tight text-gray-900">
                {stat.value}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                {stat.description}
              </p>
            </div>
          ))}

        </div>

        {/* EVENTS SECTION */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

          {/* SECTION HEADER */}
          <div className="flex flex-col justify-between gap-4 border-b border-gray-200 px-5 py-5 sm:flex-row sm:items-center sm:px-7">

            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Manage Events
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                View, edit and manage your website events.
              </p>
            </div>

            <button
              onClick={fetchEvents}
              disabled={loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-red-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>

          </div>

          {/* ERROR */}
          {error && (
            <div className="mx-5 mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600 sm:mx-7">
              {error}
            </div>
          )}

          {/* LOADING */}
          {loading ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-red-600" />
              <p className="text-sm text-gray-500">Loading events...</p>
            </div>

          ) : events.length === 0 ? (

            /* EMPTY STATE */
            <div className="px-6 py-16 text-center">
              

              <h4 className="text-lg font-bold text-gray-800">
                No events found
              </h4>

              <p className="mt-2 text-sm text-gray-500">
                Create your first event to get started.
              </p>

              <button
                onClick={() => router.push("/admin/dashboard/events/new")}
                className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Create Event
              </button>
            </div>

          ) : (

            /* EVENTS TABLE */
            <div className="overflow-x-auto">

              <table className="w-full min-w-[700px] text-left text-sm">

                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-bold">Event Title</th>
                    <th className="px-6 py-4 font-bold">Category</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                  {events.map((event) => (
                    <tr
                      key={event.id}
                      className="transition hover:bg-gray-50"
                    >

                      <td className="px-6 py-5">
                        <p className="font-semibold text-gray-900">
                          {event.title}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                          {event.category}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            event.status === "published"
                              ? "bg-red-50 text-red-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              event.status === "published"
                                ? "bg-red-600"
                                : "bg-gray-400"
                            }`}
                          />
                          {event.status === "published"
                            ? "Published"
                            : "Draft"}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">

                          <button
                            onClick={() =>
                              router.push(
                                `/admin/dashboard/events/${encodeURIComponent(event.id)}/edit`
                              )
                            }
                            className="font-semibold text-gray-600 transition hover:text-red-600"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(event)}
                            disabled={deletingId === event.id}
                            className="font-semibold text-red-600 transition hover:text-red-800 disabled:opacity-50"
                          >
                            {deletingId === event.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}

                </tbody>
              </table>

            </div>
          )}

          {/* TABLE FOOTER */}
          {!loading && events.length > 0 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
              <p className="text-xs text-gray-500">
                Showing <span className="font-bold text-gray-800">{events.length}</span> events
              </p>
            </div>
          )}

        </section>

        {/* FOOTER */}
        <footer className="mt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Bulldroid. Administration Portal.
        </footer>

      </div>
    </main>
  );
}
