"use client";

import type { CartLineItem } from "@/components/storefront/providers/cart-provider";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import type { OrderTotals } from "@/lib/utils/order-pricing";

type OrderSummaryProps = {
  totals: OrderTotals;
  className?: string;
};

export function OrderSummaryTotals({ totals, className }: OrderSummaryProps) {
  return (
    <div className={cn("flex flex-col gap-2 text-sm", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground">Total</span>
        <span className="font-semibold tabular-nums">
          {formatRs(totals.itemsSubtotal)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground">
          Tax ({totals.taxPercent}%)
        </span>
        <span className="font-semibold tabular-nums">
          {formatRs(totals.taxTotal)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground">Delivery Fee</span>
        <span className="font-semibold tabular-nums">
          {formatRs(totals.deliveryFee)}
        </span>
      </div>
      {totals.discountTotal > 0 ? (
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted-foreground">Discount</span>
          <span className="font-semibold tabular-nums text-emerald-700">
            − {formatRs(totals.discountTotal)}
          </span>
        </div>
      ) : null}
      <div className="mt-1 flex items-center justify-between gap-3 border-t border-border pt-3">
        <span className="font-heading text-sm font-extrabold uppercase">
          Grand Total
        </span>
        <span className="font-heading text-lg font-extrabold tabular-nums">
          {formatRs(totals.grandTotal)}
        </span>
      </div>
    </div>
  );
}

export function OrderSavingsBoard({
  discountTotal,
  className,
}: {
  discountTotal: number;
  className?: string;
}) {
  if (discountTotal <= 0) return null;
  return (
    <div
      className={cn(
        "rounded-2xl bg-brand-black px-4 py-3 text-white",
        className,
      )}
    >
      <p className="font-heading text-sm font-extrabold uppercase tracking-wide">
        You saved {formatRs(discountTotal)}
      </p>
      <p className="mt-0.5 text-xs text-white/70">
        Discount applied to this order.
      </p>
    </div>
  );
}

export function OrderLinePrice({
  unitPrice,
  originalUnitPrice,
  quantity = 1,
}: {
  unitPrice: number;
  originalUnitPrice?: number;
  quantity?: number;
}) {
  const hasDiscount =
    typeof originalUnitPrice === "number" && originalUnitPrice > unitPrice;
  const lineSale = unitPrice * quantity;
  const lineOriginal = (originalUnitPrice ?? unitPrice) * quantity;

  return (
    <span className="inline-flex flex-wrap items-baseline gap-1.5 text-sm">
      {hasDiscount ? (
        <>
          <span className="text-muted-foreground line-through">
            {formatRs(lineOriginal)}
          </span>
          <span className="font-bold tabular-nums">{formatRs(lineSale)}</span>
        </>
      ) : (
        <span className="font-bold tabular-nums">{formatRs(lineSale)}</span>
      )}
    </span>
  );
}

export function cartLinesForSummary(items: CartLineItem[]) {
  return items.map((item) => ({
    unitPrice: item.unitPrice,
    originalUnitPrice: item.originalUnitPrice,
    quantity: item.quantity,
  }));
}
