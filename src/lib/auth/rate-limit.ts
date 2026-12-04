import { collections } from "@/lib/db/collections";
import { getEnv } from "@/lib/env";
import { HttpError } from "@/lib/api/response";

export async function checkRateLimit(key: string, maxRequests: number, windowSeconds?: number) {
  const { RATE_LIMIT_WINDOW_SECONDS } = getEnv();
  const winSec = windowSeconds ?? RATE_LIMIT_WINDOW_SECONDS;
  const now = new Date();
  const windowEnd = new Date(now.getTime() + winSec * 1000);
  const { rateLimits } = await collections();

  const existing = await rateLimits.findOne({ key, windowEnd: { $gt: now } });
  if (!existing) {
    await rateLimits.insertOne({ key, count: 1, windowEnd });
    return;
  }

  if (existing.count >= maxRequests) {
    throw new HttpError(429, "RATE_LIMITED", "Too many requests. Please try again shortly.");
  }

  await rateLimits.updateOne({ _id: existing._id }, { $inc: { count: 1 } });
}
