"use client";

import { MinusIcon, PlusIcon, ShoppingBagIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useCart } from "@/components/storefront/providers/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

export function CartSheet() {
  const {
    items,
    itemCount,
    subtotal,
    isOpen,
    setOpen,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="w-full gap-0 p-0 sm:max-w-md"
        showCloseButton
      >
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-heading text-lg font-extrabold uppercase">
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
              <p className="font-heading text-sm font-bold uppercase tracking-wide">
                Cart is empty
              </p>
              <p className="max-w-[16rem] text-sm text-muted-foreground">
                Browse popular items and tap + to start your order.
              </p>
              <Button
                className="mt-2 font-heading font-bold uppercase"
                onClick={() => setOpen(false)}
              >
                Continue browsing
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3 rounded-2xl border border-border/80 bg-card p-3"
                >
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-bold uppercase">
                          {item.name}
                        </p>
                        <p className="text-sm font-semibold text-foreground">
                          {formatRs(item.unitPrice)}
                        </p>
                        {item.instructions ? (
                          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                            Note: {item.instructions}
                          </p>
                        ) : null}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2Icon className="size-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-1 rounded-full bg-muted p-0.5">
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="rounded-full"
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                        >
                          <MinusIcon className="size-3.5" />
                        </Button>
                        <span className="min-w-6 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="rounded-full"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          <PlusIcon className="size-3.5" />
                        </Button>
                      </div>
                      <p
                        className={cn(
                          "text-sm font-bold tabular-nums",
                          "text-foreground",
                        )}
                      >
                        {formatRs(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <SheetFooter className="border-t border-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-heading text-base font-extrabold">
                {formatRs(subtotal)}
              </span>
            </div>
            <Button
              size="lg"
              className="h-11 w-full font-heading text-sm font-extrabold uppercase"
              disabled
              title="Checkout comes in a later step"
            >
              Checkout
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
