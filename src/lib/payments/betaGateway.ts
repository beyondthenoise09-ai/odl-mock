import crypto from "crypto";
import { getEnv } from "@/lib/env";

export interface BetaOrder {
  orderId: string;
  amount: number;
  payAmount: number;
  status: string;
  payUrl: string;
  note?: string;
  customerEmail?: string;
}

export function isBetaGatewayConfigured(): boolean {
  const { BETA_GATEWAY_URL, BETA_GATEWAY_API_KEY } = getEnv();
  return Boolean(BETA_GATEWAY_URL && BETA_GATEWAY_API_KEY);
}

export async function createBetaPaymentOrder(params: {
  amount: number;
  customerEmail: string;
  note: string;
}): Promise<BetaOrder> {
  const { BETA_GATEWAY_URL, BETA_GATEWAY_API_KEY } = getEnv();
  if (!BETA_GATEWAY_URL || !BETA_GATEWAY_API_KEY) {
    throw new Error("Beta Payment Gateway is not configured (BETA_GATEWAY_URL / BETA_GATEWAY_API_KEY)");
  }

  const res = await fetch(`${BETA_GATEWAY_URL}/api/v1/payments/create`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${BETA_GATEWAY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amount,
      customerEmail: params.customerEmail,
      note: params.note,
    }),
  });

  const data = (await res.json()) as { success?: boolean; order?: BetaOrder; error?: string };
  if (!res.ok || !data.success || !data.order) {
    throw new Error(data.error || "Failed to create payment order");
  }
  return data.order;
}

export async function checkBetaPaymentStatus(orderId: string): Promise<{
  verified: boolean;
  order: BetaOrder;
}> {
  const { BETA_GATEWAY_URL, BETA_GATEWAY_API_KEY } = getEnv();
  if (!BETA_GATEWAY_URL || !BETA_GATEWAY_API_KEY) {
    throw new Error("Beta Payment Gateway is not configured");
  }

  const res = await fetch(`${BETA_GATEWAY_URL}/api/v1/payments/${encodeURIComponent(orderId)}`, {
    headers: {
      Authorization: `Bearer ${BETA_GATEWAY_API_KEY}`,
    },
    cache: "no-store",
  });

  const data = (await res.json()) as {
    success?: boolean;
    verified?: boolean;
    order?: BetaOrder;
    error?: string;
  };
  if (!res.ok || !data.success || !data.order) {
    throw new Error(data.error || "Failed to verify payment status");
  }
  return { verified: Boolean(data.verified), order: data.order };
}

export function verifyBetaWebhookSignature(orderId: string, signatureHeader: string | null): boolean {
  const { BETA_GATEWAY_API_KEY } = getEnv();
  if (!BETA_GATEWAY_API_KEY || !signatureHeader || !orderId) return false;
  const expected = crypto.createHmac("sha256", BETA_GATEWAY_API_KEY).update(orderId).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
