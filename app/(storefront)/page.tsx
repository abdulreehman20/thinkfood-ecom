import {
  HeroSlider,
  MenuBrowse,
  ReviewsCarousel,
} from "@/components/storefront";
import { reviews } from "@/lib/dummy/reviews";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col gap-10 pb-16 pt-4 sm:gap-12 sm:pt-6 md:gap-14">
      <HeroSlider />
      <MenuBrowse />
      <ReviewsCarousel reviews={reviews} />
    </main>
  );
}
