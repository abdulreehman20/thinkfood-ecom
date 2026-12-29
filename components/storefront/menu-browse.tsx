"use client";

import { ArrowRightIcon, SearchIcon, ShoppingBagIcon } from "lucide-react";
import * as React from "react";
import { CatalogProductCard } from "@/components/storefront/catalog-product-card";
import { CategoryBanner } from "@/components/storefront/category-banner";
import { CategoryTabs } from "@/components/storefront/category-tabs";
import { MenuSearch } from "@/components/storefront/menu-search";
import { PopularItems } from "@/components/storefront/popular-items";
import { ProductDetailDialog } from "@/components/storefront/product-detail-dialog";
import { useCart } from "@/components/storefront/providers/cart-provider";
import { Button } from "@/components/ui/button";
import {
  buildMenuNavTabs,
  type MenuCategory,
  type MenuProduct,
  matchesProductQuery,
} from "@/lib/catalog/types";
import { formatRs } from "@/lib/format-currency";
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
  const [chrome, setChrome] = React.useState(false);
  const scrollingToRef = React.useRef<string | null>(null);
  const sectionRef = React.useRef<HTMLElement>(null);
  const { itemCount, totals, hydrated, setOpen: setCartOpen } = useCart();

  const popularProducts = popularSource.filter((product) =>
    matchesProductQuery(product, query),
  );
  const cartCount = hydrated ? itemCount : 0;
  const cartTotal = hydrated ? totals.itemsSubtotal : 0;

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

  function scrollToMenuStart() {
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      document.querySelector<HTMLInputElement>("[data-menu-search]")?.focus();
    }, 350);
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
    const update = () => {
      const top = sectionRef.current?.getBoundingClientRect().top ?? 1;
      const on = top <= 1;
      setChrome(on);
      document.documentElement.toggleAttribute("data-menu-chrome", on);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.documentElement.removeAttribute("data-menu-chrome");
    };
  }, []);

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
      ref={sectionRef}
      id="menu-browse"
      className={cn(
        "mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:gap-8 sm:px-6 lg:px-8",
        className,
      )}
    >
      <div
        className={cn(
          "sticky z-30 -mx-4 border-b border-border/60 bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/85 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
          chrome ? "top-0 py-2 sm:py-3" : "top-[10vh] py-3 sm:py-4",
        )}
      >
        <div className="flex items-start gap-2 sm:items-center sm:gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-2xl bg-muted/60 px-2 py-2 sm:gap-4 sm:rounded-3xl sm:px-5 sm:py-4">
            <CategoryTabs
              tabs={navTabs}
              value={activeTab}
              onValueChange={scrollToSection}
            />
            <MenuSearch value={query} onChange={setQuery} />
          </div>
          {chrome ? (
            <Button
              type="button"
              variant="secondary"
              size="icon-lg"
              className="relative mt-1 hidden rounded-full bg-brand-black text-white hover:bg-brand-black/90 hover:text-primary md:inline-flex"
              aria-label={
                cartCount > 0 ? `Open cart, ${cartCount} items` : "Open cart"
              }
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBagIcon className="size-4" />
              {cartCount > 0 ? (
                <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-primary font-heading text-[10px] font-extrabold text-primary-foreground">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-12 pb-24 sm:gap-14 sm:pb-28">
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

      {chrome ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 px-3 py-2 backdrop-blur sm:px-6">
          <div className="mx-auto flex w-full max-w-7xl items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="icon-lg"
              className="rounded-full bg-brand-black text-white hover:bg-brand-black/90 hover:text-primary md:hidden"
              aria-label="Search the menu"
              onClick={scrollToMenuStart}
            >
              <SearchIcon className="size-4" />
            </Button>
            <button
              type="button"
              className="flex h-12 min-w-0 flex-1 items-center justify-between gap-3 rounded-full bg-brand-black px-4 text-white"
              onClick={() => setCartOpen(true)}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-xs font-extrabold text-primary-foreground">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
                <span className="font-heading text-sm font-extrabold">
                  View Cart
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-heading text-sm font-extrabold">
                  {formatRs(cartTotal)}
                </span>
                <ArrowRightIcon className="size-4" />
              </span>
            </button>
          </div>
        </div>
      ) : null}

      <ProductDetailDialog
        key={activeProduct?.id ?? "closed"}
        product={activeProduct}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </section>
  );
}
