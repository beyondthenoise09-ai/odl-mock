import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole, revokeAllUserSessions } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: { id: string } }) {
  try {
    await requireRole("admin");
    const userId = parseObjectId(context.params.id, "studentId");
    const { users, entitlements, attempts } = await collections();

    const user = await users.findOne({ _id: userId });
    if (!user) return fail("NOT_FOUND", "Student not found", 404);

    const [ents, recentAttempts] = await Promise.all([
      entitlements.find({ userId }).sort({ createdAt: -1 }).limit(20).toArray(),
      attempts.find({ userId }).sort({ submittedAt: -1 }).limit(20).toArray(),
    ]);

    return ok({
      student: {
        id: user._id!.toHexString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerified: Boolean(user.emailVerifiedAt),
        createdAt: user.createdAt,
      },
      entitlements: ents.map((e) => ({
        id: e._id!.toHexString(),
        status: e.status,
        startsAt: e.startsAt,
        expiresAt: e.expiresAt,
        reason: e.reason,
        paymentOrderId: e.paymentOrderId || null,
        createdAt: e.createdAt,
      })),
      attempts: recentAttempts.map((a) => ({
        id: a._id!.toHexString(),
        quizId: a.quizId.toHexString(),
        result: a.result,
        submittedAt: a.submittedAt,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const PatchStudentSchema = z.object({
  status: z.enum(["active", "disabled"]),
});

export async function PATCH(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("admin");
    const userId = parseObjectId(context.params.id, "studentId");
    const body = PatchStudentSchema.parse(await req.json());
    const { users } = await collections();

    await users.updateOne(
      { _id: userId },
      { $set: { status: body.status, updatedAt: new Date() } }
    );
    if (body.status === "disabled") {
      await revokeAllUserSessions(userId);
    }

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: `student.${body.status}`,
      targetType: "user",
      targetId: userId.toHexString(),
      meta: {},
      ip: getClientIp(req),
    });

    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}
