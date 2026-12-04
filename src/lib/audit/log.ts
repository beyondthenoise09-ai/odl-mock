import type { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { redactMeta } from "@/lib/logger";

export async function writeActivityLog(params: {
  actorId: ObjectId | null;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  meta?: Record<string, unknown>;
  ip?: string;
}) {
  const { activityLogs } = await collections();
  const safeMeta = (redactMeta(params.meta ?? {}) as Record<string, unknown>) || {};
  await activityLogs.insertOne({
    actorId: params.actorId,
    actorRole: params.actorRole,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId,
    meta: safeMeta,
    ip: params.ip || "127.0.0.1",
    createdAt: new Date(),
  });
}
