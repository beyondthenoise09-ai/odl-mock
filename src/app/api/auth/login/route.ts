import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, getClientIp } from "@/lib/api/response";
import { verifyPassword } from "@/lib/auth/crypto";
import { createSession } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { sendEmail } from "@/lib/email/mailer";
import { loginAlertEmailTemplate } from "@/lib/email/templates";
import { getEnv } from "@/lib/env";

const LoginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    await checkRateLimit(`login:${ip}`, 15);

    const body = LoginSchema.parse(await req.json());
    const email = body.email.toLowerCase();
    const { users } = await collections();

    const user = await users.findOne({ email });
    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      return fail("INVALID_CREDENTIALS", "Invalid email or password", 401);
    }

    if (user.status === "disabled") {
      return fail("ACCOUNT_DISABLED", "This account has been disabled", 403);
    }

    await createSession(user._id!, ip, req.headers.get("user-agent") || undefined);

    const { APP_URL } = getEnv();
    const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    sendEmail({
      to: user.email,
      subject: "New Login to ODL MOCK",
      html: loginAlertEmailTemplate({
        name: user.name,
        email: user.email,
        ip,
        timestamp,
        appUrl: APP_URL,
      }),
    }).catch(() => {});

    return ok({
      user: {
        id: user._id!.toHexString(),
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: Boolean(user.emailVerifiedAt),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
