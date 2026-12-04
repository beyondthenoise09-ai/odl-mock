import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/session";
import { createBetaPaymentOrder, isBetaGatewayConfigured } from "@/lib/payments/betaGateway";
import { getEnv } from "@/lib/env";

export async function POST() {
  try {
    const auth = await requireAuth();
    if (!isBetaGatewayConfigured()) {
      return fail(
        "PAYMENT_NOT_CONFIGURED",
        "Payment gateway is not configured yet. Please contact admin for manual Premium activation.",
        503
      );
    }

    const { websiteSettings, paymentOrders } = await collections();
    const site = await websiteSettings.findOne({ _id: "site" });
    const env = getEnv();
    const amount = site?.premiumPriceInr ?? env.PREMIUM_PLAN_PRICE_INR;
    const planDays = site?.premiumDurationDays ?? env.PREMIUM_PLAN_DAYS;

    const order = await createBetaPaymentOrder({
      amount,
      customerEmail: auth.user.email,
      note: `ODL MOCK Premium (${planDays} days) - ${auth.user._id.toHexString()}`,
    });

    await paymentOrders.insertOne({
      userId: auth.user._id,
      orderId: order.orderId,
      amount: order.amount,
      payAmount: order.payAmount,
      payUrl: order.payUrl,
      status: "PENDING",
      planDays,
      createdAt: new Date(),
      paidAt: null,
    });

    return ok({
      orderId: order.orderId,
      amount: order.amount,
      payAmount: order.payAmount,
      payUrl: order.payUrl,
      planDays,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
