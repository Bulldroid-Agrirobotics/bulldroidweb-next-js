
import { NextResponse } from "next/server";
import { verifyAdminSession } from "../../../lib/auth";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 175* 1024; // 175 KB

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request) {
  try {
    // 1. Verify admin session
    const isAdmin = await verifyAdminSession(request);

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 401 }
      );
    }

    // 2. Read uploaded file
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { success: false, message: "No image file provided" },
        { status: 400 }
      );
    }

    // 3. Validate file type
    const extension = ALLOWED_TYPES[file.type];

    if (!extension) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPEG, PNG and WebP images are allowed",
        },
        { status: 400 }
      );
    }

    // 4. Validate file size
   if (file.size === 0 || file.size > MAX_FILE_SIZE) {
  return NextResponse.json(
    {
      success: false,
      message: "Image must be between 1 byte and 175 KB",
    },
    { status: 400 }
  );
}

    // 5. Generate unique storage path
    const filename = `${randomUUID()}.${extension}`;
    const storagePath = `events/${filename}`;

    // 6. Read file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 7. Upload to Supabase Storage
    const { data, error } = await supabaseAdmin.storage
      .from("event-images")
      .upload(storagePath, buffer, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.error("Supabase Storage upload error:", error);
      return NextResponse.json(
        {
          success: false,
          message: "Unable to upload image to storage",
        },
        { status: 500 }
      );
    }

    // 8. Generate public URL
    const { data: publicUrlData } = supabaseAdmin.storage
      .from("event-images")
      .getPublicUrl(data.path);

    const imageUrl = publicUrlData.publicUrl;

    // 9. Return image details
    return NextResponse.json(
      {
        success: true,
        message: "Image uploaded successfully",
        image: {
          filename,
          path: data.path,
          url: imageUrl,
          size: file.size,
          type: file.type,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      { success: false, message: "Image upload failed" },
      { status: 500 }
    );
  }
}
