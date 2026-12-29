"use client";

import { FlameIcon } from "lucide-react";
import type * as React from "react";
import { ProductCard } from "@/components/storefront/product-card";
import type { MenuProduct } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

type PopularItemsProps = {
  products: MenuProduct[];
  onAdd: (product: MenuProduct) => void;
  className?: string;
  action?: React.ReactNode;
};

export function PopularItems({
  products,
  onAdd,
  className,
  action,
}: PopularItemsProps) {
  return (
    <section
      id="popular"
      className={cn("w-full scroll-mt-36", className)}
      aria-labelledby="popular-heading"
    >
      <div className="mb-5 flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2
            id="popular-heading"
            className="inline-flex items-center gap-2 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl"
          >
            Popular Items
            <FlameIcon className="size-5 text-primary sm:size-6" aria-hidden />
          </h2>
          <p className="text-sm text-muted-foreground">
            Most ordered right now.
          </p>
        </div>
        {action}
      </div>

      {products.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No popular items yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={onAdd} />
          ))}
        </div>
      )}
    </section>
  );
}
