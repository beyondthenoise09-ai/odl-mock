import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId } from "@/lib/api/response";
import { getAuthContext } from "@/lib/auth/session";
import { entitlementGrantor } from "@/lib/entitlements/service";
import { evaluateResourceAccess } from "@/lib/access/policy";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: { id: string } }) {
  try {
    const id = parseObjectId(context.params.id, "resourceId");
    const { resources } = await collections();
    const resource = await resources.findOne({ _id: id });
    if (!resource) {
      return fail("NOT_FOUND", "Resource not found", 404);
    }

    const auth = await getAuthContext();
    const isStaff = auth ? ["editor", "admin", "superadmin"].includes(auth.user.role) : false;
    if (resource.status !== "published" && !isStaff) {
      return fail("NOT_FOUND", "Resource not found", 404);
    }

    const isPremium = auth ? await entitlementGrantor.hasActivePremium(auth.user._id) : false;
    const access = evaluateResourceAccess(resource.accessPolicy, {
      authenticated: Boolean(auth),
      role: auth?.user.role || "guest",
      isPremium,
    });

    return ok({
      resource: {
        id: resource._id!.toHexString(),
        categoryId: resource.categoryId.toHexString(),
        classId: resource.classId?.toHexString() || null,
        subjectId: resource.subjectId?.toHexString() || null,
        chapterId: resource.chapterId?.toHexString() || null,
        titleEn: resource.titleEn,
        titleOd: resource.titleOd,
        descriptionEn: resource.descriptionEn,
        descriptionOd: resource.descriptionOd,
        language: resource.language,
        type: resource.type,
        bodyHtml: access.canView ? resource.bodyHtml : "",
        hasPdf: Boolean(resource.pdf),
        pdfMeta: resource.pdf
          ? {
              fileName: resource.pdf.fileName,
              sizeBytes: resource.pdf.sizeBytes,
              pageCount: resource.pdf.pageCount,
            }
          : null,
        accessPolicy: resource.accessPolicy,
        status: resource.status,
        canView: access.canView,
        canDownload: access.canDownload,
        accessReason: access.reason || null,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
