/** Storefront catalog view models (UI-facing, not Prisma). */

export type MenuCategory = {
  /** Stable DOM / tab id (category slug). */
  id: string;
  /** Prisma category id — matches MenuProduct.categoryId. */
  dbId: string;
  label: string;
  /** In-page anchor, e.g. `#appetizers` */
  href: string;
  bannerImage: string;
};

export type MenuNavTab = {
  id: string;
  label: string;
  href: string;
};

export type MenuProduct = {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  image: string;
  /** Sellable unit price (salePrice when discounted). */
  price: number;
  /** Base price when a discount applies. */
  originalPrice?: number;
  /** Badge copy, e.g. "10% OFF". Only set when a discount applies. */
  discountLabel?: string;
  /** Empty when the product has no size options. */
  sizes: string[];
  spicy?: boolean;
  popular?: boolean;
  chefSpecial?: boolean;
};

export const popularTab: MenuNavTab = {
  id: "popular",
  label: "Popular",
  href: "#popular",
};

export function matchesProductQuery(
  product: MenuProduct,
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    product.name.toLowerCase().includes(q) ||
    product.description.toLowerCase().includes(q)
  );
}

export function buildMenuNavTabs(categories: MenuCategory[]): MenuNavTab[] {
  return [
    popularTab,
    ...categories.map(({ id, label, href }) => ({ id, label, href })),
  ];
}
