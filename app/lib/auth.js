
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "bulldroid_admin_session";

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("Admin session secret is missing or too short");
  }

  return new TextEncoder().encode(secret);
}

export async function verifyCredentials(userId, password) {
  const adminId = process.env.ADMIN_USER_ID;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminId || !passwordHash) {
    throw new Error("Admin credentials are not configured");
  }

  if (userId !== adminId || typeof password !== "string") {
    return false;
  }

  return bcrypt.compare(password, passwordHash);
}

export async function createAdminSession() {
  return new SignJWT({
    role: "admin",
    userId: process.env.ADMIN_USER_ID,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

export async function verifyAdminSession(request) {
  try {
    const token = request.cookies.get(COOKIE_NAME)?.value;

    if (!token) return false;

    const { payload } = await jwtVerify(token, getSecret());

    return (
      payload.role === "admin" &&
      payload.userId === process.env.ADMIN_USER_ID
    );
  } catch {
    return false;
  }
}

export { COOKIE_NAME };
