"use client";

import { PlusIcon } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import type { MenuProduct } from "@/lib/catalog/types";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type CatalogProductCardProps = {
  product: MenuProduct;
  onAdd: (product: MenuProduct) => void;
  className?: string;
};

function discountPercent(product: MenuProduct) {
  if (
    typeof product.originalPrice !== "number" ||
    product.originalPrice <= product.price
  ) {
    return null;
  }
  return Math.round((1 - product.price / product.originalPrice) * 100);
}

export function CatalogProductCard({
  product,
  onAdd,
  className,
}: CatalogProductCardProps) {
  const originalPrice = product.originalPrice;
  const hasDiscount =
    typeof originalPrice === "number" && originalPrice > product.price;
  const off = discountPercent(product);

  return (
    <article
      className={cn(
        "flex min-h-[8.5rem] overflow-hidden rounded-2xl border border-border bg-white shadow-sm",
        className,
      )}
    >
      <button
        type="button"
        className="flex min-w-0 flex-1 flex-col justify-between p-3.5 text-left sm:p-4"
        onClick={() => onAdd(product)}
      >
        <h3 className="font-heading text-sm font-extrabold tracking-wide sm:text-[0.95rem]">
          {product.name}
        </h3>
        <span className="mt-3 inline-flex flex-wrap items-baseline gap-1.5 text-sm">
          {hasDiscount ? (
            <>
              <span className="text-muted-foreground line-through">
                {formatRs(originalPrice)}
              </span>
              <span className="font-bold">{formatRs(product.price)}</span>
            </>
          ) : (
            <span className="font-bold">{formatRs(product.price)}</span>
          )}
        </span>
      </button>
      <button
        type="button"
        className="relative m-2 size-[7.25rem] shrink-0 overflow-hidden rounded-xl bg-muted sm:size-32"
        onClick={() => onAdd(product)}
        aria-label={`View ${product.name}`}
      >
        <ProductImage src={product.image} alt={product.name} sizes="128px" />
        {off ? (
          <span className="absolute top-1.5 right-1.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-brand-black">
            {off}% OFF
          </span>
        ) : null}
        <span className="absolute right-1.5 bottom-1.5 flex size-7 items-center justify-center rounded-full bg-brand-black text-white shadow-sm">
          <PlusIcon className="size-3.5" />
        </span>
      </button>
    </article>
  );
}
