import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/stripe";
import { getOrderByNumber, updatePaymentStatus } from "@/repositories/orders";

/**
 * Payment provider → ThinkFood webhook stub.
 * Keep this endpoint closed until a real provider signature check is wired.
 * verifyWebhookSignature currently always returns false.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature =
    request.headers.get("stripe-signature") ||
    request.headers.get("x-payment-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    // Stub always returns false — keep endpoint safe until provider is wired
    return NextResponse.json(
      { ok: false, error: "Invalid signature (stub)" },
      { status: 400 },
    );
  }

  let payload: { orderNumber?: string; status?: string };
  try {
    payload = JSON.parse(rawBody) as { orderNumber?: string; status?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON" },
      { status: 400 },
    );
  }

  if (!payload.orderNumber) {
    return NextResponse.json(
      { ok: false, error: "Missing orderNumber" },
      { status: 400 },
    );
  }

  const order = await getOrderByNumber(payload.orderNumber);
  if (!order) {
    return NextResponse.json(
      { ok: false, error: "Order not found" },
      { status: 404 },
    );
  }

  // Idempotent: already paid → success
  if (order.paymentStatus === "PAID") {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  if (payload.status === "paid") {
    await updatePaymentStatus(order.id, "PAID");
  }

  return NextResponse.json({ ok: true });
}
