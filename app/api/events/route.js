
import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../lib/supabaseAdmin";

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

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from("events")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error) throw error;

    const events = (data || []).map(formatEvent);

    return NextResponse.json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Public events API:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve events",
      },
      { status: 500 }
    );
  }
}
