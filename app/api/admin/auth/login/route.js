
import { NextResponse } from "next/server";

import {
  verifyCredentials,
  createAdminSession,
  COOKIE_NAME,
} from "../../../../lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { userId, password } = await request.json();

    if (
      typeof userId !== "string" ||
      typeof password !== "string" ||
      !userId.trim() ||
      !password
    ) {
      return NextResponse.json(
        { success: false, message: "Enter your user ID and password" },
        { status: 400 }
      );
    }

    const valid = await verifyCredentials(userId, password);

    if (!valid) {
      return NextResponse.json(
        { success: false, message: "Invalid user ID or password" },
        { status: 401 }
      );
    }

    const token = await createAdminSession();

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 8 * 60 * 60,
    });

    return response;

  } catch (error) {
    console.error("Admin login:", error);

    return NextResponse.json(
      { success: false, message: "Login service unavailable" },
      { status: 500 }
    );
  }
}
