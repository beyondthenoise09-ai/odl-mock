import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, getClientIp } from "@/lib/api/response";
import { hashPassword, generateToken, sha256 } from "@/lib/auth/crypto";
import { createSession } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { sendEmail, sendOwnerAlert } from "@/lib/email/mailer";
import {
  welcomeVerifyEmailTemplate,
  ownerNewStudentEmailTemplate,
} from "@/lib/email/templates";
import { getEnv } from "@/lib/env";

const RegisterSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    await checkRateLimit(`register:${ip}`, 10);

    const body = RegisterSchema.parse(await req.json());
    const email = body.email.toLowerCase();
    const { users, verificationTokens } = await collections();

    const existing = await users.findOne({ email });
    if (existing) {
      return fail("EMAIL_EXISTS", "An account with this email already exists", 409);
    }

    const now = new Date();
    const passwordHash = await hashPassword(body.password);

    // Public registration always creates a student; never trust client role
    const insertRes = await users.insertOne({
      email,
      name: body.name,
      passwordHash,
      role: "student",
      status: "active",
      emailVerifiedAt: null,
      selectedClassId: null,
      createdAt: now,
      updatedAt: now,
    });

    const rawVerifyToken = generateToken(32);
    await verificationTokens.insertOne({
      userId: insertRes.insertedId,
      tokenHash: sha256(rawVerifyToken),
      purpose: "verify_email",
      expiresAt: new Date(now.getTime() + 24 * 3600 * 1000),
      usedAt: null,
      createdAt: now,
    });

    const { APP_URL } = getEnv();
    const verifyUrl = `${APP_URL}/verify-email?token=${rawVerifyToken}`;
    const timestamp = now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

    // Send Welcome + Verification Link to student and alert to owner
    await Promise.all([
      sendEmail({
        to: email,
        subject: "Welcome to ODL MOCK — Verify Your Email",
        html: welcomeVerifyEmailTemplate({
          name: body.name,
          email,
          verifyUrl,
          appUrl: APP_URL,
        }),
      }),
      sendOwnerAlert(
        `New Student Sign Up: ${body.name}`,
        ownerNewStudentEmailTemplate({
          name: body.name,
          email,
          ip,
          timestamp,
        })
      ),
    ]);

    await createSession(insertRes.insertedId, ip, req.headers.get("user-agent") || undefined);

    return ok(
      {
        user: {
          id: insertRes.insertedId.toHexString(),
          name: body.name,
          email,
          role: "student",
          emailVerified: false,
        },
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
