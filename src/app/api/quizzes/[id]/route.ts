import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId } from "@/lib/api/response";
import { getAuthContext } from "@/lib/auth/session";
import { entitlementGrantor } from "@/lib/entitlements/service";
import { evaluateQuizAccess } from "@/lib/access/policy";

export const dynamic = "force-dynamic";

export async function GET(req: Request, context: { params: { id: string } }) {
  try {
    const id = parseObjectId(context.params.id, "quizId");
    const { searchParams } = new URL(req.url);
    const includeQuestions = searchParams.get("includeQuestions") === "true";

    const { quizzes, questions } = await collections();
    const quiz = await quizzes.findOne({ _id: id });
    if (!quiz) {
      return fail("NOT_FOUND", "Quiz not found", 404);
    }

    const auth = await getAuthContext();
    const isStaff = auth ? ["editor", "admin", "superadmin"].includes(auth.user.role) : false;
    if (quiz.status !== "published" && !isStaff) {
      return fail("NOT_FOUND", "Quiz not found", 404);
    }

    const isPremium = auth ? await entitlementGrantor.hasActivePremium(auth.user._id) : false;
    const access = evaluateQuizAccess(quiz.access, {
      authenticated: Boolean(auth),
      role: auth?.user.role || "guest",
      isPremium,
    });

    const questionCount = await questions.countDocuments({
      quizId: quiz._id,
      quizVersion: quiz.version,
    });

    let sanitizedQuestions: Array<{
      id: string;
      order: number;
      textEn: string;
      textOd: string;
      options: Array<{ labelEn: string; labelOd: string }>;
      marks: number;
    }> = [];

    if (includeQuestions) {
      if (!access.canStart) {
        return fail("FORBIDDEN", access.reason || "Access denied", 403);
      }
      const qDocs = await questions
        .find({ quizId: quiz._id, quizVersion: quiz.version })
        .sort({ order: 1 })
        .toArray();

      // Strictly strip correctIndex and explanations
      sanitizedQuestions = qDocs.map((q) => ({
        id: q._id!.toHexString(),
        order: q.order,
        textEn: q.textEn,
        textOd: q.textOd,
        options: q.options,
        marks: q.marks,
      }));
    }

    return ok({
      quiz: {
        id: quiz._id!.toHexString(),
        titleEn: quiz.titleEn,
        titleOd: quiz.titleOd,
        descriptionEn: quiz.descriptionEn,
        descriptionOd: quiz.descriptionOd,
        instructionsEn: quiz.instructionsEn,
        instructionsOd: quiz.instructionsOd,
        language: quiz.language,
        access: quiz.access,
        durationSeconds: quiz.durationSeconds,
        totalMarks: quiz.totalMarks,
        negativeMarking: quiz.negativeMarking,
        showExplanations: quiz.showExplanations,
        version: quiz.version,
        questionCount,
        canStart: access.canStart,
        accessReason: access.reason || null,
      },
      questions: sanitizedQuestions,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
