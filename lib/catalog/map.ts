import type { MenuCategory, MenuProduct } from "@/lib/catalog/types";
import { formatDisplayName } from "@/lib/format-display-name";

const FALLBACK_BANNER = "/demo/foodsinn.webp";

const CATEGORY_BANNER_FILES: Record<string, string> = {
  burgers: "burger",
  burger: "burger",
  appetizers: "starter",
  starter: "starter",
  starters: "starter",
  noodles: "noodles",
  rice: "rice",
  pizza: "pizza",
  sandwiches: "sandwiches",
  steaks: "steaks",
  pasta: "pasta",
  fries: "fries",
  roll: "roll",
  rolls: "roll",
  sauces: "sauces",
  topping: "topping",
  toppings: "topping",
  drink: "drinks",
  drinks: "drinks",
};

export function categoryBannerImage(slug: string, name?: string) {
  const keys = [slug, name]
    .filter((value): value is string => Boolean(value))
    .map((value) => value.toLowerCase().trim().replace(/\s+/g, "-"));
  for (const key of keys) {
    const file = CATEGORY_BANNER_FILES[key] ?? key;
    if (
      [
        "burger",
        "starter",
        "pizza",
        "sandwiches",
        "steaks",
        "pasta",
        "noodles",
        "rice",
        "fries",
        "roll",
        "sauces",
        "topping",
        "drinks",
      ].includes(file)
    ) {
      return `/categories/${file}.jpeg`;
    }
  }
  return FALLBACK_BANNER;
}

export type CatalogProductRow = {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  imageUrl: string;
  price: number;
  salePrice: number;
  discountPercent: number | null;
  discountLabel: string | null;
  isPopular?: boolean;
  sizes: string[];
};

export type CatalogCategoryRow = {
  id: string;
  name: string;
  slug: string;
};

export function toMenuProduct(
  product: CatalogProductRow,
  options?: { popular?: boolean },
): MenuProduct {
  const hasDiscount =
    typeof product.discountPercent === "number" && product.discountPercent > 0;
  const sellPrice = hasDiscount ? product.salePrice : product.price;

  return {
    id: product.id,
    name: formatDisplayName(product.name),
    description: product.description,
    categoryId: product.categoryId,
    image: product.imageUrl,
    price: sellPrice,
    originalPrice: hasDiscount ? product.price : undefined,
    discountLabel: hasDiscount
      ? product.discountLabel?.trim() || `${product.discountPercent}% OFF`
      : undefined,
    sizes: product.sizes,
    popular: options?.popular ?? Boolean(product.isPopular),
  };
}

export function toMenuCategory(
  category: CatalogCategoryRow,
  bannerImage?: string | null,
): MenuCategory {
  return {
    id: category.slug,
    dbId: category.id,
    label: formatDisplayName(category.name),
    href: `#${category.slug}`,
    bannerImage:
      bannerImage || categoryBannerImage(category.slug, category.name),
  };
}
