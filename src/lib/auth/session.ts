import { cookies } from "next/headers";
import type { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import type { UserDoc, UserRole } from "@/lib/db/types";
import { getEnv } from "@/lib/env";
import { HttpError } from "@/lib/api/response";
import { generateToken, sha256 } from "./crypto";

const ROLE_RANK: Record<UserRole, number> = {
  student: 1,
  editor: 2,
  admin: 3,
  superadmin: 4,
};

export function hasMinRole(role: UserRole, minRole: UserRole): boolean {
  return (ROLE_RANK[role] ?? 0) >= (ROLE_RANK[minRole] ?? 99);
}

export interface AuthContext {
  user: UserDoc & { _id: ObjectId };
  sessionId: ObjectId;
}

export async function createSession(userId: ObjectId, ip?: string, userAgent?: string) {
  const { sessions } = await collections();
  const { SESSION_COOKIE_NAME, SESSION_TTL_DAYS } = getEnv();
  const rawToken = generateToken(32);
  const tokenHash = sha256(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 86400 * 1000);

  await sessions.insertOne({
    userId,
    tokenHash,
    expiresAt,
    revokedAt: null,
    ip,
    userAgent,
    createdAt: now,
  });

  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return { expiresAt };
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const { SESSION_COOKIE_NAME } = getEnv();
  const cookieStore = cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = sha256(rawToken);
  const { sessions, users } = await collections();
  const now = new Date();

  const session = await sessions.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: now },
  });
  if (!session || !session._id) return null;

  const user = await users.findOne({ _id: session.userId });
  if (!user || !user._id || user.status === "disabled") return null;

  return {
    user: user as UserDoc & { _id: ObjectId },
    sessionId: session._id,
  };
}

export async function requireAuth(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) {
    throw new HttpError(401, "UNAUTHORIZED", "Authentication required");
  }
  return ctx;
}

export async function requireRole(minRole: UserRole): Promise<AuthContext> {
  const ctx = await requireAuth();
  if (!hasMinRole(ctx.user.role, minRole)) {
    throw new HttpError(403, "FORBIDDEN", "Insufficient permissions");
  }
  return ctx;
}

export async function revokeCurrentSession() {
  const { SESSION_COOKIE_NAME } = getEnv();
  const cookieStore = cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const { sessions } = await collections();
    await sessions.updateOne(
      { tokenHash: sha256(rawToken), revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function revokeAllUserSessions(userId: ObjectId) {
  const { sessions } = await collections();
  await sessions.updateMany(
    { userId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}
