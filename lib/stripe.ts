/**
 * Payment provider stub (Stripe / JazzCash later).
 * No live charges in this pass.
 */

export type CheckoutSessionInput = {
  orderId: string;
  orderNumber: string;
  amount: number;
  customerEmail?: string | null;
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutSessionResult = {
  provider: "stub";
  checkoutUrl: string;
  externalId: string;
};

export async function createCheckoutSession(
  input: CheckoutSessionInput,
): Promise<CheckoutSessionResult> {
  // Stub: pretend a hosted checkout URL
  const externalId = `stub_${input.orderId}`;
  const checkoutUrl = `${input.successUrl}${input.successUrl.includes("?") ? "&" : "?"}payment=stub&order=${encodeURIComponent(input.orderNumber)}`;
  console.info("[payments] stub checkout session", {
    orderId: input.orderId,
    amount: input.amount,
  });
  return {
    provider: "stub",
    checkoutUrl,
    externalId,
  };
}

export function verifyWebhookSignature(
  _rawBody: string,
  _signature: string | null,
): boolean {
  // TODO: verify provider signature before trusting payload
  return false;
}
