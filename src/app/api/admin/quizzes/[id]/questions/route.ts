import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

const QuestionSchema = z.object({
  textEn: z.string().trim().min(1).max(2000),
  textOd: z.string().trim().max(2000).optional().default(""),
  options: z
    .array(
      z.object({
        labelEn: z.string().trim().min(1).max(500),
        labelOd: z.string().trim().max(500).optional().default(""),
      })
    )
    .min(2)
    .max(6),
  correctIndex: z.number().int().min(0).max(5),
  marks: z.number().positive().default(1),
  explanationEn: z.string().trim().max(2000).optional().default(""),
  explanationOd: z.string().trim().max(2000).optional().default(""),
  order: z.number().int().min(1).optional(),
});

export async function POST(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const quizId = parseObjectId(context.params.id, "quizId");
    const body = QuestionSchema.parse(await req.json());

    if (body.correctIndex >= body.options.length) {
      return fail("INVALID_CORRECT_INDEX", "correctIndex must be within options range", 400);
    }

    const { quizzes, questions } = await collections();
    const quiz = await quizzes.findOne({ _id: quizId });
    if (!quiz) return fail("NOT_FOUND", "Quiz not found", 404);

    const last = await questions
      .find({ quizId, quizVersion: quiz.version })
      .sort({ order: -1 })
      .limit(1)
      .toArray();
    const order = body.order ?? (last[0] ? last[0].order + 1 : 1);

    const res = await questions.insertOne({
      quizId,
      quizVersion: quiz.version,
      order,
      textEn: body.textEn,
      textOd: body.textOd || body.textEn,
      options: body.options.map((o) => ({
        labelEn: o.labelEn,
        labelOd: o.labelOd || o.labelEn,
      })),
      correctIndex: body.correctIndex,
      marks: body.marks,
      explanationEn: body.explanationEn,
      explanationOd: body.explanationOd || body.explanationEn,
      createdAt: new Date(),
    });

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "question.create",
      targetType: "quiz",
      targetId: quizId.toHexString(),
      meta: { questionId: res.insertedId.toHexString(), order },
      ip: getClientIp(req),
    });

    return ok({ id: res.insertedId.toHexString(), order }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
