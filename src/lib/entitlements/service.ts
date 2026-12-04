import type { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import type { EntitlementDoc } from "@/lib/db/types";
import { writeActivityLog } from "@/lib/audit/log";
import type { EntitlementGrantor, GrantEntitlementInput, RevokeEntitlementInput } from "./types";

export function isEntitlementCurrentlyActive(
  entitlement: Pick<EntitlementDoc, "status" | "startsAt" | "expiresAt">,
  now: Date = new Date()
): boolean {
  if (entitlement.status !== "active") return false;
  if (entitlement.startsAt > now) return false;
  if (entitlement.expiresAt !== null && entitlement.expiresAt <= now) return false;
  return true;
}

export class MongoEntitlementGrantor implements EntitlementGrantor {
  async grantEntitlement(input: GrantEntitlementInput): Promise<{ entitlementId: ObjectId }> {
    const { entitlements } = await collections();
    const now = new Date();
    const startsAt = input.startsAt ?? now;
    const expiresAt = input.expiresAt ?? null;

    if (!input.reason || input.reason.trim().length < 2) {
      throw new Error("Reason is required to grant entitlement");
    }

    const res = await entitlements.insertOne({
      userId: input.userId,
      status: "active",
      startsAt,
      expiresAt,
      reason: input.reason.trim(),
      grantedBy: input.grantedBy,
      revokedAt: null,
      revokedBy: null,
      paymentOrderId: input.paymentOrderId ?? null,
      createdAt: now,
    });

    await writeActivityLog({
      actorId: input.grantedBy,
      actorRole: input.paymentOrderId ? "payment_gateway" : "admin",
      action: "entitlement.grant",
      targetType: "user",
      targetId: input.userId.toHexString(),
      meta: {
        entitlementId: res.insertedId.toHexString(),
        reason: input.reason.trim(),
        expiresAt: expiresAt ? expiresAt.toISOString() : null,
        paymentOrderId: input.paymentOrderId ?? null,
      },
      ip: input.ip,
    });

    return { entitlementId: res.insertedId };
  }

  async revokeEntitlement(input: RevokeEntitlementInput): Promise<{ revokedCount: number }> {
    const { entitlements } = await collections();
    const now = new Date();
    const filter: Record<string, unknown> = {
      userId: input.userId,
      status: "active",
    };
    if (input.entitlementId) {
      filter._id = input.entitlementId;
    }

    const res = await entitlements.updateMany(filter, {
      $set: {
        status: "revoked",
        revokedAt: now,
        revokedBy: input.revokedBy,
      },
    });

    await writeActivityLog({
      actorId: input.revokedBy,
      actorRole: "admin",
      action: "entitlement.revoke",
      targetType: "user",
      targetId: input.userId.toHexString(),
      meta: {
        revokedCount: res.modifiedCount,
        reason: input.reason || "Revoked by admin",
      },
      ip: input.ip,
    });

    return { revokedCount: res.modifiedCount };
  }

  async hasActivePremium(userId: ObjectId, now: Date = new Date()): Promise<boolean> {
    const { entitlements } = await collections();
    const doc = await entitlements.findOne({
      userId,
      status: "active",
      startsAt: { $lte: now },
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    });
    return Boolean(doc);
  }
}

export const entitlementGrantor = new MongoEntitlementGrantor();

export async function getActiveEntitlement(userId: ObjectId, now: Date = new Date()) {
  const { entitlements } = await collections();
  return entitlements.findOne(
    {
      userId,
      status: "active",
      startsAt: { $lte: now },
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    },
    { sort: { createdAt: -1 } }
  );
}
