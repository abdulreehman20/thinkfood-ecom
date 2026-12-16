"use client";

import { FlameIcon } from "lucide-react";
import { ProductCard } from "@/components/storefront/product-card";
import type { MenuProduct } from "@/lib/dummy/menu";
import { cn } from "@/lib/utils";

type PopularItemsProps = {
  products: MenuProduct[];
  onAdd: (product: MenuProduct) => void;
  className?: string;
};

export function PopularItems({
  products,
  onAdd,
  className,
}: PopularItemsProps) {
  return (
    <section
      id="popular"
      className={cn("w-full scroll-mt-36", className)}
      aria-labelledby="popular-heading"
    >
      <div className="mb-5 flex flex-col gap-1">
        <h2
          id="popular-heading"
          className="inline-flex items-center gap-2 font-heading text-2xl font-extrabold uppercase tracking-tight sm:text-3xl"
        >
          Popular Items
          <FlameIcon className="size-5 text-primary sm:size-6" aria-hidden />
        </h2>
        <p className="text-sm text-muted-foreground">Most ordered right now.</p>
      </div>

      {products.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No popular items match your search.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={onAdd} />
          ))}
        </div>
      )}
    </section>
  );
}
