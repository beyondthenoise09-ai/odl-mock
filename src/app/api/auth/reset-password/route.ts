import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { hashPassword, sha256 } from "@/lib/auth/crypto";
import { revokeAllUserSessions } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email/mailer";
import { passwordChangedEmailTemplate } from "@/lib/email/templates";

const ResetSchema = z.object({
  token: z.string().min(16),
  newPassword: z.string().min(8).max(128),
});

export async function POST(req: Request) {
  try {
    const body = ResetSchema.parse(await req.json());
    const tokenHash = sha256(body.token);
    const now = new Date();
    const { verificationTokens, users } = await collections();

    const record = await verificationTokens.findOne({
      tokenHash,
      purpose: "reset_password",
      usedAt: null,
      expiresAt: { $gt: now },
    });

    if (!record) {
      return fail("INVALID_TOKEN", "Password reset link is invalid or expired", 400);
    }

    const passwordHash = await hashPassword(body.newPassword);
    await verificationTokens.updateOne({ _id: record._id }, { $set: { usedAt: now } });
    const user = await users.findOneAndUpdate(
      { _id: record.userId },
      { $set: { passwordHash, updatedAt: now } }
    );

    await revokeAllUserSessions(record.userId);

    if (user?.email) {
      const timestamp = now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
      sendEmail({
        to: user.email,
        subject: "ODL MOCK Password Updated",
        html: passwordChangedEmailTemplate({ email: user.email, timestamp }),
      }).catch(() => {});
    }

    return ok({ reset: true });
  } catch (err) {
    return handleApiError(err);
  }
}
