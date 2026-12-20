"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewEventPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    category: "",
    excerpt: "",
    content: "",
    eventDate: "",
    location: "",
  });

  const [coverImage, setCoverImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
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

  async function handleSubmit(status) {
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

    if (!coverImage) {
      setError("Please select a cover image.");
      return;
    }

    setLoading(true);

    try {
      // Upload cover image
      const imageUrl = await uploadImage(coverImage);

      // Upload gallery images
      const additionalImages = [];

      for (const file of galleryImages) {
        const url = await uploadImage(file);
        additionalImages.push(url);
      }

      // Create event
      const response = await fetch("/api/admin/events", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          image: imageUrl,
          additionalImages,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create event");
      }

      setSuccess(
        status === "published"
          ? "Event published successfully!"
          : "Event saved as draft successfully!"
      );

      setTimeout(() => {
        router.push("/admin/dashboard");
        router.refresh();
      }, 1200);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-600 focus:bg-white focus:ring-2 focus:ring-red-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  const fileClass =
    "block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-red-600 file:px-4 file:py-2 file:font-semibold file:text-white file:transition hover:file:bg-red-700";

  return (
    <main className="min-h-screen bg-gray-100 px-5 py-10">

      <div className="mx-auto max-w-4xl">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.push("/admin/dashboard")}
          className="mb-6 text-sm font-semibold text-red-600 transition hover:text-red-700"
        >
          ← Back to Dashboard
        </button>

        {/* Main Card */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">

          {/* Red Brand Accent */}
          <div className="h-2 w-full bg-red-600" />

          <div className="p-7 sm:p-10">

            {/* Branding */}
            <div className="mb-10">

              <h1 className="text-3xl font-extrabold tracking-wider text-gray-900">
                BULL<span className="text-red-600">DROID</span>
              </h1>

              <div className="mt-3 h-1 w-12 rounded-full bg-red-600" />

              <p className="mt-3 text-xs font-bold tracking-[0.2em] text-gray-500">
                ADMINISTRATION PORTAL
              </p>

            </div>

            {/* Heading */}
            <div className="mb-8">

              <h2 className="text-2xl font-bold text-gray-900">
                Create New Event
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Add an event to the Bulldroid website.
              </p>

            </div>

            {/* Event Form */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="space-y-6"
            >

              {/* Event Title */}
              <div>
                <label className={labelClass}>
                  Event Title *
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter event title"
                  className={inputClass}
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className={labelClass}>
                  Category *
                </label>

                <input
                  type="text"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="e.g. Workshop, Exhibition, Award"
                  className={inputClass}
                  required
                />
              </div>

              {/* Short Description */}
              <div>
                <label className={labelClass}>
                  Short Description *
                </label>

                <textarea
                  name="excerpt"
                  value={form.excerpt}
                  onChange={handleChange}
                  rows={3}
                  placeholder="A short summary for the event card"
                  className={inputClass}
                  required
                />
              </div>

              {/* Full Description */}
              <div>
                <label className={labelClass}>
                  Full Description *
                </label>

                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  rows={7}
                  placeholder="Write the complete event details"
                  className={inputClass}
                  required
                />
              </div>

              {/* Date and Location */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div>
                  <label className={labelClass}>
                    Event Date
                  </label>

                  <input
                    type="date"
                    name="eventDate"
                    value={form.eventDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Location
                  </label>

                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Event location"
                    className={inputClass}
                  />
                </div>

              </div>

              {/* Cover Image */}
              <div>

                <label className={labelClass}>
                  Cover Image *
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setCoverImage(e.target.files?.[0] || null)
                  }
                  className={fileClass}
                />

                <p className="mt-2 text-xs text-gray-500">
                  JPEG, PNG or WebP. Maximum size: 175 KB.
                </p>

                {coverImage && (
                  <p className="mt-2 text-sm font-medium text-red-600">
                    Selected: {coverImage.name}
                  </p>
                )}

              </div>

              {/* Gallery Images */}
              <div>

                <label className={labelClass}>
                  Additional Gallery Images
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) =>
                    setGalleryImages(
                      Array.from(e.target.files || [])
                    )
                  }
                  className={fileClass}
                />

                <p className="mt-2 text-xs text-gray-500">
                  Each image must be 175 KB or smaller.
                </p>

                {galleryImages.length > 0 && (
                  <p className="mt-2 text-sm font-medium text-red-600">
                    {galleryImages.length} gallery image(s) selected.
                  </p>
                )}

              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                  <p className="text-sm font-medium text-red-600">
                    {error}
                  </p>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                  <p className="text-sm font-medium text-green-700">
                    {success}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col gap-4 border-t border-gray-200 pt-6 sm:flex-row">

                {/* Save Draft */}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSubmit("draft")}
                  className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Save as Draft"}
                </button>

                {/* Publish Event */}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSubmit("published")}
                  className="rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition duration-200 hover:bg-red-700 hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Publish Event"}
                </button>

              </div>

            </form>

            {/* Footer */}
            <div className="mt-9 border-t border-gray-200 pt-6 text-center">

              <p className="text-xs text-gray-500">
                © {new Date().getFullYear()} Bulldroid. All rights reserved.
              </p>

              

            </div>

          </div>
        </div>

      </div>

    </main>
  );
}