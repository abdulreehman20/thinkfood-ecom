"use server";

import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { siteConfig } from "@/config/site";
import {
  type AppOrderStatus,
  canTransitionOrderStatus,
} from "@/constants/order-status";
import {
  type AppPaymentStatus,
  canTransitionPaymentStatus,
} from "@/constants/payment-status";
import { type ActionResult, fail, ok } from "@/lib/action-result";
import {
  type AuthUser,
  isVerifiedForSensitiveActions,
  requireAdmin,
  requireUser,
} from "@/lib/auth";
import { computeOrderTotals } from "@/lib/utils/order-pricing";
import { getDeliveryAreaById } from "@/repositories/delivery";
import { notifyAdmins } from "@/repositories/notifications";
import {
  createOrder,
  getOrderById,
  getTodayOrderMetrics,
  getUserOrderByNumber,
  listOrders,
  listUserOrders,
  updateOrderStatus,
  updatePaymentStatus,
} from "@/repositories/orders";
import { getProductById } from "@/repositories/products";
import { getTaxPercent } from "@/repositories/settings";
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
  revalidatePath("/checkout");
}

export async function listOrdersAction(raw: unknown) {
  await requireAdmin();
  const parsed = orderListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) return fail("Invalid query");
  const status =
    parsed.data.status === "all" ? "all" : (parsed.data.status as OrderStatus);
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

export async function listMyOrdersAction() {
  const session = await requireUser();
  return ok(await listUserOrders(session.user.id));
}

export async function getMyOrderAction(orderNumber: string) {
  const session = await requireUser();
  const order = await getUserOrderByNumber(session.user.id, orderNumber);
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

    const email = parsed.data.customerEmail?.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail("Invalid email address");
    }

    if (parsed.data.fulfillmentType === "DELIVERY") {
      if (!parsed.data.deliveryAreaId) return fail("Select a delivery area");
      if (!parsed.data.landmark?.trim())
        return fail("Nearest landmark is required");
    }

    const lineItems = [];
    const pricingLines = [];

    for (const item of parsed.data.items) {
      const product = await getProductById(item.productId);
      if (!product || !product.isActive) {
        return fail(`Product unavailable: ${item.productId}`);
      }
      const hasDiscount =
        typeof product.discountPercent === "number" &&
        product.discountPercent > 0;
      const unitPrice = hasDiscount ? product.salePrice : product.price;
      const original = product.price;
      const lineTotal = unitPrice * item.quantity;
      pricingLines.push({
        unitPrice,
        originalUnitPrice: original,
        quantity: item.quantity,
      });
      lineItems.push({
        productId: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
        specialInstructions: item.specialInstructions,
      });
    }

    const taxPercent = await getTaxPercent();
    let deliveryFee = 0;
    let deliveryAreaId: string | null = null;
    let deliveryAreaName: string | null = null;
    let shippingAddress = parsed.data.shippingAddress.trim();

    if (parsed.data.fulfillmentType === "DELIVERY") {
      const areaId = parsed.data.deliveryAreaId;
      if (!areaId) return fail("Select a delivery area");
      const area = await getDeliveryAreaById(areaId);
      if (!area) return fail("Delivery area is unavailable");
      deliveryFee = area.fee;
      deliveryAreaId = area.id;
      deliveryAreaName = area.name;
    } else {
      shippingAddress = `${siteConfig.address}, ${siteConfig.city}`;
    }

    const totals = computeOrderTotals(
      pricingLines,
      parsed.data.fulfillmentType,
      { taxPercent, deliveryFee },
    );

    const order = await createOrder({
      user: { connect: { id: user.id } },
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      customerEmail: email || null,
      shippingAddress,
      landmark:
        parsed.data.fulfillmentType === "PICKUP"
          ? parsed.data.landmark?.trim() || "Pickup"
          : (parsed.data.landmark?.trim() ?? ""),
      deliveryInstructions: parsed.data.deliveryInstructions?.trim() || null,
      paymentType: parsed.data.paymentType,
      paymentStatus: "PENDING",
      status: "PLACED",
      fulfillmentType: parsed.data.fulfillmentType,
      deliveryArea: deliveryAreaId
        ? { connect: { id: deliveryAreaId } }
        : undefined,
      deliveryAreaName,
      subtotal: totals.listSubtotal,
      discountTotal: totals.discountTotal,
      taxTotal: totals.taxTotal,
      deliveryFee: totals.deliveryFee,
      total: totals.grandTotal,
      items: {
        create: lineItems,
      },
    });

    await notifyAdmins({
      type: "order",
      title: "New order placed",
      body: `Order #${order.orderNumber} from ${parsed.data.customerName} needs attention.`,
      href: "/admin/orders",
    });

    revalidateOrders();
    return ok({ orderId: order.id, orderNumber: order.orderNumber });
  } catch (error) {
    console.error("[orders] placeOrder", error);
    return fail(error instanceof Error ? error.message : "Place order failed");
  }
}
