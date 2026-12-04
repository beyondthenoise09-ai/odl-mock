import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireAuth();
    const attemptId = parseObjectId(context.params.id, "attemptId");
    const { attempts, quizzes } = await collections();

    const attempt = await attempts.findOne({ _id: attemptId });
    if (!attempt) {
      return fail("NOT_FOUND", "Attempt not found", 404);
    }

    const isOwner = attempt.userId.equals(auth.user._id);
    const isAdmin = ["admin", "superadmin"].includes(auth.user.role);
    if (!isOwner && !isAdmin) {
      return fail("FORBIDDEN", "Access denied", 403);
    }

    const quiz = await quizzes.findOne({ _id: attempt.quizId });
    const showExplanations = quiz ? quiz.showExplanations : true;

    const outcomeMap = new Map(attempt.outcomes.map((o) => [o.questionId, o]));

    return ok({
      attempt: {
        id: attempt._id!.toHexString(),
        quizId: attempt.quizId.toHexString(),
        quizTitleEn: quiz?.titleEn || "Mock Test",
        quizTitleOd: quiz?.titleOd || "ମକ୍ ଟେଷ୍ଟ",
        quizVersion: attempt.quizVersion,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
        timeTakenSec: attempt.timeTakenSec,
        timeExceeded: attempt.timeExceeded,
        result: attempt.result,
        showExplanations,
        review: attempt.questionSnapshot.map((q) => {
          const outcome = outcomeMap.get(q.questionId);
          return {
            questionId: q.questionId,
            order: q.order,
            textEn: q.textEn,
            textOd: q.textOd,
            options: q.options,
            correctIndex: q.correctIndex,
            selectedIndex: outcome?.selectedIndex ?? null,
            isCorrect: outcome?.isCorrect ?? false,
            isAttempted: outcome?.isAttempted ?? false,
            marksAwarded: outcome?.marksAwarded ?? 0,
            maxMarks: q.marks,
            explanationEn: showExplanations ? q.explanationEn : "",
            explanationOd: showExplanations ? q.explanationOd : "",
          };
        }),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
