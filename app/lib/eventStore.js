
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const DATA_FILE = path.join(
  process.cwd(),
  "app",
  "data",
  "news.json"
);

export async function readEvents() {
  const data = await fs.readFile(DATA_FILE, "utf8");
  const events = JSON.parse(data);

  if (!Array.isArray(events)) {
    throw new Error("Invalid event database format");
  }

  return events;
}

export async function writeEvents(events) {
  const tempFile = `${DATA_FILE}.tmp`;

  await fs.writeFile(
    tempFile,
    JSON.stringify(events, null, 2),
    "utf8"
  );

  await fs.rename(tempFile, DATA_FILE);
}

export function generateEventId(events) {
  return events.reduce(
    (max, event) => Math.max(max, Number(event.id) || 0),
    0
  ) + 1;
}

export function isAdminRequest(request) {
  const secret = process.env.ADMIN_API_KEY;

  if (!secret) return false;

  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) return false;

  const supplied = Buffer.from(authorization.slice(7));
  const expected = Buffer.from(secret);

  return (
    supplied.length === expected.length &&
    crypto.timingSafeEqual(supplied, expected)
  );
}

export function validateEvent(event) {
  const requiredFields = [
    "title",
    "category",
    "excerpt",
    "content",
    "image",
  ];

  for (const field of requiredFields) {
    if (
      typeof event[field] !== "string" ||
      !event[field].trim()
    ) {
      return `${field} is required`;
    }
  }

  if (event.title.length > 200) {
    return "Title cannot exceed 200 characters";
  }

  if (!["draft", "published"].includes(event.status)) {
    return "Status must be draft or published";
  }

  if (
    !Array.isArray(event.additionalImages) ||
    !event.additionalImages.every(
      (image) => typeof image === "string" && image.trim()
    )
  ) {
    return "Additional images must be an array of valid strings";
  }

  if (
    event.eventDate &&
    !/^\d{4}-\d{2}-\d{2}$/.test(event.eventDate)
  ) {
    return "Event date must use YYYY-MM-DD format";
  }

  return null;
}
