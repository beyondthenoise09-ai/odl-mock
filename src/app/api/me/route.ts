import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId } from "@/lib/api/response";
import { getAuthContext, requireAuth } from "@/lib/auth/session";
import { getActiveEntitlement } from "@/lib/entitlements/service";
import { hashPassword, verifyPassword } from "@/lib/auth/crypto";

export async function GET() {
  try {
    const ctx = await getAuthContext();
    if (!ctx) {
      return ok({ user: null, isPremium: false, entitlement: null });
    }
    const entitlement = await getActiveEntitlement(ctx.user._id);
    return ok({
      user: {
        id: ctx.user._id.toHexString(),
        name: ctx.user.name,
        email: ctx.user.email,
        role: ctx.user.role,
        status: ctx.user.status,
        emailVerified: Boolean(ctx.user.emailVerifiedAt),
        selectedClassId: ctx.user.selectedClassId?.toHexString() || null,
      },
      isPremium: Boolean(entitlement),
      entitlement: entitlement
        ? {
            startsAt: entitlement.startsAt,
            expiresAt: entitlement.expiresAt,
            reason: entitlement.reason,
          }
        : null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  selectedClassId: z.string().nullable().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function PATCH(req: Request) {
  try {
    const ctx = await requireAuth();
    const body = UpdateProfileSchema.parse(await req.json());
    const { users } = await collections();
    const update: Record<string, unknown> = { updatedAt: new Date() };

    if (body.name !== undefined) {
      update.name = body.name;
    }
    if (body.selectedClassId !== undefined) {
      update.selectedClassId = body.selectedClassId ? parseObjectId(body.selectedClassId, "classId") : null;
    }
    if (body.newPassword) {
      if (!body.currentPassword || !(await verifyPassword(body.currentPassword, ctx.user.passwordHash))) {
        return fail("INVALID_PASSWORD", "Current password is incorrect", 400);
      }
      update.passwordHash = await hashPassword(body.newPassword);
    }

    await users.updateOne({ _id: ctx.user._id }, { $set: update });
    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}
