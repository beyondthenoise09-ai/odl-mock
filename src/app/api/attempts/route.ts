import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await requireAuth();
    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));

    const { attempts, quizzes } = await collections();
    const filter: Record<string, unknown> = { userId: auth.user._id };
    if (cursor && ObjectId.isValid(cursor)) {
      filter._id = { $lt: new ObjectId(cursor) };
    }

    const docs = await attempts.find(filter).sort({ submittedAt: -1, _id: -1 }).limit(limit + 1).toArray();
    const hasMore = docs.length > limit;
    const slice = hasMore ? docs.slice(0, limit) : docs;
    const nextCursor = hasMore ? slice[slice.length - 1]._id!.toHexString() : null;

    const quizIds = Array.from(new Set(slice.map((a) => a.quizId.toHexString())));
    const quizDocs = quizIds.length
      ? await quizzes.find({ _id: { $in: slice.map((a) => a.quizId) } }).toArray()
      : [];
    const quizMap = new Map(quizDocs.map((q) => [q._id!.toHexString(), q]));

    return ok({
      attempts: slice.map((a) => {
        const qz = quizMap.get(a.quizId.toHexString());
        return {
          id: a._id!.toHexString(),
          quizId: a.quizId.toHexString(),
          quizVersion: a.quizVersion,
          quizTitleEn: qz?.titleEn || "Mock Test",
          quizTitleOd: qz?.titleOd || "ମକ୍ ଟେଷ୍ଟ",
          result: a.result,
          timeTakenSec: a.timeTakenSec,
          timeExceeded: a.timeExceeded,
          submittedAt: a.submittedAt,
        };
      }),
      nextCursor,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
