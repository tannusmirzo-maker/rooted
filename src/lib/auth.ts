import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { AdminRole } from "./constants";

export const SESSION_COOKIE_NAME = "rooted_session";
const SESSION_TTL_DAYS = 7;

export interface SafeAdmin {
  id: number;
  adminCode: string;
  fullName: string;
  email: string | null;
  role: AdminRole;
  isActive: boolean;
}

/**
 * Hash a password with bcrypt (salt rounds = 10) before storing it.
 */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

/**
 * Compare a plain password with the stored bcrypt hash.
 */
export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * SHA-256 hash of a random session token. We store only this hash in SQLite so
 * even a database leak cannot be used to hijack active admin cookies.
 */
function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(adminId: number): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  await prisma.session.create({
    data: {
      tokenHash,
      adminId,
      expiresAt,
    },
  });

  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    // Set COOKIE_SECURE=true in production behind HTTPS.
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: 0,
  });
}

export async function deleteCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await prisma.session.deleteMany({
      where: { tokenHash: hashSessionToken(token) },
    });
  }
  await clearSessionCookie();
}

/**
 * Reads and verifies the current session cookie against SQLite.
 * Returns null if missing, expired, or if the admin account was deactivated.
 */
export async function getCurrentAdmin(): Promise<SafeAdmin | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: {
      admin: {
        select: {
          id: true,
          adminCode: true,
          fullName: true,
          email: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (!session) return null;

  if (session.expiresAt < new Date() || !session.admin.isActive) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }

  return {
    ...session.admin,
    role: session.admin.role as AdminRole,
  };
}

/**
 * Helper for API routes: returns either the authenticated admin or a 401 response.
 */
export async function requireApiAdmin(): Promise<
  { admin: SafeAdmin; error: null } | { admin: null; error: NextResponse }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      admin: null,
      error: NextResponse.json(
        { error: "Please log in to access this admin endpoint." },
        { status: 401 }
      ),
    };
  }
  return { admin, error: null };
}

/**
 * Helper for coordinator-only API routes (managing admin accounts).
 */
export async function requireApiCoordinator(): Promise<
  { admin: SafeAdmin; error: null } | { admin: null; error: NextResponse }
> {
  const result = await requireApiAdmin();
  if (result.error) return result;
  if (result.admin.role !== "coordinator") {
    return {
      admin: null,
      error: NextResponse.json(
        { error: "Only the coordinator can manage team admin accounts." },
        { status: 403 }
      ),
    };
  }
  return result;
}
