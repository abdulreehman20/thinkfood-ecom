"use client";

import { PlusIcon } from "lucide-react";
import Image from "next/image";
import type { MenuProduct } from "@/lib/catalog/types";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type CatalogProductCardProps = {
  product: MenuProduct;
  onAdd: (product: MenuProduct) => void;
  className?: string;
};

export function CatalogProductCard({
  product,
  onAdd,
  className,
}: CatalogProductCardProps) {
  const originalPrice = product.originalPrice;
  const hasDiscount =
    typeof originalPrice === "number" && originalPrice > product.price;

  return (
    <article
      className={cn(
        "flex gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm",
        className,
      )}
    >
      <button
        type="button"
        className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-28"
        onClick={() => onAdd(product)}
        aria-label={`View ${product.name}`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized={product.image.startsWith("http")}
          className="object-cover"
          sizes="112px"
        />
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <button
          type="button"
          className="text-left"
          onClick={() => onAdd(product)}
        >
          <h3 className="font-heading text-sm font-extrabold uppercase tracking-wide">
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {product.description}
          </p>
        </button>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="inline-flex items-center gap-1.5 text-sm">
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
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-full bg-brand-black text-primary"
            aria-label={`View ${product.name}`}
            onClick={() => onAdd(product)}
          >
            <PlusIcon className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
