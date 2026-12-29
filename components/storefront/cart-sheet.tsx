"use client";

import { MinusIcon, PlusIcon, ShoppingBagIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { ProductImage } from "@/components/product-image";
import {
  OrderLinePrice,
  OrderSavingsBoard,
  OrderSummaryTotals,
} from "@/components/storefront/order-summary";
import { useAuth } from "@/components/storefront/providers/auth-provider";
import { useCart } from "@/components/storefront/providers/cart-provider";
import { useFulfillment } from "@/components/storefront/providers/fulfillment-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { productSizeLabel } from "@/constants/product-sizes";
import { formatDisplayName } from "@/lib/format-display-name";
import { getDeliveryEstimate } from "@/lib/utils/order-pricing";

export function CartSheet() {
  const router = useRouter();
  const { isAuthenticated, setOpen: setAuthOpen } = useAuth();
  const {
    items,
    itemCount,
    totals,
    isOpen,
    setOpen,
    updateQuantity,
    removeItem,
  } = useCart();

  const { choice, setDialogOpen } = useFulfillment();
  const [estimate, setEstimate] = React.useState<ReturnType<
    typeof getDeliveryEstimate
  > | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    setEstimate(getDeliveryEstimate(30, 45));
    const timer = window.setInterval(() => {
      setEstimate(getDeliveryEstimate(30, 45));
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  function goAddMore() {
    setOpen(false);
    router.push("/");
  }

  function goCheckout() {
    if (!choice) {
      setDialogOpen(true);
      return;
    }
    if (!isAuthenticated) {
      setOpen(false);
      setAuthOpen(true);
      return;
    }
    setOpen(false);
    router.push("/checkout");
  }

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
        showCloseButton
      >
        <SheetHeader className="border-b border-border">
          <SheetTitle className="inline-flex items-center gap-2 font-heading text-lg font-extrabold">
            <ShoppingBagIcon className="size-5" />
            Your Cart
          </SheetTitle>
          <SheetDescription>
            {itemCount === 0
              ? "Your cart is empty. Add something delicious."
              : `${itemCount} item${itemCount === 1 ? "" : "s"} ready to checkout.`}
          </SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-muted">
                <ShoppingBagIcon className="size-6 text-muted-foreground" />
              </span>
              <p className="font-heading text-sm font-bold tracking-wide">
                Cart is empty
              </p>
              <p className="max-w-[16rem] text-sm text-muted-foreground">
                Browse popular items and tap + to start your order.
              </p>
              <Button
                className="mt-2 font-heading font-bold"
                onClick={goAddMore}
              >
                Continue browsing
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <ul className="flex flex-col gap-3">
                {items.map((item) => {
                  const decreaseIsRemove = item.quantity <= 1;
                  return (
                    <li
                      key={item.id}
                      className="flex gap-3 rounded-2xl border border-border/80 bg-card p-3"
                    >
                      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <ProductImage
                          src={item.image}
                          alt={formatDisplayName(item.name)}
                          sizes="64px"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-heading text-sm font-bold">
                            {formatDisplayName(item.name)}
                          </p>
                          <OrderLinePrice
                            unitPrice={item.unitPrice}
                            originalUnitPrice={item.originalUnitPrice}
                          />
                          {item.size ? (
                            <p className="mt-0.5 text-xs font-medium">
                              Size: {productSizeLabel(item.size)}
                            </p>
                          ) : null}
                          {item.instructions ? (
                            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                              Note: {item.instructions}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1 rounded-full bg-muted p-0.5">
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              className="rounded-full"
                              aria-label={
                                decreaseIsRemove
                                  ? `Remove ${formatDisplayName(item.name)}`
                                  : `Decrease ${formatDisplayName(item.name)} quantity`
                              }
                              onClick={() =>
                                decreaseIsRemove
                                  ? removeItem(item.id)
                                  : updateQuantity(item.id, item.quantity - 1)
                              }
                            >
                              {decreaseIsRemove ? (
                                <Trash2Icon className="size-3.5 text-destructive" />
                              ) : (
                                <MinusIcon className="size-3.5" />
                              )}
                            </Button>
                            <span className="min-w-6 text-center text-sm font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              className="rounded-full"
                              aria-label={`Increase ${formatDisplayName(item.name)} quantity`}
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                            >
                              <PlusIcon className="size-3.5" />
                            </Button>
                          </div>
                          <OrderLinePrice
                            unitPrice={item.unitPrice}
                            originalUnitPrice={item.originalUnitPrice}
                            quantity={item.quantity}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <Button
                type="button"
                variant="outline"
                className="h-11 w-full rounded-2xl border-dashed font-heading text-xs font-extrabold"
                onClick={goAddMore}
              >
                + Add more items
              </Button>

              <div className="rounded-2xl border border-border bg-card p-4">
                <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                  <p className="text-muted-foreground">
                    {choice?.type === "PICKUP"
                      ? "Pick-up"
                      : choice?.areaName
                        ? `Delivery · ${choice.areaName}`
                        : "Choose delivery or pickup"}
                  </p>
                  <button
                    type="button"
                    className="font-semibold underline-offset-2 hover:underline"
                    onClick={() => setDialogOpen(true)}
                  >
                    Change
                  </button>
                </div>
                <OrderSummaryTotals totals={totals} />
              </div>

              <OrderSavingsBoard discountTotal={totals.discountTotal} />
            </div>
          )}
        </div>

        {items.length > 0 ? (
          <SheetFooter className="border-t border-border">
            <Button
              size="lg"
              className="h-12 w-full font-heading text-sm font-extrabold"
              onClick={goCheckout}
            >
              Checkout →
            </Button>
            {estimate ? (
              <p className="text-center text-xs leading-relaxed text-muted-foreground">
                {choice?.type === "PICKUP" ? "Ready" : "Delivered"}{" "}
                approximately in {estimate.minutesFrom}–{estimate.minutesTo}{" "}
                minutes. Karachi time{" "}
                <span className="inline-flex rounded-full bg-muted px-2 py-0.5 font-medium text-foreground">
                  {estimate.dateLabel}
                </span>{" "}
                at{" "}
                <span className="inline-flex rounded-full bg-muted px-2 py-0.5 font-medium text-foreground">
                  {estimate.timeLabel}
                </span>
              </p>
            ) : null}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
