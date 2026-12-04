import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { sha256 } from "@/lib/auth/crypto";

const VerifySchema = z.object({
  token: z.string().min(16),
});

export async function POST(req: Request) {
  try {
    const { token } = VerifySchema.parse(await req.json());
    const tokenHash = sha256(token);
    const now = new Date();
    const { verificationTokens, users } = await collections();

    const record = await verificationTokens.findOne({
      tokenHash,
      purpose: "verify_email",
      usedAt: null,
      expiresAt: { $gt: now },
    });

    if (!record) {
      return fail("INVALID_TOKEN", "Verification link is invalid or expired", 400);
    }

    await verificationTokens.updateOne({ _id: record._id }, { $set: { usedAt: now } });
    await users.updateOne(
      { _id: record.userId },
      { $set: { emailVerifiedAt: now, status: "active", updatedAt: now } }
    );

    return ok({ verified: true });
  } catch (err) {
    return handleApiError(err);
  }
}
