import type { Prisma } from "@prisma/client";
import { cacheLife, cacheTag } from "next/cache";
import {
  categoryBannerImage,
  toMenuCategory,
  toMenuProduct,
} from "@/lib/catalog/map";
import type { MenuCategory, MenuProduct } from "@/lib/catalog/types";
import { db } from "@/lib/db";

const POPULAR_LIMIT = 8;

export type StorefrontCatalog = {
  categories: MenuCategory[];
  products: MenuProduct[];
  popularProducts: MenuProduct[];
};

const productSelect = {
  id: true,
  name: true,
  description: true,
  categoryId: true,
  imageUrl: true,
  price: true,
  salePrice: true,
  discountPercent: true,
  discountLabel: true,
  isActive: true,
  isPopular: true,
  sizes: true,
  createdAt: true,
} satisfies Prisma.ProductSelect;

/**
 * Public catalog reads — active products only, no auth.
 * Admin mutations stay in actions/products.ts behind requireAdmin().
 */

export async function listStorefrontCategories(): Promise<MenuCategory[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return categories.map((category) =>
    toMenuCategory(category, categoryBannerImage(category.slug, category.name)),
  );
}

export async function listStorefrontProducts(params?: {
  categoryId?: string;
  search?: string;
}): Promise<MenuProduct[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (params?.categoryId) where.categoryId = params.categoryId;
  if (params?.search?.trim()) {
    const q = params.search.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const rows = await db.product.findMany({
    where,
    select: productSelect,
    orderBy: [{ categoryId: "asc" }, { name: "asc" }],
  });

  return rows.map((row) => toMenuProduct(row));
}

export async function getStorefrontProductById(
  id: string,
): Promise<MenuProduct | null> {
  const row = await db.product.findFirst({
    where: { id, isActive: true },
    select: productSelect,
  });
  return row ? toMenuProduct(row) : null;
}

export async function listPopularStorefrontProducts(
  limit = POPULAR_LIMIT,
): Promise<MenuProduct[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const rows = await db.product.findMany({
    where: { isActive: true, isPopular: true },
    select: productSelect,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map((row) => toMenuProduct(row, { popular: true }));
}

export async function getStorefrontCatalog(): Promise<StorefrontCatalog> {
  const [categories, products, popularProducts] = await Promise.all([
    listStorefrontCategories(),
    listStorefrontProducts(),
    listPopularStorefrontProducts(),
  ]);

  return { categories, products, popularProducts };
}
