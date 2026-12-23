/** Shared order pricing — cart UI, checkout UI, and placeOrderAction must match. */

export const DEFAULT_TAX_PERCENT = 15;

export type PricingLine = {
  /** Sellable unit price (after product discount). */
  unitPrice: number;
  /** List/unit price before product discount; defaults to unitPrice. */
  originalUnitPrice?: number;
  quantity: number;
};

export type OrderTotals = {
  /** Sum of list prices × qty (before item discounts). */
  listSubtotal: number;
  /** Sum of sellable prices × qty (after item discounts). Shown as "Total" in UI. */
  itemsSubtotal: number;
  /** listSubtotal − itemsSubtotal */
  discountTotal: number;
  taxPercent: number;
  /** taxPercent of itemsSubtotal (tax on discounted items). */
  taxTotal: number;
  deliveryFee: number;
  grandTotal: number;
};

/**
 * Tax is calculated on the discounted items subtotal.
 * Grand total = itemsSubtotal + tax + delivery (delivery only for DELIVERY).
 */
export function computeOrderTotals(
  lines: PricingLine[],
  fulfillmentType: "DELIVERY" | "PICKUP" = "DELIVERY",
  options?: { taxPercent?: number; deliveryFee?: number },
): OrderTotals {
  let listSubtotal = 0;
  let itemsSubtotal = 0;

  for (const line of lines) {
    const qty = Math.max(0, Math.round(line.quantity));
    const unit = Math.max(0, Math.round(line.unitPrice));
    const original = Math.max(
      0,
      Math.round(line.originalUnitPrice ?? line.unitPrice),
    );
    listSubtotal += original * qty;
    itemsSubtotal += unit * qty;
  }

  const discountTotal = Math.max(0, listSubtotal - itemsSubtotal);
  const taxPercent = Math.min(
    100,
    Math.max(0, Math.round(options?.taxPercent ?? DEFAULT_TAX_PERCENT)),
  );
  const taxTotal = Math.round(itemsSubtotal * (taxPercent / 100));
  const deliveryFee =
    fulfillmentType === "DELIVERY"
      ? Math.max(0, Math.round(options?.deliveryFee ?? 0))
      : 0;
  const grandTotal = itemsSubtotal + taxTotal + deliveryFee;

  return {
    listSubtotal,
    itemsSubtotal,
    discountTotal,
    taxPercent,
    taxTotal,
    deliveryFee,
    grandTotal,
  };
}

/** Current Asia/Karachi clock for cart copy. */
export function getKarachiClock(date = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  const dateLabel = `${get("month")} ${get("day")}, ${get("year")}`;
  const timeLabel =
    `${get("hour")}:${get("minute")} ${get("dayPeriod") || ""}`.trim();
  return { dateLabel, timeLabel };
}

/** Asia/Karachi estimate window for delivery copy. Time shown is the current Karachi clock. */
export function getDeliveryEstimate(minutesFrom = 30, minutesTo = 45) {
  const now = new Date();
  const clock = getKarachiClock(now);
  return {
    minutesFrom,
    minutesTo,
    dateLabel: clock.dateLabel,
    timeLabel: clock.timeLabel,
    eta: now,
  };
}

/** ponytail: tiny self-check so tax/delivery math cannot silently drift. */
export function assertOrderPricingSelfCheck() {
  const delivery = computeOrderTotals(
    [{ unitPrice: 100, originalUnitPrice: 120, quantity: 2 }],
    "DELIVERY",
    { taxPercent: 15, deliveryFee: 200 },
  );
  if (delivery.itemsSubtotal !== 200) throw new Error("itemsSubtotal");
  if (delivery.discountTotal !== 40) throw new Error("discountTotal");
  if (delivery.taxTotal !== 30) throw new Error("taxTotal");
  if (delivery.grandTotal !== 430) throw new Error("delivery grandTotal");

  const pickup = computeOrderTotals(
    [{ unitPrice: 100, quantity: 1 }],
    "PICKUP",
    { taxPercent: 10, deliveryFee: 200 },
  );
  if (pickup.deliveryFee !== 0) throw new Error("pickup fee");
  if (pickup.taxTotal !== 10) throw new Error("pickup tax");
  if (pickup.grandTotal !== 110) throw new Error("pickup grandTotal");

  const sample = new Date("2026-12-23T14:28:00.000Z");
  const clock = getKarachiClock(sample);
  if (clock.timeLabel !== "7:28 PM" && clock.timeLabel !== "7:28 pm") {
    throw new Error(`karachi clock ${clock.timeLabel}`);
  }
}
