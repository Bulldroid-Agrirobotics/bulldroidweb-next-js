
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

    if (!form.title.trim() || !form.category.trim() ||
        !form.excerpt.trim() || !form.content.trim()) {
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

      // Create event in Supabase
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
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#101713] p-6 text-white md:p-10">
      <div className="mx-auto max-w-4xl">

        <button
          onClick={() => router.push("/admin/dashboard")}
          className="mb-6 text-sm text-green-400 hover:text-green-300"
        >
          ← Back to Dashboard
        </button>

        <h1 className="mb-2 text-3xl font-bold">
          Create New Event
        </h1>

        <p className="mb-8 text-gray-400">
          Add an event to the Bulldroid website.
        </p>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="space-y-6 rounded-xl border border-white/10 bg-[#19231c] p-6"
        >

          {/* Event Title */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Event Title *
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter event title"
              className="w-full rounded-lg border border-white/10 bg-[#101713] p-3 outline-none focus:border-green-500"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Category *
            </label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Workshop, Exhibition, Award"
              className="w-full rounded-lg border border-white/10 bg-[#101713] p-3 outline-none focus:border-green-500"
              required
            />
          </div>

          {/* Excerpt */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Short Description *
            </label>
            <textarea
              name="excerpt"
              value={form.excerpt}
              onChange={handleChange}
              rows={3}
              placeholder="A short summary for the event card"
              className="w-full rounded-lg border border-white/10 bg-[#101713] p-3 outline-none focus:border-green-500"
              required
            />
          </div>

          {/* Full Content */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Full Description *
            </label>
            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              rows={7}
              placeholder="Write the complete event details"
              className="w-full rounded-lg border border-white/10 bg-[#101713] p-3 outline-none focus:border-green-500"
              required
            />
          </div>

          {/* Date and Location */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Event Date
              </label>
              <input
                type="date"
                name="eventDate"
                value={form.eventDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-white/10 bg-[#101713] p-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Location
              </label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Event location"
                className="w-full rounded-lg border border-white/10 bg-[#101713] p-3 outline-none focus:border-green-500"
              />
            </div>
          </div>

          {/* Cover Image */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Cover Image *
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                setCoverImage(e.target.files?.[0] || null)
              }
              className="block w-full text-sm text-gray-400 file:mr-4 file:rounded-lg file:border-0 file:bg-green-500 file:px-4 file:py-2 file:font-semibold file:text-black"
            />
            <p className="mt-2 text-xs text-gray-500">
              JPEG, PNG or WebP. Maximum size: 175 KB.
            </p>
            {coverImage && (
              <p className="mt-2 text-sm text-green-400">
                Selected: {coverImage.name}
              </p>
            )}
          </div>

          {/* Gallery Images */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Additional Gallery Images
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) =>
                setGalleryImages(Array.from(e.target.files || []))
              }
              className="block w-full text-sm text-gray-400 file:mr-4 file:rounded-lg file:border-0 file:bg-green-500 file:px-4 file:py-2 file:font-semibold file:text-black"
            />
            <p className="mt-2 text-xs text-gray-500">
              Each image must be 175 KB or smaller.
            </p>
            {galleryImages.length > 0 && (
              <p className="mt-2 text-sm text-green-400">
                {galleryImages.length} gallery image(s) selected.
              </p>
            )}
          </div>

          {/* Feedback */}
          {error && (
            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
              {success}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-4 border-t border-white/10 pt-6">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleSubmit("draft")}
              className="rounded-lg border border-white/20 px-6 py-3 font-semibold hover:bg-white/10 disabled:opacity-50"
            >
              {loading ? "Processing..." : "Save as Draft"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleSubmit("published")}
              className="rounded-lg bg-green-500 px-6 py-3 font-semibold text-black hover:bg-green-400 disabled:opacity-50"
            >
              {loading ? "Processing..." : "Publish Event"}
            </button>
          </div>

        </form>
      </div>
    </main>
  );
}
