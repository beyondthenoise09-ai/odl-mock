import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError, parseObjectId } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId");
    const categorySlug = searchParams.get("categorySlug");
    const classId = searchParams.get("classId");
    const subjectId = searchParams.get("subjectId");
    const chapterId = searchParams.get("chapterId");
    const q = searchParams.get("q")?.trim();
    const cursor = searchParams.get("cursor");
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));

    const { resources, categories } = await collections();
    const filter: Record<string, unknown> = { status: "published" };

    if (categoryId) {
      filter.categoryId = parseObjectId(categoryId, "categoryId");
    } else if (categorySlug) {
      const cat = await categories.findOne({ slug: categorySlug });
      if (!cat) {
        return ok({ items: [], nextCursor: null });
      }
      filter.categoryId = cat._id;
    }

    if (classId) filter.classId = parseObjectId(classId, "classId");
    if (subjectId) filter.subjectId = parseObjectId(subjectId, "subjectId");
    if (chapterId) filter.chapterId = parseObjectId(chapterId, "chapterId");

    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { titleEn: regex },
        { titleOd: regex },
        { descriptionEn: regex },
        { descriptionOd: regex },
      ];
    }

    if (cursor && ObjectId.isValid(cursor)) {
      filter._id = { $lt: new ObjectId(cursor) };
    }

    const docs = await resources
      .find(filter)
      .sort({ order: 1, _id: -1 })
      .limit(limit + 1)
      .toArray();

    const hasMore = docs.length > limit;
    const slice = hasMore ? docs.slice(0, limit) : docs;
    const nextCursor = hasMore ? slice[slice.length - 1]._id!.toHexString() : null;

    return ok({
      items: slice.map((r) => ({
        id: r._id!.toHexString(),
        categoryId: r.categoryId.toHexString(),
        classId: r.classId?.toHexString() || null,
        subjectId: r.subjectId?.toHexString() || null,
        chapterId: r.chapterId?.toHexString() || null,
        titleEn: r.titleEn,
        titleOd: r.titleOd,
        descriptionEn: r.descriptionEn,
        descriptionOd: r.descriptionOd,
        language: r.language,
        type: r.type,
        hasPdf: Boolean(r.pdf),
        hasText: Boolean(r.bodyHtml && r.bodyHtml.trim().length > 0),
        pdfMeta: r.pdf
          ? {
              fileName: r.pdf.fileName,
              sizeBytes: r.pdf.sizeBytes,
              pageCount: r.pdf.pageCount,
            }
          : null,
        accessPolicy: r.accessPolicy,
        order: r.order,
        createdAt: r.createdAt,
      })),
      nextCursor,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
