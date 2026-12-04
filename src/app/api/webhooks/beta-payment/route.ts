import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, getClientIp } from "@/lib/api/response";
import { verifyBetaWebhookSignature } from "@/lib/payments/betaGateway";
import { entitlementGrantor } from "@/lib/entitlements/service";

export async function POST(req: Request) {
  try {
    const signature = req.headers.get("x-bbh-signature");
    const body = (await req.json()) as {
      event?: string;
      order?: { orderId?: string };
    };

    const orderId = body?.order?.orderId || "";
    if (!verifyBetaWebhookSignature(orderId, signature)) {
      return fail("INVALID_SIGNATURE", "Invalid webhook signature", 401);
    }

    if (body.event !== "payment.paid") {
      return ok({ ignored: true });
    }

    const { paymentOrders } = await collections();
    const now = new Date();
    const order = await paymentOrders.findOneAndUpdate(
      { orderId, status: { $ne: "PAID" } },
      { $set: { status: "PAID", paidAt: now } }
    );

    if (order) {
      const expiresAt = new Date(now.getTime() + order.planDays * 86400 * 1000);
      await entitlementGrantor.grantEntitlement({
        userId: order.userId,
        startsAt: now,
        expiresAt,
        reason: `UPI Webhook (${orderId})`,
        grantedBy: order.userId,
        paymentOrderId: orderId,
        ip: getClientIp(req),
      });
    }

    return ok({ processed: true, orderId });
  } catch (err) {
    return handleApiError(err);
  }
}
