"use server";

import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { siteAddress } from "@/config/site";
import {
  type AppOrderStatus,
  canTransitionOrderStatus,
  ORDER_STATUS_LABEL,
} from "@/constants/order-status";
import {
  type AppPaymentStatus,
  canTransitionPaymentStatus,
  PAYMENT_STATUS_LABEL,
} from "@/constants/payment-status";
import {
  type ActionResult,
  fail,
  failFrom,
  invalid,
  ok,
} from "@/lib/action-result";
import { type AuthUser, requireAdmin, requireUser } from "@/lib/auth";
import { formatDisplayName } from "@/lib/format-display-name";
import { consumeRateLimit } from "@/lib/rate-limit";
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
import { getRestaurantOpen, getTaxPercent } from "@/repositories/settings";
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
  if (!parsed.success) return invalid(parsed.error);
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
    if (!parsed.success) return invalid(parsed.error);

    const order = await getOrderById(parsed.data.orderId);
    if (!order) return fail("Order not found");

    if (
      !canTransitionOrderStatus(
        order.status as AppOrderStatus,
        parsed.data.status as AppOrderStatus,
      )
    ) {
      return fail(
        `An order that is ${ORDER_STATUS_LABEL[order.status as AppOrderStatus]} cannot be changed to ${ORDER_STATUS_LABEL[parsed.data.status]}.`,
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
    return failFrom(
      error,
      "The order status could not be updated. Please try again.",
    );
  }
}

export async function updatePaymentStatusAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const parsed = updatePaymentStatusSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);

    const order = await getOrderById(parsed.data.orderId);
    if (!order) return fail("Order not found");

    if (
      !canTransitionPaymentStatus(
        order.paymentStatus as AppPaymentStatus,
        parsed.data.paymentStatus as AppPaymentStatus,
      )
    ) {
      return fail(
        `A payment that is ${PAYMENT_STATUS_LABEL[order.paymentStatus as AppPaymentStatus]} cannot be changed to ${PAYMENT_STATUS_LABEL[parsed.data.paymentStatus]}.`,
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
    return failFrom(
      error,
      "The payment status could not be updated. Please try again.",
    );
  }
}

export async function placeOrderAction(
  raw: unknown,
): Promise<ActionResult<{ orderId: string; orderNumber: string }>> {
  try {
    const session = await requireUser();
    const user = session.user as AuthUser;
    const limited = consumeRateLimit(
      `place-order:${user.id}`,
      20,
      10 * 60 * 1000,
    );
    if (!limited.ok) {
      return fail("Too many orders. Please try again later.");
    }

    if (!(await getRestaurantOpen())) {
      return fail(
        "The restaurant is closed right now. Please try again when we reopen.",
      );
    }

    const parsed = placeOrderSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);

    const email = parsed.data.customerEmail?.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail("Enter a valid email address, like name@example.com.");
    }

    if (parsed.data.fulfillmentType === "DELIVERY") {
      if (!parsed.data.deliveryAreaId) return fail("Select a delivery area.");
      if (!parsed.data.landmark?.trim())
        return fail("Nearest landmark is required for delivery.");
    }

    const lineItems = [];
    const pricingLines = [];

    for (const item of parsed.data.items) {
      const product = await getProductById(item.productId);
      if (!product || !product.isActive) {
        return fail(
          product
            ? `${formatDisplayName(product.name)} is no longer available. Remove it from your cart to continue.`
            : "An item in your cart is no longer available. Remove it to continue.",
        );
      }
      const needsSize = product.sizes.length > 0;
      if (needsSize && !(item.size && product.sizes.includes(item.size))) {
        return fail(
          `Choose an available size for ${formatDisplayName(product.name)}.`,
        );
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
        name: formatDisplayName(product.name),
        imageUrl: product.imageUrl,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
        size: needsSize ? item.size : null,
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
      if (!areaId) return fail("Select a delivery area.");
      const area = await getDeliveryAreaById(areaId);
      if (!area)
        return fail("We no longer deliver to that area. Choose another one.");
      deliveryFee = area.fee;
      deliveryAreaId = area.id;
      deliveryAreaName = area.name;
    } else {
      shippingAddress = siteAddress();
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
      title: "New order",
      body: `Order #${order.orderNumber} from ${parsed.data.customerName} needs attention.`,
      href: `/admin/orders?order=${encodeURIComponent(order.orderNumber)}`,
    });

    revalidateOrders();
    return ok({ orderId: order.id, orderNumber: order.orderNumber });
  } catch (error) {
    console.error("[orders] placeOrder", error);
    return failFrom(error, "Your order could not be placed. Please try again.");
  }
}
