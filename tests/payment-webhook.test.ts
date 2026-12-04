import crypto from "crypto";
import { describe, it, expect, beforeEach } from "vitest";
import { verifyBetaWebhookSignature } from "@/lib/payments/betaGateway";

describe("Beta Payment Gateway Webhook Signature", () => {
  beforeEach(() => {
    process.env.BETA_GATEWAY_API_KEY = "test_secret_api_key_123";
  });

  it("accepts valid HMAC-SHA256 signature and rejects tampered signatures", () => {
    const orderId = "BBH_ORDER_9988";
    const validSig = crypto.createHmac("sha256", "test_secret_api_key_123").update(orderId).digest("hex");

    expect(verifyBetaWebhookSignature(orderId, validSig)).toBe(true);
    expect(verifyBetaWebhookSignature(orderId, "invalid_sig")).toBe(false);
    expect(verifyBetaWebhookSignature("OTHER_ORDER", validSig)).toBe(false);
  });
});
