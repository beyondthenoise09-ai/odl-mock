import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { banners } = await collections();
    const now = new Date();
    const items = await banners
      .find({
        enabled: true,
        $and: [
          { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
          { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] },
        ],
      })
      .sort({ order: 1, createdAt: -1 })
      .limit(5)
      .toArray();

    return ok({
      banners: items.map((b) => ({
        id: b._id!.toHexString(),
        imageUrl: b.imageStorageKey
          ? `/api/public/media/${encodeURI(b.imageStorageKey)}`
          : b.imageUrl || "",
        badgeEn: b.badgeEn || "",
        badgeOd: b.badgeOd || "",
        headingEn: b.headingEn,
        headingOd: b.headingOd,
        descriptionEn: b.descriptionEn,
        descriptionOd: b.descriptionOd,
        ctaLabelEn: b.ctaLabelEn,
        ctaLabelOd: b.ctaLabelOd,
        ctaUrl: b.ctaUrl,
        order: b.order,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
