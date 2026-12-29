import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { computeSalePrice } from "@/lib/utils/money";
import { slugify, uniqueSlug } from "@/lib/utils/slug";

export type ProductListParams = {
  query?: string;
  categoryId?: string;
  discount?: "all" | "with" | "without";
  page?: number;
  pageSize?: number;
};

export type ProductWriteInput = {
  name: string;
  description?: string;
  categoryId: string;
  price: number;
  discountPercent?: number | null;
  discountLabel?: string | null;
  imageUrl: string;
  imageKey?: string | null;
  isActive?: boolean;
  isPopular?: boolean;
  sizes?: string[];
};

async function makeUniqueProductSlug(name: string, excludeId?: string) {
  const base = slugify(name) || "product";
  let slug = base;
  let attempt = 0;
  for (;;) {
    const existing = await db.product.findUnique({ where: { slug } });
    if (!existing || existing.id === excludeId) return slug;
    attempt += 1;
    slug = uniqueSlug(base, attempt);
  }
}

export async function listProducts(params: ProductListParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 15;
  const where: Prisma.ProductWhereInput = {};
  const and: Prisma.ProductWhereInput[] = [];

  if (params.query?.trim()) {
    const q = params.query.trim();
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  if (params.categoryId) where.categoryId = params.categoryId;
  if (params.discount === "with") {
    where.discountPercent = { gt: 0 };
  } else if (params.discount === "without") {
    and.push({
      OR: [{ discountPercent: null }, { discountPercent: 0 }],
    });
  }
  if (and.length) where.AND = and;

  const [items, total] = await Promise.all([
    db.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.product.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getProductById(id: string) {
  return db.product.findUnique({
    where: { id },
    include: { category: true },
  });
}

export async function createProduct(input: ProductWriteInput) {
  const discountPercent = input.discountPercent ?? null;
  const salePrice = computeSalePrice(input.price, discountPercent);
  const slug = await makeUniqueProductSlug(input.name);

  return db.product.create({
    data: {
      name: input.name.trim(),
      slug,
      description: input.description?.trim() ?? "",
      categoryId: input.categoryId,
      price: input.price,
      discountPercent,
      discountLabel: input.discountLabel?.trim() || null,
      salePrice,
      imageUrl: input.imageUrl,
      imageKey: input.imageKey ?? null,
      isActive: input.isActive ?? true,
      isPopular: input.isPopular ?? false,
      sizes: input.sizes ?? [],
    },
    include: { category: true },
  });
}

export async function updateProduct(
  id: string,
  input: Partial<ProductWriteInput>,
) {
  const existing = await db.product.findUnique({ where: { id } });
  if (!existing) return null;

  const price = input.price ?? existing.price;
  const discountPercent =
    input.discountPercent === undefined
      ? existing.discountPercent
      : input.discountPercent;
  const salePrice = computeSalePrice(price, discountPercent);
  const slug =
    input.name && input.name !== existing.name
      ? await makeUniqueProductSlug(input.name, id)
      : existing.slug;

  return db.product.update({
    where: { id },
    data: {
      name: input.name?.trim() ?? undefined,
      slug,
      description: input.description?.trim(),
      categoryId: input.categoryId,
      price: input.price,
      discountPercent,
      discountLabel:
        input.discountLabel === undefined
          ? undefined
          : input.discountLabel?.trim() || null,
      salePrice,
      imageUrl: input.imageUrl,
      imageKey: input.imageKey === undefined ? undefined : input.imageKey,
      isActive: input.isActive,
      isPopular: input.isPopular,
      sizes: input.sizes,
    },
    include: { category: true },
  });
}

export async function deleteProduct(id: string) {
  return db.product.delete({ where: { id } });
}

export async function deleteProducts(ids: string[]) {
  return db.product.deleteMany({ where: { id: { in: ids } } });
}

export async function countProducts() {
  return db.product.count();
}
