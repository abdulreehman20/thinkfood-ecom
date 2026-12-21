import {
  ContactSection,
  FaqsSection,
  PageBackgroundHero,
  ReviewsCarousel,
  StorefrontMap,
} from "@/components/storefront";
import { reviews } from "@/lib/dummy/reviews";

export default function ContactPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageBackgroundHero title="Contact" />
      <ContactSection />
      <FaqsSection id="faqs" />
      <div className="py-8 sm:py-12">
        <ReviewsCarousel reviews={reviews} />
      </div>
      <StorefrontMap />
    </main>
  );
}
