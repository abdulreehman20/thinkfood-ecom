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
        "flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm",
        className,
      )}
    >
      <button
        type="button"
        className="relative aspect-[4/3] w-full overflow-hidden bg-muted"
        onClick={() => onAdd(product)}
        aria-label={`View ${product.name}`}
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          fit="contain"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </button>
      <div className="flex min-w-0 flex-1 flex-col p-3">
        <button
          type="button"
          className="text-left"
          onClick={() => onAdd(product)}
        >
          <h3 className="font-heading text-sm font-extrabold tracking-wide">
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {product.description}
          </p>
        </button>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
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
