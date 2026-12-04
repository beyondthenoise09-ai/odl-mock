import { NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { parseObjectId, getClientIp } from "@/lib/api/response";
import { getAuthContext } from "@/lib/auth/session";
import { entitlementGrantor } from "@/lib/entitlements/service";
import { evaluateResourceAccess, maskEmailForWatermark } from "@/lib/access/policy";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getObjectBuffer } from "@/lib/storage/s3";
import { applyPdfWatermark } from "@/lib/pdf/watermark";

export const dynamic = "force-dynamic";

export async function GET(req: Request, context: { params: { id: string } }) {
  try {
    const ip = getClientIp(req);
    const id = parseObjectId(context.params.id, "resourceId");
    const auth = await getAuthContext();
    await checkRateLimit(`pdf_stream:${auth?.user._id.toHexString() || ip}`, 30);

    const { resources } = await collections();
    const resource = await resources.findOne({ _id: id });
    if (!resource || !resource.pdf) {
      return new NextResponse("Not found", { status: 404 });
    }

    const isStaff = auth ? ["editor", "admin", "superadmin"].includes(auth.user.role) : false;
    if (resource.status !== "published" && !isStaff) {
      return new NextResponse("Not found", { status: 404 });
    }

    const isPremium = auth ? await entitlementGrantor.hasActivePremium(auth.user._id) : false;
    const access = evaluateResourceAccess(resource.accessPolicy, {
      authenticated: Boolean(auth),
      role: auth?.user.role || "guest",
      isPremium,
    });

    if (!access.canView) {
      return new NextResponse("Forbidden: Active Premium required", { status: 403 });
    }

    const rawPdf = await getObjectBuffer(resource.pdf.storageKey);
    const identity = auth
      ? maskEmailForWatermark(auth.user.email, auth.user._id.toHexString())
      : "GUEST";
    const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
    const watermarked = await applyPdfWatermark(rawPdf, `ODL MOCK • ${identity} • ${stamp}`);

    await resources.updateOne({ _id: resource._id }, { $inc: { viewCount: 1 } });

    return new NextResponse(new Uint8Array(watermarked), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to stream PDF";
    return new NextResponse(msg, { status: 500 });
  }
}
