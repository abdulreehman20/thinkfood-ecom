"use server";

import { fail, ok, type ActionResult } from "@/lib/action-result";
import {
  isVerifiedForSensitiveActions,
  requireUser,
  type AuthUser,
} from "@/lib/auth";
import { createCheckoutSession } from "@/lib/stripe";
import { getOrderById } from "@/repositories/orders";

/**
 * Start online checkout for an existing order (stub provider).
 * Webhook confirmation lives in app/api/webhooks/payments.
 */
export async function startCheckoutAction(
  orderId: string,
): Promise<ActionResult<{ checkoutUrl: string }>> {
  try {
    const session = await requireUser();
    const user = session.user as AuthUser;
    if (!isVerifiedForSensitiveActions(user)) {
      return fail("Verify your email or phone before paying");
    }

    const order = await getOrderById(orderId);
    if (!order) return fail("Order not found");
    if (order.userId !== user.id && user.role !== "ADMIN") {
      console.error("[payments] ownership denied", user.id, orderId);
      return fail("Forbidden");
    }
    if (order.paymentType !== "ONLINE") {
      return fail("Order is not an online payment order");
    }
    if (order.paymentStatus === "PAID") {
      return fail("Order already paid");
    }

    const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const result = await createCheckoutSession({
      orderId: order.id,
      orderNumber: order.orderNumber,
      amount: order.total,
      customerEmail: user.email,
      successUrl: `${base}/history?paid=1`,
      cancelUrl: `${base}/checkout?canceled=1`,
    });

    return ok({ checkoutUrl: result.checkoutUrl });
  } catch (error) {
    console.error("[payments] startCheckout", error);
    return fail(error instanceof Error ? error.message : "Checkout failed");
  }
}
