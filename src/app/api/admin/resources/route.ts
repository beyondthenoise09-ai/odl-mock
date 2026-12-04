import { z } from "zod";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { sanitizeRichHtml } from "@/lib/sanitize/html";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

const PdfMetaSchema = z.object({
  storageKey: z.string().min(1),
  fileName: z.string().min(1),
  sizeBytes: z.number().int().positive(),
  pageCount: z.number().int().positive(),
  sha256: z.string().min(10),
});

const CreateResourceSchema = z.object({
  categoryId: z.string().min(1),
  classId: z.string().nullable().optional(),
  subjectId: z.string().nullable().optional(),
  chapterId: z.string().nullable().optional(),
  titleEn: z.string().trim().min(1).max(160),
  titleOd: z.string().trim().max(160).optional().default(""),
  descriptionEn: z.string().trim().max(500).optional().default(""),
  descriptionOd: z.string().trim().max(500).optional().default(""),
  language: z.enum(["en", "od", "both"]).default("both"),
  bodyHtml: z.string().optional().default(""),
  pdf: PdfMetaSchema.nullable().optional().default(null),
  accessPolicy: z
    .enum(["public_view_download", "premium_view_only", "premium_view_download"])
    .default("public_view_download"),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  order: z.number().int().min(0).default(1),
});

export async function GET(req: Request) {
  try {
    await requireRole("editor");
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId");
    const status = searchParams.get("status");
    const cursor = searchParams.get("cursor");
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 25)));

    const { resources } = await collections();
    const filter: Record<string, unknown> = {};
    if (categoryId) filter.categoryId = parseObjectId(categoryId, "categoryId");
    if (status) filter.status = status;
    if (cursor && ObjectId.isValid(cursor)) filter._id = { $lt: new ObjectId(cursor) };

    const docs = await resources.find(filter).sort({ _id: -1 }).limit(limit + 1).toArray();
    const hasMore = docs.length > limit;
    const slice = hasMore ? docs.slice(0, limit) : docs;

    return ok({
      resources: slice.map((r) => ({
        ...r,
        id: r._id!.toHexString(),
        categoryId: r.categoryId.toHexString(),
        classId: r.classId?.toHexString() || null,
        subjectId: r.subjectId?.toHexString() || null,
        chapterId: r.chapterId?.toHexString() || null,
      })),
      nextCursor: hasMore ? slice[slice.length - 1]._id!.toHexString() : null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireRole("editor");
    const body = CreateResourceSchema.parse(await req.json());
    const cleanHtml = sanitizeRichHtml(body.bodyHtml);
    const hasText = cleanHtml.replace(/<[^>]+>/g, "").trim().length > 0;
    const hasPdf = Boolean(body.pdf);

    if (body.status === "published" && !hasText && !hasPdf) {
      return fail(
        "CONTENT_REQUIRED",
        "Provide at least text content or a PDF attachment before publishing",
        400
      );
    }

    const type = hasText && hasPdf ? "both" : hasPdf ? "pdf" : "text";
    const now = new Date();
    const { resources } = await collections();

    const res = await resources.insertOne({
      categoryId: parseObjectId(body.categoryId, "categoryId"),
      classId: body.classId ? parseObjectId(body.classId, "classId") : null,
      subjectId: body.subjectId ? parseObjectId(body.subjectId, "subjectId") : null,
      chapterId: body.chapterId ? parseObjectId(body.chapterId, "chapterId") : null,
      titleEn: body.titleEn,
      titleOd: body.titleOd || body.titleEn,
      descriptionEn: body.descriptionEn,
      descriptionOd: body.descriptionOd || body.descriptionEn,
      language: body.language,
      type,
      bodyHtml: cleanHtml,
      pdf: body.pdf,
      accessPolicy: body.accessPolicy,
      status: body.status,
      order: body.order,
      viewCount: 0,
      createdBy: auth.user._id,
      createdAt: now,
      updatedAt: now,
    });

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "resource.create",
      targetType: "resource",
      targetId: res.insertedId.toHexString(),
      meta: { titleEn: body.titleEn, type, status: body.status },
      ip: getClientIp(req),
    });

    return ok({ id: res.insertedId.toHexString(), type }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
