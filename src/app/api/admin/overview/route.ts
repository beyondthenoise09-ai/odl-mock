import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireRole("editor");
    const { users, categories, resources, quizzes, attempts, activityLogs } = await collections();

    const [
      totalStudents,
      activeStudents,
      totalCategories,
      publishedResources,
      totalQuizzes,
      totalAttempts,
      recentLogs,
    ] = await Promise.all([
      users.countDocuments({ role: "student" }),
      users.countDocuments({ role: "student", status: "active" }),
      categories.countDocuments({ archivedAt: null }),
      resources.countDocuments({ status: "published" }),
      quizzes.countDocuments({ status: { $ne: "archived" } }),
      attempts.countDocuments({}),
      activityLogs.find({}).sort({ createdAt: -1 }).limit(10).toArray(),
    ]);

    return ok({
      counts: {
        totalStudents,
        activeStudents,
        totalCategories,
        publishedResources,
        totalQuizzes,
        totalAttempts,
      },
      recentActivity: recentLogs.map((l) => ({
        id: l._id!.toHexString(),
        actorRole: l.actorRole,
        action: l.action,
        targetType: l.targetType,
        targetId: l.targetId,
        createdAt: l.createdAt,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
