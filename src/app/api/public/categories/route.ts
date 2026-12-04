import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const homeOnly = searchParams.get("home") === "true";

    const { categories } = await collections();
    const filter: Record<string, unknown> = {
      enabled: true,
      archivedAt: null,
    };
    if (homeOnly) filter.showOnHome = true;

    const items = await categories.find(filter).sort({ order: 1 }).limit(50).toArray();

    return ok({
      categories: items.map((c) => ({
        id: c._id!.toHexString(),
        slug: c.slug,
        nameEn: c.nameEn,
        nameOd: c.nameOd,
        descriptionEn: c.descriptionEn,
        descriptionOd: c.descriptionOd,
        iconKey: c.iconKey,
        iconImageUrl: c.iconImageKey ? `/api/public/media/${encodeURI(c.iconImageKey)}` : null,
        order: c.order,
        showOnHome: c.showOnHome,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
