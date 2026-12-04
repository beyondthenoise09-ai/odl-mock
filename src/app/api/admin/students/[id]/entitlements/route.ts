import { z } from "zod";
import { ok, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { entitlementGrantor } from "@/lib/entitlements/service";

const EntitlementActionSchema = z.object({
  action: z.enum(["grant", "revoke"]),
  reason: z.string().trim().min(2).max(240),
  expiresAt: z.string().datetime().nullable().optional(),
});

export async function POST(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("admin");
    const userId = parseObjectId(context.params.id, "studentId");
    const body = EntitlementActionSchema.parse(await req.json());
    const ip = getClientIp(req);

    if (body.action === "grant") {
      const res = await entitlementGrantor.grantEntitlement({
        userId,
        startsAt: new Date(),
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        reason: body.reason,
        grantedBy: auth.user._id,
        ip,
      });
      return ok({ entitlementId: res.entitlementId.toHexString() }, 201);
    }

    const res = await entitlementGrantor.revokeEntitlement({
      userId,
      revokedBy: auth.user._id,
      reason: body.reason,
      ip,
    });
    return ok({ revokedCount: res.revokedCount });
  } catch (err) {
    return handleApiError(err);
  }
}
