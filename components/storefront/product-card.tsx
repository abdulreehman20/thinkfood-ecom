"use client";

import { FlameIcon, PlusIcon } from "lucide-react";
import Image from "next/image";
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
        className="relative block aspect-4/3 w-full overflow-hidden rounded-2xl bg-brand-black text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        onClick={() => onAdd(product)}
        aria-label={`View ${product.name}`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized={product.image.startsWith("http")}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        <div className="absolute inset-0 bg-linear-to-t from-brand-black/70 via-brand-black/15 to-brand-black/35" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <h3 className="line-clamp-2 max-w-[75%] font-heading text-sm font-extrabold uppercase tracking-wide text-white drop-shadow sm:text-base">
            {product.name}
          </h3>
          {product.spicy ? (
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/90 text-destructive">
              <FlameIcon className="size-3.5" aria-hidden />
              <span className="sr-only">Spicy</span>
            </span>
          ) : null}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
          <span
            className="flex size-9 items-center justify-center rounded-full bg-brand-black text-primary shadow-md ring-1 ring-white/20"
            aria-hidden
          >
            <PlusIcon className="size-4" />
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs shadow-sm">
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
