import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { getMongoClient } from "@/lib/db/client";
import { ok, fail, handleApiError, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

const BannerSchema = z.object({
  imageStorageKey: z.string().trim().default(""),
  imageUrl: z.string().trim().optional().default(""),
  badgeEn: z.string().trim().max(60).optional().default(""),
  badgeOd: z.string().trim().max(60).optional().default(""),
  headingEn: z.string().trim().max(120).optional().default(""),
  headingOd: z.string().trim().max(120).optional().default(""),
  descriptionEn: z.string().trim().max(240).optional().default(""),
  descriptionOd: z.string().trim().max(240).optional().default(""),
  ctaLabelEn: z.string().trim().max(40).optional().default("Explore Now"),
  ctaLabelOd: z.string().trim().max(40).optional().default("ଦେଖନ୍ତୁ"),
  ctaUrl: z.string().trim().max(300).optional().default("/classes"),
  order: z.number().int().min(0).default(1),
  enabled: z.boolean().default(true),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
});

export async function GET() {
  try {
    await requireRole("editor");
    const { banners } = await collections();
    const items = await banners.find({}).sort({ order: 1, createdAt: -1 }).limit(50).toArray();
    return ok({
      banners: items.map((b) => ({
        ...b,
        id: b._id!.toHexString(),
        resolvedImageUrl: b.imageStorageKey
          ? `/api/public/media/${encodeURI(b.imageStorageKey)}`
          : b.imageUrl || "",
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireRole("editor");
    const body = BannerSchema.parse(await req.json());
    if (!body.imageStorageKey && !body.imageUrl) {
      return fail("MISSING_IMAGE", "Banner 16:9 image is required", 400);
    }

    const client = await getMongoClient();
    const { banners } = await collections();
    const now = new Date();

    const doc = {
      imageStorageKey: body.imageStorageKey,
      imageUrl: body.imageUrl,
      badgeEn: body.badgeEn,
      badgeOd: body.badgeOd,
      headingEn: body.headingEn,
      headingOd: body.headingOd,
      descriptionEn: body.descriptionEn,
      descriptionOd: body.descriptionOd,
      ctaLabelEn: body.ctaLabelEn,
      ctaLabelOd: body.ctaLabelOd,
      ctaUrl: body.ctaUrl,
      order: body.order,
      enabled: body.enabled,
      startsAt: body.startsAt ? new Date(body.startsAt) : null,
      endsAt: body.endsAt ? new Date(body.endsAt) : null,
      createdAt: now,
      updatedAt: now,
    };

    let insertedId = "";
    const session = client.startSession();
    try {
      await session.withTransaction(async () => {
        if (doc.enabled) {
          const enabledCount = await banners.countDocuments({ enabled: true }, { session });
          if (enabledCount >= 5) {
            throw new Error("MAX_BANNERS_REACHED");
          }
        }
        const res = await banners.insertOne(doc, { session });
        insertedId = res.insertedId.toHexString();
      });
    } catch (err) {
      if (err instanceof Error && err.message === "MAX_BANNERS_REACHED") {
        return fail("MAX_BANNERS_REACHED", "Maximum 5 enabled banners allowed", 400);
      }
      // Fallback for standalone MongoDB without replica set
      if (doc.enabled && (await banners.countDocuments({ enabled: true })) >= 5) {
        return fail("MAX_BANNERS_REACHED", "Maximum 5 enabled banners allowed", 400);
      }
      const res = await banners.insertOne(doc);
      insertedId = res.insertedId.toHexString();
    } finally {
      await session.endSession();
    }

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "banner.create",
      targetType: "banner",
      targetId: insertedId,
      meta: { headingEn: body.headingEn, enabled: body.enabled },
      ip: getClientIp(req),
    });

    return ok({ id: insertedId }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
