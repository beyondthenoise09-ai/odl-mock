import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError, getClientIp } from "@/lib/api/response";
import { generateToken, sha256 } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { sendEmail } from "@/lib/email/mailer";
import { resetPasswordEmailTemplate } from "@/lib/email/templates";
import { getEnv } from "@/lib/env";

const ForgotSchema = z.object({
  email: z.string().trim().email().max(160),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    await checkRateLimit(`forgot:${ip}`, 8);

    const body = ForgotSchema.parse(await req.json());
    const email = body.email.toLowerCase();
    const { users, verificationTokens } = await collections();

    const user = await users.findOne({ email });
    if (user && user._id && user.status !== "disabled") {
      const rawToken = generateToken(32);
      const now = new Date();
      await verificationTokens.insertOne({
        userId: user._id,
        tokenHash: sha256(rawToken),
        purpose: "reset_password",
        expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
        usedAt: null,
        createdAt: now,
      });

      const { APP_URL } = getEnv();
      const resetUrl = `${APP_URL}/reset-password?token=${rawToken}`;
      await sendEmail({
        to: email,
        subject: "Reset Your ODL MOCK Password",
        html: resetPasswordEmailTemplate({ resetUrl }),
      });
    }

    return ok({
      message: "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
