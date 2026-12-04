import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError } from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/session";
import { checkBetaPaymentStatus } from "@/lib/payments/betaGateway";
import { entitlementGrantor } from "@/lib/entitlements/service";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: { orderId: string } }) {
  try {
    const auth = await requireAuth();
    const { paymentOrders } = await collections();
    const order = await paymentOrders.findOne({
      orderId: context.params.orderId,
      userId: auth.user._id,
    });

    if (!order) {
      return fail("NOT_FOUND", "Payment order not found", 404);
    }

    if (order.status === "PAID") {
      return ok({ status: "PAID", verified: true, orderId: order.orderId });
    }

    const remote = await checkBetaPaymentStatus(order.orderId);
    if (remote.verified) {
      const now = new Date();
      const updated = await paymentOrders.findOneAndUpdate(
        { _id: order._id, status: { $ne: "PAID" } },
        { $set: { status: "PAID", paidAt: now } }
      );
      if (updated) {
        const expiresAt = new Date(now.getTime() + order.planDays * 86400 * 1000);
        await entitlementGrantor.grantEntitlement({
          userId: order.userId,
          startsAt: now,
          expiresAt,
          reason: `UPI Payment (${order.orderId})`,
          grantedBy: order.userId,
          paymentOrderId: order.orderId,
        });
      }
      return ok({ status: "PAID", verified: true, orderId: order.orderId });
    }

    return ok({ status: remote.order.status, verified: false, orderId: order.orderId });
  } catch (err) {
    return handleApiError(err);
  }
}
