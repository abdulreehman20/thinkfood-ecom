import { AboutContent, PageBackgroundHero } from "@/components/storefront";

export default function AboutPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageBackgroundHero title="About Us" />
      <AboutContent />
    </main>
  );
}
