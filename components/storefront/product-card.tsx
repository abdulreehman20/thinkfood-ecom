"use client";

import { FlameIcon } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import type { MenuProduct } from "@/lib/catalog/types";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: MenuProduct;
  onAdd: (product: MenuProduct) => void;
  className?: string;
};

export function ProductCard({ product, onAdd, className }: ProductCardProps) {
  const originalPrice = product.originalPrice;
  const hasDiscount =
    typeof originalPrice === "number" && originalPrice > product.price;

  return (
    <article className={cn("group", className)}>
      <button
        type="button"
        className="relative block aspect-square w-full overflow-hidden rounded-xl bg-brand-black text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        onClick={() => onAdd(product)}
        aria-label={`View ${product.name}`}
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="transition-transform duration-300 group-hover:scale-[1.04]"
          sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
        />
        <div className="absolute inset-0 bg-linear-to-t from-brand-black/55 via-transparent to-brand-black/35" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
          <h3 className="line-clamp-2 min-w-0 flex-1 font-heading text-xs font-extrabold tracking-wide text-white drop-shadow sm:text-sm">
            {product.name}
          </h3>
          {product.discountLabel ? (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-brand-black">
              {product.discountLabel}
            </span>
          ) : product.spicy ? (
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/90 text-destructive">
              <FlameIcon className="size-3" aria-hidden />
              <span className="sr-only">Spicy</span>
            </span>
          ) : null}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex justify-end p-2.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[11px] shadow-sm">
            {hasDiscount ? (
              <>
                <span className="text-muted-foreground line-through">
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
          </span>
        </div>
      </button>
    </article>
  );
}
