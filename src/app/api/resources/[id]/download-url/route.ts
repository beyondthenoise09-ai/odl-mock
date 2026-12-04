import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { getAuthContext } from "@/lib/auth/session";
import { entitlementGrantor } from "@/lib/entitlements/service";
import { evaluateResourceAccess } from "@/lib/access/policy";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getPresignedDownloadUrl } from "@/lib/storage/s3";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

export async function GET(req: Request, context: { params: { id: string } }) {
  try {
    const ip = getClientIp(req);
    const id = parseObjectId(context.params.id, "resourceId");
    const auth = await getAuthContext();
    await checkRateLimit(`pdf_dl:${auth?.user._id.toHexString() || ip}`, 20);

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

    if (!access.canDownload) {
      return fail("DOWNLOAD_FORBIDDEN", "Download is not permitted for this resource", 403);
    }

    const downloadUrl = await getPresignedDownloadUrl({
      key: resource.pdf.storageKey,
      fileName: resource.pdf.fileName,
      expiresInSeconds: 120,
      disposition: "attachment",
    });

    await writeActivityLog({
      actorId: auth?.user._id || null,
      actorRole: auth?.user.role || "guest",
      action: "resource.download_url",
      targetType: "resource",
      targetId: resource._id!.toHexString(),
      meta: { accessPolicy: resource.accessPolicy },
      ip,
    });

    return ok({ downloadUrl, fileName: resource.pdf.fileName });
  } catch (err) {
    return handleApiError(err);
  }
}
