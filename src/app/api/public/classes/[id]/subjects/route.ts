import { collections } from "@/lib/db/collections";
import { ok, handleApiError, parseObjectId } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: { id: string } }) {
  try {
    const classId = parseObjectId(context.params.id, "classId");
    const { subjects } = await collections();
    const items = await subjects
      .find({ classId, status: "published" })
      .sort({ order: 1 })
      .limit(50)
      .toArray();

    return ok({
      subjects: items.map((s) => ({
        id: s._id!.toHexString(),
        classId: s.classId.toHexString(),
        nameEn: s.nameEn,
        nameOd: s.nameOd,
        order: s.order,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
