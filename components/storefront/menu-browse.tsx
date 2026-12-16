"use client";

import * as React from "react";
import { CategoryBanner } from "@/components/storefront/category-banner";
import { CategoryTabs } from "@/components/storefront/category-tabs";
import { MenuSearch } from "@/components/storefront/menu-search";
import { PopularItems } from "@/components/storefront/popular-items";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductDetailDialog } from "@/components/storefront/product-detail-dialog";
import {
  getPopularProducts,
  getProductsByCategory,
  type MenuProduct,
  matchesProductQuery,
  menuCategories,
  menuNavTabs,
} from "@/lib/dummy/menu";
import { cn } from "@/lib/utils";

type MenuBrowseProps = {
  className?: string;
};

export function MenuBrowse({ className }: MenuBrowseProps) {
  const [activeTab, setActiveTab] = React.useState(menuNavTabs[0].id);
  const [query, setQuery] = React.useState("");
  const [activeProduct, setActiveProduct] = React.useState<MenuProduct | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const scrollingToRef = React.useRef<string | null>(null);

  const popularProducts = getPopularProducts().filter((product) =>
    matchesProductQuery(product, query),
  );

  function openProduct(product: MenuProduct) {
    setActiveProduct(product);
    setDialogOpen(true);
  }

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    scrollingToRef.current = id;
    setActiveTab(id);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    window.setTimeout(() => {
      if (scrollingToRef.current === id) scrollingToRef.current = null;
    }, 800);
  }

  React.useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash || !menuNavTabs.some((tab) => tab.id === hash)) return;
    const el = document.getElementById(hash);
    if (!el) return;
    scrollingToRef.current = hash;
    setActiveTab(hash);
    window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    window.setTimeout(() => {
      if (scrollingToRef.current === hash) scrollingToRef.current = null;
    }, 800);
  }, []);

  React.useEffect(() => {
    const sectionIds = menuNavTabs.map((tab) => tab.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (scrollingToRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              b.intersectionRatio - a.intersectionRatio,
          );
        const top = visible[0]?.target.id;
        if (top) setActiveTab(top);
      },
      {
        // Account for sticky navbar + sticky tabs
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0, 0.15, 0.35],
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={cn(
        "mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8",
        className,
      )}
    >
      <div className="sticky top-[10vh] z-30 -mx-4 border-b border-border/60 bg-background/95 px-4 py-4 backdrop-blur supports-backdrop-filter:bg-background/85 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-col gap-6 rounded-3xl bg-muted/60 px-3 py-5 sm:gap-8 sm:px-5 sm:py-6">
          <CategoryTabs
            tabs={menuNavTabs}
            value={activeTab}
            onValueChange={scrollToSection}
          />
          <MenuSearch value={query} onChange={setQuery} />
        </div>
      </div>

      <div className="flex flex-col gap-12 pb-8 sm:gap-14">
        <PopularItems products={popularProducts} onAdd={openProduct} />

        {menuCategories.map((category) => {
          const products = getProductsByCategory(category.id).filter(
            (product) => matchesProductQuery(product, query),
          );

          return (
            <section
              key={category.id}
              id={category.id}
              className="scroll-mt-36"
              aria-labelledby={`${category.id}-heading`}
            >
              <CategoryBanner category={category} className="mb-6" />
              <span id={`${category.id}-heading`} className="sr-only">
                {category.label}
              </span>

              {products.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                  No {category.label.toLowerCase()} items match your search.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAdd={openProduct}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <ProductDetailDialog
        key={activeProduct?.id ?? "closed"}
        product={activeProduct}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </section>
  );
}
