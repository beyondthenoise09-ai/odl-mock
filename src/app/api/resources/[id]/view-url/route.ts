import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { getAuthContext } from "@/lib/auth/session";
import { entitlementGrantor } from "@/lib/entitlements/service";
import { evaluateResourceAccess } from "@/lib/access/policy";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

export async function GET(req: Request, context: { params: { id: string } }) {
  try {
    const ip = getClientIp(req);
    const id = parseObjectId(context.params.id, "resourceId");
    const auth = await getAuthContext();
    await checkRateLimit(`pdf_view:${auth?.user._id.toHexString() || ip}`, 40);

    const { resources } = await collections();
    const resource = await resources.findOne({ _id: id });
    if (!resource || !resource.pdf) {
      return fail("NOT_FOUND", "PDF resource not found", 404);
    }

    const isStaff = auth ? ["editor", "admin", "superadmin"].includes(auth.user.role) : false;
    if (resource.status !== "published" && !isStaff) {
      return fail("NOT_FOUND", "PDF resource not found", 404);
    }

    const isPremium = auth ? await entitlementGrantor.hasActivePremium(auth.user._id) : false;
    const access = evaluateResourceAccess(resource.accessPolicy, {
      authenticated: Boolean(auth),
      role: auth?.user.role || "guest",
      isPremium,
    });

    if (!access.canView) {
      return fail("FORBIDDEN", access.reason || "Premium subscription required", 403);
    }

    await writeActivityLog({
      actorId: auth?.user._id || null,
      actorRole: auth?.user.role || "guest",
      action: "resource.view_url",
      targetType: "resource",
      targetId: resource._id!.toHexString(),
      meta: { accessPolicy: resource.accessPolicy },
      ip,
    });

    return ok({
      viewUrl: `/api/resources/${resource._id!.toHexString()}/stream`,
      canDownload: access.canDownload,
      fileName: resource.pdf.fileName,
      pageCount: resource.pdf.pageCount,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
