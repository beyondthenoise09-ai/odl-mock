import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: { id: string } }) {
  try {
    await requireRole("editor");
    const id = parseObjectId(context.params.id, "quizId");
    const { quizzes, questions } = await collections();
    const quiz = await quizzes.findOne({ _id: id });
    if (!quiz) return fail("NOT_FOUND", "Quiz not found", 404);

    const qDocs = await questions
      .find({ quizId: quiz._id, quizVersion: quiz.version })
      .sort({ order: 1 })
      .toArray();

    return ok({
      quiz: {
        ...quiz,
        id: quiz._id!.toHexString(),
        categoryId: quiz.categoryId?.toHexString() || null,
        classId: quiz.classId?.toHexString() || null,
        subjectId: quiz.subjectId?.toHexString() || null,
        chapterId: quiz.chapterId?.toHexString() || null,
      },
      questions: qDocs.map((q) => ({
        ...q,
        id: q._id!.toHexString(),
        quizId: q.quizId.toHexString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const PatchQuizSchema = z.object({
  titleEn: z.string().trim().min(1).max(160).optional(),
  titleOd: z.string().trim().max(160).optional(),
  descriptionEn: z.string().trim().max(500).optional(),
  descriptionOd: z.string().trim().max(500).optional(),
  instructionsEn: z.string().trim().max(1000).optional(),
  instructionsOd: z.string().trim().max(1000).optional(),
  language: z.enum(["en", "od", "both"]).optional(),
  access: z.enum(["public", "premium"]).optional(),
  durationSeconds: z.number().int().positive().nullable().optional(),
  totalMarks: z.number().positive().optional(),
  negativeMarking: z
    .object({
      enabled: z.boolean(),
      perWrong: z.number().min(0),
    })
    .optional(),
  showExplanations: z.boolean().optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  bumpVersion: z.boolean().optional(),
});

export async function PATCH(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "quizId");
    const body = PatchQuizSchema.parse(await req.json());
    const { quizzes, questions } = await collections();

    const quiz = await quizzes.findOne({ _id: id });
    if (!quiz) return fail("NOT_FOUND", "Quiz not found", 404);

    const { bumpVersion, ...fields } = body;
    let nextVersion = quiz.version;

    // Editing a published quiz (or explicit bumpVersion) creates a new immutable version
    if (bumpVersion || (quiz.status === "published" && body.status !== "archived")) {
      nextVersion = quiz.version + 1;
      const currentQuestions = await questions
        .find({ quizId: quiz._id, quizVersion: quiz.version })
        .sort({ order: 1 })
        .toArray();
      if (currentQuestions.length > 0) {
        const now = new Date();
        await questions.insertMany(
          currentQuestions.map((q) => ({
            quizId: q.quizId,
            quizVersion: nextVersion,
            order: q.order,
            textEn: q.textEn,
            textOd: q.textOd,
            options: q.options,
            correctIndex: q.correctIndex,
            marks: q.marks,
            explanationEn: q.explanationEn,
            explanationOd: q.explanationOd,
            createdAt: now,
          }))
        );
      }
    }

    await quizzes.updateOne(
      { _id: id },
      { $set: { ...fields, version: nextVersion, updatedAt: new Date() } }
    );

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "quiz.update",
      targetType: "quiz",
      targetId: id.toHexString(),
      meta: { version: nextVersion, status: fields.status },
      ip: getClientIp(req),
    });

    return ok({ updated: true, version: nextVersion });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "quizId");
    const { quizzes } = await collections();
    await quizzes.updateOne(
      { _id: id },
      { $set: { status: "archived", updatedAt: new Date() } }
    );
    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "quiz.archive",
      targetType: "quiz",
      targetId: id.toHexString(),
      meta: {},
      ip: getClientIp(req),
    });
    return ok({ archived: true });
  } catch (err) {
    return handleApiError(err);
  }
}
