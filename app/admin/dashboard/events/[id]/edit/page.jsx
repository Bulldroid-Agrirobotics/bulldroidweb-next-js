
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id;

  const [form, setForm] = useState({
    title: "",
    category: "",
    excerpt: "",
    content: "",
    eventDate: "",
    location: "",
    status: "draft",
  });

  const [existingImage, setExistingImage] = useState("");
  const [existingGallery, setExistingGallery] = useState([]);
  const [newCover, setNewCover] = useState(null);
  const [newGallery, setNewGallery] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!eventId) return;

    async function loadEvent() {
      try {
        const response = await fetch(
          `/api/admin/events/${encodeURIComponent(eventId)}`,
          {
            credentials: "same-origin",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          router.replace("/admin/login");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load event");
        }

        const event = data.event;

        setForm({
          title: event.title || "",
          category: event.category || "",
          excerpt: event.excerpt || "",
          content: event.content || "",
          eventDate: event.eventDate
            ? event.eventDate.slice(0, 10)
            : "",
          location: event.location || "",
          status: event.status || "draft",
        });

        setExistingImage(event.image || "");
        setExistingGallery(event.additionalImages || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [eventId, router]);

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function uploadImage(file) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/admin/upload", {
      method: "POST",
      credentials: "same-origin",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Image upload failed");
    }

    return data.image.url;
  }

  function removeGalleryImage(index) {
    setExistingGallery((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  async function handleSave() {
    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.category.trim() ||
      !form.excerpt.trim() ||
      !form.content.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!newCover && !existingImage) {
      setError("Please select a cover image.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = existingImage;

      if (newCover) {
        imageUrl = await uploadImage(newCover);
      }

      const uploadedGallery = [];

      for (const file of newGallery) {
        const url = await uploadImage(file);
        uploadedGallery.push(url);
      }

      const updatedEvent = {
        ...form,
        eventDate: form.eventDate || null,
        image: imageUrl,
        additionalImages: [
          ...existingGallery,
          ...uploadedGallery,
        ],
      };

      const response = await fetch(
        `/api/admin/events/${encodeURIComponent(eventId)}`,
        {
          method: "PATCH",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedEvent),
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to update event");
      }

      setSuccess("Event updated successfully!");

      setTimeout(() => {
        router.push("/admin/dashboard");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-600 focus:bg-white focus:ring-2 focus:ring-red-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-red-600" />
          <p className="text-sm text-gray-500">Loading event...</p>
        </div>
      </main>
    );
  }

  if (error && !form.title) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Unable to load event
          </h2>
          <p className="mt-3 text-sm text-red-600">{error}</p>
          <button
            onClick={() => router.push("/admin/dashboard")}
            className="mt-6 rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">

      {/* HEADER */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-wider text-gray-900">
              BULL<span className="text-red-600">DROID</span>
            </h1>
            <p className="mt-0.5 text-[10px] font-bold tracking-[0.2em] text-gray-500">
              ADMINISTRATION PORTAL
            </p>
          </div>

          <button
            onClick={() => router.push("/admin/dashboard")}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-red-600 hover:bg-red-50 hover:text-red-600"
          >
            ← Dashboard
          </button>
        </div>
      </header>

      {/* CONTENT */}
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">

        {/* PAGE TITLE */}
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-red-600">
            Event Management
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Edit Event
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Update your Bulldroid event details, images and publication status.
          </p>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">

          {/* EVENT DETAILS */}
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 border-b border-gray-200 pb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Event Information
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Edit the basic details displayed on your website.
              </p>
            </div>

            <div className="space-y-5">

              <div>
                <label className={labelClass}>Event Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Enter event title"
                />
              </div>

              <div>
                <label className={labelClass}>Category *</label>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Enter event category"
                />
              </div>

              <div>
                <label className={labelClass}>Short Description *</label>
                <textarea
                  name="excerpt"
                  value={form.excerpt}
                  onChange={handleChange}
                  rows={3}
                  required
                  className={inputClass}
                  placeholder="Write a short summary of the event"
                />
              </div>

              <div>
                <label className={labelClass}>Full Description *</label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  rows={7}
                  required
                  className={inputClass}
                  placeholder="Enter the full event description"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Event Date</label>
                  <input
                    type="date"
                    name="eventDate"
                    value={form.eventDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    Optional
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter event location"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Publication Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>

                <p className="mt-2 text-xs text-gray-400">
                  Published events are visible on the public website.
                </p>
              </div>

            </div>
          </section>

          {/* COVER IMAGE */}
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 border-b border-gray-200 pb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Cover Image
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Manage the main image shown on the event card.
              </p>
            </div>

            {existingImage && (
              <div className="mb-6">
                <p className={labelClass}>Current Cover Image</p>
                <img
                  src={existingImage}
                  alt="Current cover"
                  className="h-52 w-full max-w-md rounded-xl border border-gray-200 bg-gray-50 object-cover"
                />
                <span className="mt-2 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                  Current cover
                </span>
              </div>
            )}

            <label className={labelClass}>Replace Cover Image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                setNewCover(e.target.files?.[0] || null)
              }
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-600 file:mr-4 file:rounded-md file:border-0 file:bg-red-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-red-700"
            />

            {newCover && (
              <p className="mt-3 text-sm font-medium text-red-600">
                New cover selected: {newCover.name}
              </p>
            )}

            <p className="mt-2 text-xs text-gray-400">
              JPEG, PNG or WebP. Maximum 175 KB.
            </p>
          </section>

          {/* GALLERY */}
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 border-b border-gray-200 pb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Gallery Images
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Manage the additional images shown inside the event gallery.
              </p>
            </div>

            <label className={labelClass}>Existing Gallery Images</label>

            {existingGallery.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                <p className="text-sm text-gray-500">
                  No gallery images currently available.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {existingGallery.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-white p-2"
                  >
                    <img
                      src={image}
                      alt={`Gallery ${index + 1}`}
                      className="h-32 w-full rounded-lg object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeGalleryImage(index)}
                      className="mt-3 w-full rounded-md border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      Remove Image
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 border-t border-gray-200 pt-6">
              <label className={labelClass}>
                Add New Gallery Images
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) =>
                  setNewGallery(Array.from(e.target.files || []))
                }
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-600 file:mr-4 file:rounded-md file:border-0 file:bg-red-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-red-700"
              />

              {newGallery.length > 0 && (
                <p className="mt-3 text-sm font-medium text-red-600">
                  {newGallery.length} new image(s) selected.
                </p>
              )}

              <p className="mt-2 text-xs text-gray-400">
                Each image must be 175 KB or smaller.
              </p>
            </div>
          </section>

          {/* FEEDBACK */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg border border-gray-300 bg-gray-100 p-4 text-sm font-semibold text-gray-700">
              ✓ {success}
            </div>
          )}

          {/* ACTIONS */}
          <div className="flex flex-col-reverse justify-between gap-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:px-8">

            <button
              type="button"
              onClick={() => router.push("/admin/dashboard")}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:border-gray-500 hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-red-600 px-8 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

          </div>

        </form>

        <footer className="mt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Bulldroid. Administration Portal.
        </footer>

      </div>
    </main>
  );
}
