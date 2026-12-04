import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await requireRole("admin");
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status");
    const cursor = searchParams.get("cursor");
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 25)));

    const { users, entitlements } = await collections();
    const filter: Record<string, unknown> = { role: "student" };
    if (status) filter.status = status;
    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ email: regex }, { name: regex }];
    }
    if (cursor && ObjectId.isValid(cursor)) {
      filter._id = { $lt: new ObjectId(cursor) };
    }

    const docs = await users.find(filter).sort({ _id: -1 }).limit(limit + 1).toArray();
    const hasMore = docs.length > limit;
    const slice = hasMore ? docs.slice(0, limit) : docs;

    const now = new Date();
    const ids = slice.map((u) => u._id!);
    const activeEnts = ids.length
      ? await entitlements
          .find({
            userId: { $in: ids },
            status: "active",
            startsAt: { $lte: now },
            $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
          })
          .toArray()
      : [];
    const premiumSet = new Set(activeEnts.map((e) => e.userId.toHexString()));

    return ok({
      students: slice.map((u) => ({
        id: u._id!.toHexString(),
        name: u.name,
        email: u.email,
        status: u.status,
        emailVerified: Boolean(u.emailVerifiedAt),
        isPremium: premiumSet.has(u._id!.toHexString()),
        createdAt: u.createdAt,
      })),
      nextCursor: hasMore ? slice[slice.length - 1]._id!.toHexString() : null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
