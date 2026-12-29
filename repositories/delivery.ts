import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { slugify, uniqueSlug } from "@/lib/utils/slug";

export type DeliveryListParams = {
  query?: string;
  page?: number;
  pageSize?: number;
};

async function uniqueAreaSlug(name: string, excludeId?: string) {
  const base = slugify(name) || "area";
  let slug = base;
  let attempt = 0;
  for (;;) {
    const existing = await db.deliveryArea.findUnique({ where: { slug } });
    if (!existing || existing.id === excludeId) return slug;
    attempt += 1;
    slug = uniqueSlug(base, attempt);
  }
}

export async function listDeliveryAreas(params: DeliveryListParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 15;
  const where = params.query?.trim()
    ? { name: { contains: params.query.trim(), mode: "insensitive" as const } }
    : {};

  const [items, total] = await Promise.all([
    db.deliveryArea.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.deliveryArea.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function listPublicDeliveryAreas() {
  "use cache";
  cacheLife("minutes");
  cacheTag("delivery");
  return db.deliveryArea.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, fee: true },
  });
}

export async function getDeliveryAreaById(id: string) {
  return db.deliveryArea.findUnique({ where: { id } });
}

export async function createDeliveryArea(input: { name: string; fee: number }) {
  const name = input.name.trim();
  const slug = await uniqueAreaSlug(name);
  return db.deliveryArea.create({
    data: { name, slug, fee: input.fee },
  });
}

export async function updateDeliveryArea(
  id: string,
  input: { name: string; fee: number },
) {
  const existing = await db.deliveryArea.findUnique({ where: { id } });
  if (!existing) return null;
  const name = input.name.trim();
  const slug =
    name !== existing.name ? await uniqueAreaSlug(name, id) : existing.slug;
  return db.deliveryArea.update({
    where: { id },
    data: { name, slug, fee: input.fee },
  });
}

export async function deleteDeliveryArea(id: string) {
  return db.deliveryArea.delete({ where: { id } });
}

export async function listTopDeliveryAreas(limit = 6) {
  const areas = await db.deliveryArea.findMany({
    include: { _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return areas
    .sort(
      (a, b) =>
        b._count.orders - a._count.orders || a.name.localeCompare(b.name),
    )
    .slice(0, limit)
    .map((area, index) => ({
      rank: index + 1,
      id: area.id,
      name: area.name,
      fee: area.fee,
      orderCount: area._count.orders,
    }));
}
