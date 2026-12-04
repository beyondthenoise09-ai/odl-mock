import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

const CreateQuizSchema = z.object({
  categoryId: z.string().nullable().optional(),
  classId: z.string().nullable().optional(),
  subjectId: z.string().nullable().optional(),
  chapterId: z.string().nullable().optional(),
  titleEn: z.string().trim().min(1).max(160),
  titleOd: z.string().trim().max(160).optional().default(""),
  descriptionEn: z.string().trim().max(500).optional().default(""),
  descriptionOd: z.string().trim().max(500).optional().default(""),
  instructionsEn: z.string().trim().max(1000).optional().default("Read each question carefully."),
  instructionsOd: z.string().trim().max(1000).optional().default("ପ୍ରତ୍ୟେକ ପ୍ରଶ୍ନକୁ ଭଲଭାବେ ପଢ଼ନ୍ତୁ।"),
  language: z.enum(["en", "od", "both"]).default("both"),
  access: z.enum(["public", "premium"]).default("public"),
  durationSeconds: z.number().int().positive().nullable().default(1800),
  totalMarks: z.number().positive().default(10),
  negativeMarking: z
    .object({
      enabled: z.boolean().default(false),
      perWrong: z.number().min(0).default(0.25),
    })
    .default({ enabled: false, perWrong: 0.25 }),
  showExplanations: z.boolean().default(true),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export async function GET() {
  try {
    await requireRole("editor");
    const { quizzes } = await collections();
    const docs = await quizzes.find({}).sort({ _id: -1 }).limit(50).toArray();
    return ok({
      quizzes: docs.map((q) => ({
        ...q,
        id: q._id!.toHexString(),
        categoryId: q.categoryId?.toHexString() || null,
        classId: q.classId?.toHexString() || null,
        subjectId: q.subjectId?.toHexString() || null,
        chapterId: q.chapterId?.toHexString() || null,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireRole("editor");
    const body = CreateQuizSchema.parse(await req.json());
    const { quizzes } = await collections();
    const now = new Date();

    const res = await quizzes.insertOne({
      categoryId: body.categoryId ? parseObjectId(body.categoryId, "categoryId") : null,
      classId: body.classId ? parseObjectId(body.classId, "classId") : null,
      subjectId: body.subjectId ? parseObjectId(body.subjectId, "subjectId") : null,
      chapterId: body.chapterId ? parseObjectId(body.chapterId, "chapterId") : null,
      titleEn: body.titleEn,
      titleOd: body.titleOd || body.titleEn,
      descriptionEn: body.descriptionEn,
      descriptionOd: body.descriptionOd || body.descriptionEn,
      instructionsEn: body.instructionsEn,
      instructionsOd: body.instructionsOd,
      language: body.language,
      access: body.access,
      durationSeconds: body.durationSeconds,
      totalMarks: body.totalMarks,
      negativeMarking: body.negativeMarking,
      showExplanations: body.showExplanations,
      status: body.status,
      version: 1,
      createdAt: now,
      updatedAt: now,
    });

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "quiz.create",
      targetType: "quiz",
      targetId: res.insertedId.toHexString(),
      meta: { titleEn: body.titleEn },
      ip: getClientIp(req),
    });

    return ok({ id: res.insertedId.toHexString() }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
