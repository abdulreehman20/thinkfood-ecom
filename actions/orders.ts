"use server";

import { revalidatePath } from "next/cache";
import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import {
  isVerifiedForSensitiveActions,
  requireAdmin,
  requireUser,
  type AuthUser,
} from "@/lib/auth";
import {
  canTransitionOrderStatus,
  type AppOrderStatus,
} from "@/constants/order-status";
import {
  canTransitionPaymentStatus,
  type AppPaymentStatus,
} from "@/constants/payment-status";
import { computeSalePrice } from "@/lib/utils/money";
import {
  createOrder,
  getOrderById,
  getTodayOrderMetrics,
  listOrders,
  updateOrderStatus,
  updatePaymentStatus,
} from "@/repositories/orders";
import { getProductById } from "@/repositories/products";
import {
  orderListQuerySchema,
  placeOrderSchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
} from "@/validations/order";

function revalidateOrders() {
  revalidatePath("/admin/orders");
  revalidatePath("/admin/dashboard");
  revalidatePath("/history");
}

export async function listOrdersAction(raw: unknown) {
  await requireAdmin();
  const parsed = orderListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) return fail("Invalid query");
  const status =
    parsed.data.status === "all"
      ? "all"
      : (parsed.data.status as OrderStatus);
  const data = await listOrders({
    ...parsed.data,
    status,
  });
  return ok(data);
}

export async function getOrderAction(id: string) {
  await requireAdmin();
  const order = await getOrderById(id);
  if (!order) return fail("Order not found");
  return ok(order);
}

export async function getTodayOrderMetricsAction() {
  await requireAdmin();
  return ok(await getTodayOrderMetrics());
}

export async function updateOrderStatusAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const parsed = updateOrderStatusSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid status update");

    const order = await getOrderById(parsed.data.orderId);
    if (!order) return fail("Order not found");

    if (
      !canTransitionOrderStatus(
        order.status as AppOrderStatus,
        parsed.data.status as AppOrderStatus,
      )
    ) {
      return fail(
        `Cannot change status from ${order.status} to ${parsed.data.status}`,
      );
    }

    const updated = await updateOrderStatus(
      order.id,
      parsed.data.status as OrderStatus,
    );
    revalidateOrders();
    return ok({ id: updated.id });
  } catch (error) {
    console.error("[orders] updateStatus", error);
    return fail(error instanceof Error ? error.message : "Update failed");
  }
}

export async function updatePaymentStatusAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const parsed = updatePaymentStatusSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid payment update");

    const order = await getOrderById(parsed.data.orderId);
    if (!order) return fail("Order not found");

    if (
      !canTransitionPaymentStatus(
        order.paymentStatus as AppPaymentStatus,
        parsed.data.paymentStatus as AppPaymentStatus,
      )
    ) {
      return fail(
        `Cannot change payment from ${order.paymentStatus} to ${parsed.data.paymentStatus}`,
      );
    }

    const updated = await updatePaymentStatus(
      order.id,
      parsed.data.paymentStatus as PaymentStatus,
    );
    revalidateOrders();
    return ok({ id: updated.id });
  } catch (error) {
    console.error("[orders] updatePayment", error);
    return fail(error instanceof Error ? error.message : "Update failed");
  }
}

export async function placeOrderAction(
  raw: unknown,
): Promise<ActionResult<{ orderId: string; orderNumber: string }>> {
  try {
    const session = await requireUser();
    const user = session.user as AuthUser;
    if (!isVerifiedForSensitiveActions(user)) {
      return fail("Verify your email or phone before placing an order");
    }

    const parsed = placeOrderSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid order");

    const lineItems = [];
    let subtotal = 0;
    let discountTotal = 0;

    for (const item of parsed.data.items) {
      const product = await getProductById(item.productId);
      if (!product || !product.isActive) {
        return fail(`Product unavailable: ${item.productId}`);
      }
      const unitPrice = product.salePrice;
      const original = product.price;
      const lineTotal = unitPrice * item.quantity;
      subtotal += original * item.quantity;
      discountTotal += (original - unitPrice) * item.quantity;
      lineItems.push({
        productId: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
        specialInstructions: item.specialInstructions,
      });
      void computeSalePrice;
    }

    const taxTotal = Math.round(subtotal * 0.15);
    const deliveryFee =
      parsed.data.fulfillmentType === "DELIVERY" ? 180 : 0;
    const total = subtotal - discountTotal + taxTotal + deliveryFee;

    const order = await createOrder({
      user: { connect: { id: user.id } },
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      shippingAddress: parsed.data.shippingAddress,
      paymentType: parsed.data.paymentType,
      paymentStatus: "PENDING",
      status: "PLACED",
      fulfillmentType: parsed.data.fulfillmentType,
      subtotal,
      discountTotal,
      taxTotal,
      deliveryFee,
      total,
      items: {
        create: lineItems,
      },
    });

    revalidateOrders();
    return ok({ orderId: order.id, orderNumber: order.orderNumber });
  } catch (error) {
    console.error("[orders] placeOrder", error);
    return fail(error instanceof Error ? error.message : "Place order failed");
  }
}
