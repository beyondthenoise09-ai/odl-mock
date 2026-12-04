import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, getClientIp } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/session";
import { generateToken, sha256 } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { sendEmail } from "@/lib/email/mailer";
import { welcomeVerifyEmailTemplate } from "@/lib/email/templates";
import { getEnv } from "@/lib/env";

export async function POST(req: Request) {
  try {
    const auth = await requireAuth();
    const ip = getClientIp(req);
    await checkRateLimit(`resend_verify:${auth.user._id.toHexString()}:${ip}`, 3);

    if (auth.user.emailVerifiedAt) {
      return fail("ALREADY_VERIFIED", "Your email is already verified", 400);
    }

    const now = new Date();
    const rawToken = generateToken(32);
    const { verificationTokens } = await collections();
    await verificationTokens.insertOne({
      userId: auth.user._id,
      tokenHash: sha256(rawToken),
      purpose: "verify_email",
      expiresAt: new Date(now.getTime() + 24 * 3600 * 1000),
      usedAt: null,
      createdAt: now,
    });

    const { APP_URL } = getEnv();
    await sendEmail({
      to: auth.user.email,
      subject: "Verify Your ODL MOCK Email",
      html: welcomeVerifyEmailTemplate({
        name: auth.user.name,
        email: auth.user.email,
        verifyUrl: `${APP_URL}/verify-email?token=${rawToken}`,
        appUrl: APP_URL,
      }),
    });

    return ok({ sent: true });
  } catch (err) {
    return handleApiError(err);
  }
}
