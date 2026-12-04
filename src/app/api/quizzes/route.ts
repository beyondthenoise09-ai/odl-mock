import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError, parseObjectId } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const chapterId = searchParams.get("chapterId");
    const subjectId = searchParams.get("subjectId");
    const classId = searchParams.get("classId");
    const categoryId = searchParams.get("categoryId");
    const q = searchParams.get("q")?.trim();
    const cursor = searchParams.get("cursor");
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));

    const { quizzes } = await collections();
    const filter: Record<string, unknown> = { status: "published" };
    if (chapterId) filter.chapterId = parseObjectId(chapterId, "chapterId");
    if (subjectId) filter.subjectId = parseObjectId(subjectId, "subjectId");
    if (classId) filter.classId = parseObjectId(classId, "classId");
    if (categoryId) filter.categoryId = parseObjectId(categoryId, "categoryId");

    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ titleEn: regex }, { titleOd: regex }];
    }

    if (cursor && ObjectId.isValid(cursor)) {
      filter._id = { $lt: new ObjectId(cursor) };
    }

    const docs = await quizzes.find(filter).sort({ _id: -1 }).limit(limit + 1).toArray();
    const hasMore = docs.length > limit;
    const slice = hasMore ? docs.slice(0, limit) : docs;
    const nextCursor = hasMore ? slice[slice.length - 1]._id!.toHexString() : null;

    return ok({
      quizzes: slice.map((qz) => ({
        id: qz._id!.toHexString(),
        categoryId: qz.categoryId?.toHexString() || null,
        classId: qz.classId?.toHexString() || null,
        subjectId: qz.subjectId?.toHexString() || null,
        chapterId: qz.chapterId?.toHexString() || null,
        titleEn: qz.titleEn,
        titleOd: qz.titleOd,
        descriptionEn: qz.descriptionEn,
        descriptionOd: qz.descriptionOd,
        language: qz.language,
        access: qz.access,
        durationSeconds: qz.durationSeconds,
        totalMarks: qz.totalMarks,
        negativeMarking: qz.negativeMarking,
        version: qz.version,
      })),
      nextCursor,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
