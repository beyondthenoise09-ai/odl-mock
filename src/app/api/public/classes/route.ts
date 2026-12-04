import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { classes } = await collections();
    const items = await classes
      .find({ status: "published" })
      .sort({ order: 1, sessionYear: -1 })
      .limit(50)
      .toArray();

    return ok({
      classes: items.map((c) => ({
        id: c._id!.toHexString(),
        sessionYear: c.sessionYear,
        nameEn: c.nameEn,
        nameOd: c.nameOd,
        descriptionEn: c.descriptionEn || "",
        descriptionOd: c.descriptionOd || "",
        order: c.order,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
