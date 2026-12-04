import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/session";
import { getActiveEntitlement } from "@/lib/entitlements/service";

export async function GET() {
  try {
    const ctx = await requireAuth();
    const { attempts, quizzes } = await collections();

    const userAttempts = await attempts
      .find({ userId: ctx.user._id })
      .sort({ submittedAt: -1 })
      .limit(30)
      .toArray();

    const totalAttempts = await attempts.countDocuments({ userId: ctx.user._id });
    const quizIds = Array.from(new Set(userAttempts.map((a) => a.quizId.toHexString())));
    const quizDocs = quizIds.length
      ? await quizzes.find({ _id: { $in: userAttempts.map((a) => a.quizId) } }).toArray()
      : [];
    const quizMap = new Map(quizDocs.map((q) => [q._id!.toHexString(), q]));

    let bestPercentage = 0;
    let sumPercentage = 0;
    for (const a of userAttempts) {
      if (a.result.percentage > bestPercentage) bestPercentage = a.result.percentage;
      sumPercentage += a.result.percentage;
    }
    const averagePercentage = userAttempts.length
      ? Number((sumPercentage / userAttempts.length).toFixed(2))
      : 0;

    const entitlement = await getActiveEntitlement(ctx.user._id);

    return ok({
      totalAttempts,
      bestPercentage,
      averagePercentage,
      isPremium: Boolean(entitlement),
      entitlementExpiresAt: entitlement?.expiresAt ?? null,
      recentAttempts: userAttempts.slice(0, 10).map((a) => {
        const q = quizMap.get(a.quizId.toHexString());
        return {
          id: a._id!.toHexString(),
          quizId: a.quizId.toHexString(),
          quizTitleEn: q?.titleEn || "Mock Test",
          quizTitleOd: q?.titleOd || "ମକ୍ ଟେଷ୍ଟ",
          obtainedMarks: a.result.obtainedMarks,
          totalMarks: a.result.totalMarks,
          percentage: a.result.percentage,
          submittedAt: a.submittedAt,
          timeTakenSec: a.timeTakenSec,
        };
      }),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
