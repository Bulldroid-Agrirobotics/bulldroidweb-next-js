
import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";
import { verifyAdminSession } from "../../../lib/auth";
import { validateEvent } from "../../../lib/eventStore";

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

function toDatabaseEvent(event) {
  return {
    title: event.title,
    category: event.category,
    excerpt: event.excerpt,
    content: event.content,
    image: event.image,
    additional_images: event.additionalImages,
    event_date: event.eventDate,
    location: event.location,
    status: event.status,
    published_at: event.publishedAt,
    updated_at: event.updatedAt,
  };
}

// GET ALL EVENTS
export async function GET(request) {
  if (!(await verifyAdminSession(request))) {
    return NextResponse.json(
      { success: false, message: "Unauthorized access" },
      { status: 401 }
    );
  }

  try {
    const { data, error } = await supabaseAdmin
      .from("events")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const events = (data || []).map(formatEvent);

    return NextResponse.json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Admin GET events:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve events" },
      { status: 500 }
    );
  }
}

// CREATE EVENT
export async function POST(request) {
  if (!(await verifyAdminSession(request))) {
    return NextResponse.json(
      { success: false, message: "Unauthorized access" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const now = new Date().toISOString();

    const newEvent = {
      title: body.title,
      category: body.category,
      excerpt: body.excerpt,
      content: body.content,
      image: body.image,
      additionalImages: body.additionalImages || [],
      eventDate: body.eventDate || null,
      location: body.location || "",
      status: body.status || "draft",
      publishedAt: body.status === "published" ? now : null,
      createdAt: now,
      updatedAt: now,
    };

    const validationError = validateEvent(newEvent);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("events")
      .insert(toDatabaseEvent(newEvent))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(
      {
        success: true,
        message: "Event created successfully",
        event: formatEvent(data),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin POST event:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create event" },
      { status: 500 }
    );
  }
}
