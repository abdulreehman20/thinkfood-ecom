"use client";

import { MinusIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import * as React from "react";
import { ProductImage } from "@/components/product-image";
import { useCart } from "@/components/storefront/providers/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { productSizeLabel } from "@/constants/product-sizes";
import type { MenuProduct } from "@/lib/catalog/types";
import { formatRs } from "@/lib/format-currency";

const INSTRUCTION_LIMIT = 120;

type ProductDetailDialogProps = {
  product: MenuProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ProductDetailDialog({
  product,
  open,
  onOpenChange,
}: ProductDetailDialogProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = React.useState(1);
  const [instructions, setInstructions] = React.useState("");
  const [size, setSize] = React.useState<string>();
  const [sizeMissing, setSizeMissing] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setQuantity(1);
      setInstructions("");
      setSize(undefined);
      setSizeMissing(false);
    }
  }, [open]);

  if (!product) return null;

  const total = product.price * quantity;
  const originalPrice = product.originalPrice;
  const hasDiscount =
    typeof originalPrice === "number" && originalPrice > product.price;

  function handleAdd() {
    if (!product) return;
    if (product.sizes.length > 0 && !size) {
      setSizeMissing(true);
      return;
    }
    addItem({
      product,
      quantity,
      size,
      instructions,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92svh] gap-0 overflow-hidden p-0 sm:max-w-md md:max-w-4xl"
      >
        <div className="grid max-h-[inherit] overflow-y-auto md:grid-cols-2 md:overflow-hidden">
          <div className="relative aspect-[4/3] bg-muted md:aspect-auto md:min-h-[28rem]">
            <ProductImage
              src={product.image}
              alt={product.name}
              sizes="(max-width: 768px) 100vw, 448px"
            />
          </div>

          <div className="flex flex-col gap-4 p-5 sm:p-6 md:max-h-[92svh] md:overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <DialogTitle className="font-heading text-xl font-extrabold tracking-wide">
                  {product.name}
                </DialogTitle>
                <div className="mt-2 flex flex-wrap items-baseline gap-2">
                  <p className="font-heading text-2xl font-extrabold">
                    {formatRs(product.price)}
                  </p>
                  {hasDiscount ? (
                    <p className="text-sm text-muted-foreground line-through">
                      {formatRs(originalPrice)}
                    </p>
                  ) : null}
                  {product.discountLabel ? (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-brand-black">
                      {product.discountLabel}
                    </span>
                  ) : null}
                </div>
              </div>
              <DialogClose
                render={
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    className="shrink-0 rounded-full"
                    aria-label="Close"
                  />
                }
              >
                <XIcon className="size-4" />
              </DialogClose>
            </div>

            {product.sizes.length > 0 ? (
              <fieldset
                aria-describedby={sizeMissing ? "size-error" : undefined}
              >
                <legend className="text-sm font-semibold">
                  Select size{" "}
                  <span className="font-normal text-muted-foreground">
                    (required)
                  </span>
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((option) => (
                    <label
                      key={option}
                      className="flex h-8 cursor-pointer items-center rounded-full border border-border px-3 text-xs font-semibold has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
                    >
                      <input
                        type="radio"
                        name="product-size"
                        value={option}
                        checked={size === option}
                        onChange={() => {
                          setSize(option);
                          setSizeMissing(false);
                        }}
                        className="sr-only"
                      />
                      {productSizeLabel(option)}
                    </label>
                  ))}
                </div>
                {sizeMissing ? (
                  <p
                    id="size-error"
                    role="alert"
                    className="mt-2 text-sm text-destructive"
                  >
                    Select a size to add this item to your cart.
                  </p>
                ) : null}
              </fieldset>
            ) : null}

            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </DialogDescription>

            <div className="mt-2 flex flex-col gap-2">
              <Label htmlFor="special-instructions" className="font-semibold">
                Special Instructions
              </Label>
              <div className="relative">
                <Textarea
                  id="special-instructions"
                  value={instructions}
                  maxLength={INSTRUCTION_LIMIT}
                  placeholder="Please enter instructions about this item"
                  className="min-h-24 rounded-2xl border border-border bg-background pb-7"
                  onChange={(event) => setInstructions(event.target.value)}
                />
                <span className="pointer-events-none absolute right-3 bottom-2 text-xs text-muted-foreground tabular-nums">
                  {instructions.length}/{INSTRUCTION_LIMIT}
                </span>
              </div>
            </div>

            <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex w-fit items-center gap-1 rounded-full bg-muted p-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full text-destructive"
                  aria-label={
                    quantity <= 1 ? "Remove item" : "Decrease quantity"
                  }
                  onClick={() => {
                    if (quantity <= 1) {
                      onOpenChange(false);
                      return;
                    }
                    setQuantity((q) => q - 1);
                  }}
                >
                  {quantity <= 1 ? (
                    <Trash2Icon className="size-4" />
                  ) : (
                    <MinusIcon className="size-4" />
                  )}
                </Button>
                <span className="min-w-8 text-center font-heading text-base font-bold tabular-nums">
                  {quantity}
                </span>
                <Button
                  type="button"
                  size="icon-sm"
                  className="rounded-full"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  <PlusIcon className="size-4" />
                </Button>
              </div>

              <Button
                type="button"
                size="lg"
                className="h-12 flex-1 py-3 font-heading text-sm font-extrabold sm:h-11 sm:max-w-[16rem] sm:py-0"
                onClick={handleAdd}
              >
                {formatRs(total)} | Add to Cart →
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
