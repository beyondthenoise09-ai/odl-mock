import { z } from "zod";
import { MongoServerError } from "mongodb";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/session";
import { entitlementGrantor } from "@/lib/entitlements/service";
import { evaluateQuizAccess } from "@/lib/access/policy";
import { scoreQuizAttempt } from "@/lib/quiz/scoring";

const SubmitAttemptSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(128),
  startedAt: z.string().datetime(),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedIndex: z.number().int().nullable(),
      })
    )
    .max(500),
});

export async function POST(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireAuth();
    const quizId = parseObjectId(context.params.id, "quizId");
    const body = SubmitAttemptSchema.parse(await req.json());

    const { quizzes, questions, attempts } = await collections();
    const quiz = await quizzes.findOne({ _id: quizId });
    if (!quiz || (quiz.status !== "published" && !["editor", "admin", "superadmin"].includes(auth.user.role))) {
      return fail("NOT_FOUND", "Quiz not found", 404);
    }

    const isPremium = await entitlementGrantor.hasActivePremium(auth.user._id);
    const access = evaluateQuizAccess(quiz.access, {
      authenticated: true,
      role: auth.user.role,
      isPremium,
    });
    if (!access.canStart) {
      return fail("FORBIDDEN", access.reason || "Premium subscription required", 403);
    }

    // Idempotency check before scoring
    const existing = await attempts.findOne({
      userId: auth.user._id,
      idempotencyKey: body.idempotencyKey,
    });
    if (existing) {
      return ok({
        attemptId: existing._id!.toHexString(),
        result: existing.result,
        deduplicated: true,
      });
    }

    const qDocs = await questions
      .find({ quizId: quiz._id, quizVersion: quiz.version })
      .sort({ order: 1 })
      .toArray();

    if (qDocs.length === 0) {
      return fail("EMPTY_QUIZ", "Quiz has no questions", 400);
    }

    const scoringQuestions = qDocs.map((q) => ({
      questionId: q._id!.toHexString(),
      order: q.order,
      textEn: q.textEn,
      textOd: q.textOd,
      options: q.options,
      correctIndex: q.correctIndex,
      marks: q.marks,
      explanationEn: q.explanationEn,
      explanationOd: q.explanationOd,
    }));

    const scored = scoreQuizAttempt(scoringQuestions, body.answers, {
      negativeMarking: quiz.negativeMarking,
    });

    const startedAt = new Date(body.startedAt);
    const submittedAt = new Date();
    const timeTakenSec = Math.max(0, Math.round((submittedAt.getTime() - startedAt.getTime()) / 1000));
    const graceSec = 30;
    const timeExceeded =
      quiz.durationSeconds !== null ? timeTakenSec > quiz.durationSeconds + graceSec : false;

    try {
      const insertRes = await attempts.insertOne({
        userId: auth.user._id,
        quizId: quiz._id!,
        quizVersion: quiz.version,
        idempotencyKey: body.idempotencyKey,
        startedAt,
        submittedAt,
        timeTakenSec,
        timeExceeded,
        questionSnapshot: scoringQuestions,
        answers: scored.normalizedAnswers,
        result: scored.result,
        outcomes: scored.outcomes,
      });

      return ok(
        {
          attemptId: insertRes.insertedId.toHexString(),
          result: scored.result,
          deduplicated: false,
        },
        201
      );
    } catch (err) {
      // Handle E11000 race condition gracefully
      if (err instanceof MongoServerError && err.code === 11000) {
        const raced = await attempts.findOne({
          userId: auth.user._id,
          idempotencyKey: body.idempotencyKey,
        });
        if (raced) {
          return ok({
            attemptId: raced._id!.toHexString(),
            result: raced.result,
            deduplicated: true,
          });
        }
      }
      throw err;
    }
  } catch (err) {
    return handleApiError(err);
  }
}
