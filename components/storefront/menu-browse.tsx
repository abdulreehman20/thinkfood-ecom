"use client";

import * as React from "react";
import { CatalogProductCard } from "@/components/storefront/catalog-product-card";
import { CategoryBanner } from "@/components/storefront/category-banner";
import { CategoryTabs } from "@/components/storefront/category-tabs";
import { MenuSearch } from "@/components/storefront/menu-search";
import { PopularItems } from "@/components/storefront/popular-items";
import { ProductDetailDialog } from "@/components/storefront/product-detail-dialog";
import {
  buildMenuNavTabs,
  type MenuCategory,
  type MenuProduct,
  matchesProductQuery,
} from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

type MenuBrowseProps = {
  categories: MenuCategory[];
  products: MenuProduct[];
  popularProducts: MenuProduct[];
  className?: string;
};

export function MenuBrowse({
  categories,
  products,
  popularProducts: popularSource,
  className,
}: MenuBrowseProps) {
  const navTabs = React.useMemo(
    () => buildMenuNavTabs(categories),
    [categories],
  );
  const [activeTab, setActiveTab] = React.useState(
    () => navTabs[0]?.id ?? "popular",
  );
  const [query, setQuery] = React.useState("");
  const [activeProduct, setActiveProduct] = React.useState<MenuProduct | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const scrollingToRef = React.useRef<string | null>(null);

  const popularProducts = popularSource.filter((product) =>
    matchesProductQuery(product, query),
  );

  function openProduct(product: MenuProduct) {
    setActiveProduct(product);
    setDialogOpen(true);
  }

  function productsForCategory(category: MenuCategory) {
    return products.filter(
      (product) =>
        product.categoryId === category.dbId &&
        matchesProductQuery(product, query),
    );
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
    if (!hash || !navTabs.some((tab) => tab.id === hash)) return;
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
  }, [navTabs]);

  React.useEffect(() => {
    const sectionIds = navTabs.map((tab) => tab.id);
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
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0, 0.15, 0.35],
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [navTabs]);

  if (categories.length === 0 && products.length === 0) {
    return (
      <section
        className={cn(
          "mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8",
          className,
        )}
      >
        <p className="rounded-3xl border border-dashed border-border px-6 py-16 text-center text-sm text-muted-foreground">
          No menu items yet. Check back soon — our kitchen is getting ready.
        </p>
      </section>
    );
  }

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
            tabs={navTabs}
            value={activeTab}
            onValueChange={scrollToSection}
          />
          <MenuSearch value={query} onChange={setQuery} />
        </div>
      </div>

      <div className="flex flex-col gap-12 pb-8 sm:gap-14">
        <PopularItems products={popularProducts} onAdd={openProduct} />

        {categories.map((category) => {
          const categoryProducts = productsForCategory(category);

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

              {categoryProducts.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                  {query.trim()
                    ? `No ${category.label.toLowerCase()} items match your search.`
                    : `No ${category.label.toLowerCase()} items yet.`}
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryProducts.map((product) => (
                    <CatalogProductCard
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
