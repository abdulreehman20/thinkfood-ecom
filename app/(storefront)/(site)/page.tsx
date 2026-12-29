import { Suspense } from "react";
import {
  HeroSlider,
  MenuBrowse,
  ReviewsCarousel,
} from "@/components/storefront";
import { StorefrontLiveRefresh } from "@/components/storefront/live-refresh";
import { MenuBrowseSkeleton } from "@/components/storefront/storefront-skeletons";
import { reviews } from "@/lib/dummy/reviews";
import { getStorefrontCatalog } from "@/repositories/catalog";

async function HomeCatalog() {
  const { categories, products, popularProducts } =
    await getStorefrontCatalog();

  return (
    <MenuBrowse
      categories={categories}
      products={products}
      popularProducts={popularProducts}
    />
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col gap-10 pb-16 pt-4 sm:gap-12 sm:pt-6 md:gap-14">
      <StorefrontLiveRefresh />
      <HeroSlider />
      <Suspense fallback={<MenuBrowseSkeleton />}>
        <HomeCatalog />
      </Suspense>
      <ReviewsCarousel reviews={reviews} />
    </main>
  );
}
