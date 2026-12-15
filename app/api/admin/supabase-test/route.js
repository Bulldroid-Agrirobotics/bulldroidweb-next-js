
import { NextResponse } from "next/server";
import { verifyAdminSession } from "../../../lib/auth";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const isAdmin = await verifyAdminSession(request);

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("events")
      .select("id")
      .limit(1);

    if (error) {
      console.error("Supabase test error:", error);

      return NextResponse.json(
        { success: false, message: "Supabase database query failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Supabase connected successfully",
      database: "Connected",
    });
  } catch (error) {
    console.error("Supabase connection error:", error);

    return NextResponse.json(
      { success: false, message: "Supabase connection failed" },
      { status: 500 }
    );
  }
}
