import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { sanitizeRichHtml } from "@/lib/sanitize/html";
import { writeActivityLog } from "@/lib/audit/log";

const PatchResourceSchema = z.object({
  categoryId: z.string().optional(),
  classId: z.string().nullable().optional(),
  subjectId: z.string().nullable().optional(),
  chapterId: z.string().nullable().optional(),
  titleEn: z.string().trim().min(1).max(160).optional(),
  titleOd: z.string().trim().max(160).optional(),
  descriptionEn: z.string().trim().max(500).optional(),
  descriptionOd: z.string().trim().max(500).optional(),
  language: z.enum(["en", "od", "both"]).optional(),
  bodyHtml: z.string().optional(),
  pdf: z
    .object({
      storageKey: z.string().min(1),
      fileName: z.string().min(1),
      sizeBytes: z.number().int().positive(),
      pageCount: z.number().int().positive(),
      sha256: z.string().min(10),
    })
    .nullable()
    .optional(),
  accessPolicy: z
    .enum(["public_view_download", "premium_view_only", "premium_view_download"])
    .optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  order: z.number().int().min(0).optional(),
});

export async function PATCH(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "resourceId");
    const body = PatchResourceSchema.parse(await req.json());
    const { resources } = await collections();

    const existing = await resources.findOne({ _id: id });
    if (!existing) return fail("NOT_FOUND", "Resource not found", 404);

    const nextHtml = body.bodyHtml !== undefined ? sanitizeRichHtml(body.bodyHtml) : existing.bodyHtml;
    const nextPdf = body.pdf !== undefined ? body.pdf : existing.pdf;
    const nextStatus = body.status ?? existing.status;

    const hasText = nextHtml.replace(/<[^>]+>/g, "").trim().length > 0;
    const hasPdf = Boolean(nextPdf);

    if (nextStatus === "published" && !hasText && !hasPdf) {
      return fail(
        "CONTENT_REQUIRED",
        "Provide at least text content or a PDF attachment before publishing",
        400
      );
    }

    const nextType = hasText && hasPdf ? "both" : hasPdf ? "pdf" : "text";
    const update: Record<string, unknown> = {
      type: nextType,
      bodyHtml: nextHtml,
      pdf: nextPdf,
      updatedAt: new Date(),
    };

    if (body.categoryId !== undefined) update.categoryId = parseObjectId(body.categoryId, "categoryId");
    if (body.classId !== undefined) update.classId = body.classId ? parseObjectId(body.classId, "classId") : null;
    if (body.subjectId !== undefined) update.subjectId = body.subjectId ? parseObjectId(body.subjectId, "subjectId") : null;
    if (body.chapterId !== undefined) update.chapterId = body.chapterId ? parseObjectId(body.chapterId, "chapterId") : null;
    if (body.titleEn !== undefined) update.titleEn = body.titleEn;
    if (body.titleOd !== undefined) update.titleOd = body.titleOd;
    if (body.descriptionEn !== undefined) update.descriptionEn = body.descriptionEn;
    if (body.descriptionOd !== undefined) update.descriptionOd = body.descriptionOd;
    if (body.language !== undefined) update.language = body.language;
    if (body.accessPolicy !== undefined) update.accessPolicy = body.accessPolicy;
    if (body.status !== undefined) update.status = body.status;
    if (body.order !== undefined) update.order = body.order;

    await resources.updateOne({ _id: id }, { $set: update });

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "resource.update",
      targetType: "resource",
      targetId: id.toHexString(),
      meta: { status: nextStatus, type: nextType },
      ip: getClientIp(req),
    });

    return ok({ updated: true, type: nextType });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "resourceId");
    const { resources } = await collections();
    await resources.deleteOne({ _id: id });
    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "resource.delete",
      targetType: "resource",
      targetId: id.toHexString(),
      meta: {},
      ip: getClientIp(req),
    });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
