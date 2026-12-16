
import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";
import { verifyAdminSession } from "../../../../lib/auth";
import { validateEvent } from "../../../../lib/eventStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function formatEvent(event) {
  return {
    id: event.id,
    title: event.title,
    category: event.category,
    excerpt: event.excerpt,
    content: event.content,
    image: event.image,
    additionalImages: event.additional_images || [],
    eventDate: event.event_date,
    location: event.location || "",
    status: event.status,
    publishedAt: event.published_at,
    createdAt: event.created_at,
    updatedAt: event.updated_at,
  };
}

function toDatabaseUpdates(event) {
  return {
    title: event.title,
    category: event.category,
    excerpt: event.excerpt,
    content: event.content,
    image: event.image,
    additional_images: event.additionalImages || [],
    event_date: event.eventDate || null,
    location: event.location || "",
    status: event.status,
    published_at: event.publishedAt || null,
    updated_at: event.updatedAt,
  };
}

// GET SINGLE EVENT
export async function GET(request, { params }) {
  if (!(await verifyAdminSession(request))) {
    return NextResponse.json(
      { success: false, message: "Unauthorized access" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;

    const { data, error } = await supabaseAdmin
      .from("events")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { success: false, message: "Event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      event: formatEvent(data),
    });
  } catch (error) {
    console.error("Get event:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve event" },
      { status: 500 }
    );
  }
}

// UPDATE EVENT
export async function PATCH(request, { params }) {
  if (!(await verifyAdminSession(request))) {
    return NextResponse.json(
      { success: false, message: "Unauthorized access" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();
    console.log("EDIT REQUEST BODY:", body);

    const { data: previousData, error: fetchError } =
      await supabaseAdmin
        .from("events")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (fetchError) throw fetchError;

    if (!previousData) {
      return NextResponse.json(
        { success: false, message: "Event not found" },
        { status: 404 }
      );
    }

    const previousEvent = formatEvent(previousData);

    const allowedFields = [
      "title",
      "category",
      "excerpt",
      "content",
      "image",
      "additionalImages",
      "eventDate",
      "location",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.hasOwn(body, field)) {
        updates[field] = body[field];
      }
    }

    const now = new Date().toISOString();

    const updatedEvent = {
      ...previousEvent,
      ...updates,
      eventDate: updates.eventDate === ""
        ? null
        : updates.eventDate ?? previousEvent.eventDate,
      updatedAt: now,
    };
console.log("UPDATED EVENT BEFORE DATABASE:", updatedEvent);
console.log("DATABASE UPDATE PAYLOAD:", toDatabaseUpdates(updatedEvent));

    const validationError = validateEvent(updatedEvent);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 }
      );
    }

    // Set publication date when publishing for the first time.
    if (
      updatedEvent.status === "published" &&
      previousEvent.status !== "published"
    ) {
      updatedEvent.publishedAt = now;
    }

    // Clear publication date when unpublishing.
    if (updatedEvent.status === "draft") {
      updatedEvent.publishedAt = null;
    }

    const { data, error } = await supabaseAdmin
      .from("events")
      .update(toDatabaseUpdates(updatedEvent))
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    console.log("SUPABASE UPDATED RECORD:", data);

    return NextResponse.json({
      success: true,
      message: "Event updated successfully",
      event: formatEvent(data),
    });
  } catch (error) {
    console.error("Update event:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update event" },
      { status: 500 }
    );
  }
}

// DELETE EVENT
export async function DELETE(request, { params }) {
  if (!(await verifyAdminSession(request))) {
    return NextResponse.json(
      { success: false, message: "Unauthorized access" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;

    const { data, error } = await supabaseAdmin
      .from("events")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { success: false, message: "Event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Delete event:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete event" },
      { status: 500 }
    );
  }
}
