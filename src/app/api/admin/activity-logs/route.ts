import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await requireRole("admin");
    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 30)));

    const { activityLogs } = await collections();
    const filter: Record<string, unknown> = {};
    if (cursor && ObjectId.isValid(cursor)) {
      filter._id = { $lt: new ObjectId(cursor) };
    }

    const docs = await activityLogs.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit + 1).toArray();
    const hasMore = docs.length > limit;
    const slice = hasMore ? docs.slice(0, limit) : docs;

    return ok({
      logs: slice.map((l) => ({
        id: l._id!.toHexString(),
        actorId: l.actorId?.toHexString() || null,
        actorRole: l.actorRole,
        action: l.action,
        targetType: l.targetType,
        targetId: l.targetId,
        meta: l.meta,
        ip: l.ip,
        createdAt: l.createdAt,
      })),
      nextCursor: hasMore ? slice[slice.length - 1]._id!.toHexString() : null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
