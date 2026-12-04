import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";

const PatchQuestionSchema = z.object({
  textEn: z.string().trim().min(1).max(2000).optional(),
  textOd: z.string().trim().max(2000).optional(),
  options: z
    .array(
      z.object({
        labelEn: z.string().trim().min(1).max(500),
        labelOd: z.string().trim().max(500).optional().default(""),
      })
    )
    .min(2)
    .max(6)
    .optional(),
  correctIndex: z.number().int().min(0).max(5).optional(),
  marks: z.number().positive().optional(),
  explanationEn: z.string().trim().max(2000).optional(),
  explanationOd: z.string().trim().max(2000).optional(),
  order: z.number().int().min(1).optional(),
});

export async function PATCH(req: Request, context: { params: { id: string; qid: string } }) {
  try {
    await requireRole("editor");
    const quizId = parseObjectId(context.params.id, "quizId");
    const qid = parseObjectId(context.params.qid, "questionId");
    const body = PatchQuestionSchema.parse(await req.json());
    const { questions } = await collections();

    const existing = await questions.findOne({ _id: qid, quizId });
    if (!existing) return fail("NOT_FOUND", "Question not found", 404);

    const nextOptions = body.options ?? existing.options;
    const nextCorrect = body.correctIndex ?? existing.correctIndex;
    if (nextCorrect >= nextOptions.length) {
      return fail("INVALID_CORRECT_INDEX", "correctIndex out of options range", 400);
    }

    await questions.updateOne({ _id: qid }, { $set: body });
    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, context: { params: { id: string; qid: string } }) {
  try {
    await requireRole("editor");
    const quizId = parseObjectId(context.params.id, "quizId");
    const qid = parseObjectId(context.params.qid, "questionId");
    const { questions } = await collections();
    await questions.deleteOne({ _id: qid, quizId });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
