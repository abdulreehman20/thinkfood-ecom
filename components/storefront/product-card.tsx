"use client";

import { FlameIcon, PlusIcon } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import type { MenuProduct } from "@/lib/dummy/menu";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: MenuProduct;
  onAdd: (product: MenuProduct) => void;
  className?: string;
};

function discountPercent(price: number, originalPrice: number) {
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function ProductCard({ product, onAdd, className }: ProductCardProps) {
  const originalPrice = product.originalPrice;
  const hasDiscount =
    typeof originalPrice === "number" && originalPrice > product.price;

  return (
    <article className={cn("group flex flex-col gap-2.5", className)}>
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-muted">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />

        {hasDiscount ? (
          <span className="absolute top-2 left-2 rounded-md bg-primary px-1.5 py-0.5 font-heading text-[10px] font-extrabold uppercase text-primary-foreground">
            {discountPercent(product.price, originalPrice)}% OFF
          </span>
        ) : null}

        {product.spicy ? (
          <span
            className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-background/95 text-destructive shadow-sm"
            title="Spicy"
          >
            <FlameIcon className="size-3.5" aria-hidden />
            <span className="sr-only">Spicy</span>
          </span>
        ) : null}

        <Button
          type="button"
          size="icon"
          className="absolute right-2 bottom-2 size-9 rounded-full bg-brand-black text-primary shadow-md hover:bg-brand-black/90 hover:text-primary"
          aria-label={`Add ${product.name}`}
          onClick={() => onAdd(product)}
        >
          <PlusIcon className="size-4" />
        </Button>
      </div>

      <div className="flex flex-col gap-1 px-0.5">
        <h3 className="line-clamp-1 font-heading text-sm font-extrabold uppercase tracking-wide text-foreground">
          {product.name}
        </h3>
        <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-sm">
          {hasDiscount ? (
            <>
              <span className="text-xs text-muted-foreground">From</span>
              <span className="text-xs text-muted-foreground line-through">
                {formatRs(originalPrice)}
              </span>
              <span className="font-bold text-foreground">
                {formatRs(product.price)}
              </span>
            </>
          ) : (
            <span className="font-bold text-foreground">
              {formatRs(product.price)}
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
