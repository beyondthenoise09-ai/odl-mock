import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { getMongoClient } from "@/lib/db/client";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

const PatchBannerSchema = z.object({
  imageStorageKey: z.string().trim().optional(),
  imageUrl: z.string().trim().optional(),
  badgeEn: z.string().trim().max(60).optional(),
  badgeOd: z.string().trim().max(60).optional(),
  headingEn: z.string().trim().max(120).optional(),
  headingOd: z.string().trim().max(120).optional(),
  descriptionEn: z.string().trim().max(240).optional(),
  descriptionOd: z.string().trim().max(240).optional(),
  ctaLabelEn: z.string().trim().max(40).optional(),
  ctaLabelOd: z.string().trim().max(40).optional(),
  ctaUrl: z.string().trim().max(300).optional(),
  order: z.number().int().min(0).optional(),
  enabled: z.boolean().optional(),
});

export async function PATCH(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "bannerId");
    const body = PatchBannerSchema.parse(await req.json());
    const { banners } = await collections();
    const client = await getMongoClient();

    const session = client.startSession();
    try {
      await session.withTransaction(async () => {
        if (body.enabled === true) {
          const count = await banners.countDocuments(
            { enabled: true, _id: { $ne: id } },
            { session }
          );
          if (count >= 5) throw new Error("MAX_BANNERS_REACHED");
        }
        await banners.updateOne(
          { _id: id },
          { $set: { ...body, updatedAt: new Date() } },
          { session }
        );
      });
    } catch (err) {
      if (err instanceof Error && err.message === "MAX_BANNERS_REACHED") {
        return fail("MAX_BANNERS_REACHED", "Maximum 5 enabled banners allowed", 400);
      }
      if (body.enabled === true) {
        const count = await banners.countDocuments({ enabled: true, _id: { $ne: id } });
        if (count >= 5) return fail("MAX_BANNERS_REACHED", "Maximum 5 enabled banners allowed", 400);
      }
      await banners.updateOne({ _id: id }, { $set: { ...body, updatedAt: new Date() } });
    } finally {
      await session.endSession();
    }

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "banner.update",
      targetType: "banner",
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
    const id = parseObjectId(context.params.id, "bannerId");
    const { banners } = await collections();
    await banners.deleteOne({ _id: id });
    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "banner.delete",
      targetType: "banner",
      targetId: id.toHexString(),
      meta: {},
      ip: getClientIp(req),
    });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
