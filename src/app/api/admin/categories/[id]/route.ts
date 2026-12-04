import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

const PatchCategorySchema = z.object({
  nameEn: z.string().trim().min(1).max(80).optional(),
  nameOd: z.string().trim().min(1).max(80).optional(),
  descriptionEn: z.string().trim().max(160).optional(),
  descriptionOd: z.string().trim().max(160).optional(),
  iconKey: z.string().trim().max(40).optional(),
  iconImageKey: z.string().trim().nullable().optional(),
  order: z.number().int().min(0).optional(),
  enabled: z.boolean().optional(),
  showOnHome: z.boolean().optional(),
  archive: z.boolean().optional(),
});

export async function PATCH(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "categoryId");
    const body = PatchCategorySchema.parse(await req.json());
    const { categories } = await collections();

    const update: Record<string, unknown> = { updatedAt: new Date() };
    for (const [k, v] of Object.entries(body)) {
      if (k !== "archive" && v !== undefined) update[k] = v;
    }
    if (body.archive === true) {
      update.archivedAt = new Date();
      update.enabled = false;
      update.showOnHome = false;
    } else if (body.archive === false) {
      update.archivedAt = null;
    }

    await categories.updateOne({ _id: id }, { $set: update });
    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "category.update",
      targetType: "category",
      targetId: id.toHexString(),
      meta: body,
      ip: getClientIp(req),
    });

    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "categoryId");
    const { categories, resources } = await collections();

    // Safe delete: archive if resources exist, otherwise remove
    const linked = await resources.countDocuments({ categoryId: id });
    if (linked > 0) {
      await categories.updateOne(
        { _id: id },
        { $set: { archivedAt: new Date(), enabled: false, showOnHome: false, updatedAt: new Date() } }
      );
      return ok({ archived: true, reason: "Category has linked resources and was safely archived" });
    }

    await categories.deleteOne({ _id: id });
    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "category.delete",
      targetType: "category",
      targetId: id.toHexString(),
      meta: {},
      ip: getClientIp(req),
    });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
