import type { ObjectId } from "mongodb";

export interface GrantEntitlementInput {
  userId: ObjectId;
  startsAt?: Date;
  expiresAt?: Date | null;
  reason: string;
  grantedBy: ObjectId;
  paymentOrderId?: string | null;
  ip?: string;
}

export interface RevokeEntitlementInput {
  userId: ObjectId;
  entitlementId?: ObjectId;
  revokedBy: ObjectId;
  reason?: string;
  ip?: string;
}

export interface EntitlementGrantor {
  grantEntitlement(input: GrantEntitlementInput): Promise<{ entitlementId: ObjectId }>;
  revokeEntitlement(input: RevokeEntitlementInput): Promise<{ revokedCount: number }>;
  hasActivePremium(userId: ObjectId, now?: Date): Promise<boolean>;
}
