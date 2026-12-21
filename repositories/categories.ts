import { db } from "@/lib/db";
import { slugify, uniqueSlug } from "@/lib/utils/slug";

export async function listCategories() {
  return db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function createCategory(input: {
  name: string;
  sortOrder?: number;
}) {
  const base = slugify(input.name);
  let slug = base;
  let attempt = 0;
  while (await db.category.findUnique({ where: { slug } })) {
    attempt += 1;
    slug = uniqueSlug(base, attempt);
  }

  return db.category.create({
    data: {
      name: input.name.trim(),
      slug,
      sortOrder: input.sortOrder ?? 0,
      isDefault: false,
    },
  });
}

export async function countProductsInCategory(categoryId: string) {
  return db.product.count({ where: { categoryId } });
}

export async function deleteCategory(categoryId: string) {
  const count = await countProductsInCategory(categoryId);
  if (count > 0) {
    throw new Error("CATEGORY_IN_USE");
  }
  return db.category.delete({ where: { id: categoryId } });
}
