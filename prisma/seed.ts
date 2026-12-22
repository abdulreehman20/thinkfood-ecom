import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

/**
 * Default categories (isDefault: true).
 * Run: bunx prisma db seed
 *
 * Admin bootstrap: prefer actions/auth.ts bootstrapAdminAction
 * with ADMIN_BOOTSTRAP_* after migrate.
 */

export const DEFAULT_CATEGORIES = [
  { name: "Deals", slug: "deals", sortOrder: 1 },
  { name: "Appetizers", slug: "appetizers", sortOrder: 2 },
  { name: "Noodles", slug: "noodles", sortOrder: 3 },
  { name: "Rice", slug: "rice", sortOrder: 4 },
  { name: "Soups", slug: "soups", sortOrder: 5 },
  { name: "Burgers", slug: "burgers", sortOrder: 6 },
  { name: "Drinks", slug: "drinks", sortOrder: 7 },
  { name: "Desserts", slug: "desserts", sortOrder: 8 },
] as const;

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }

  const adapter = new PrismaPg({ connectionString: databaseUrl });
  const db = new PrismaClient({ adapter });

  try {
    for (const category of DEFAULT_CATEGORIES) {
      await db.category.upsert({
        where: { slug: category.slug },
        create: {
          name: category.name,
          slug: category.slug,
          sortOrder: category.sortOrder,
          isDefault: true,
        },
        update: {
          name: category.name,
          sortOrder: category.sortOrder,
          isDefault: true,
        },
      });
    }
    console.log(`Seeded ${DEFAULT_CATEGORIES.length} default categories.`);

    await db.storeSettings.upsert({
      where: { id: "default" },
      create: { id: "default", taxPercent: 15 },
      update: {},
    });

    const areaCount = await db.deliveryArea.count();
    if (areaCount === 0) {
      const areas = [
        { name: "Nazimabad", slug: "nazimabad", fee: 150 },
        { name: "North Nazimabad", slug: "north-nazimabad", fee: 180 },
        { name: "Gulshan-e-Iqbal", slug: "gulshan-e-iqbal", fee: 200 },
        { name: "PECHS", slug: "pechs", fee: 180 },
        { name: "Clifton", slug: "clifton", fee: 250 },
        { name: "DHA", slug: "dha", fee: 280 },
      ];
      await db.deliveryArea.createMany({ data: areas });
      console.log(`Seeded ${areas.length} delivery areas.`);
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
