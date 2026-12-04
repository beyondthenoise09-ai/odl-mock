import { collections } from "@/lib/db/collections";
import { ok, handleApiError, parseObjectId } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: { id: string } }) {
  try {
    const subjectId = parseObjectId(context.params.id, "subjectId");
    const { chapters } = await collections();
    const items = await chapters
      .find({ subjectId, status: "published" })
      .sort({ order: 1 })
      .limit(50)
      .toArray();

    return ok({
      chapters: items.map((ch) => ({
        id: ch._id!.toHexString(),
        subjectId: ch.subjectId.toHexString(),
        classId: ch.classId.toHexString(),
        nameEn: ch.nameEn,
        nameOd: ch.nameOd,
        order: ch.order,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
