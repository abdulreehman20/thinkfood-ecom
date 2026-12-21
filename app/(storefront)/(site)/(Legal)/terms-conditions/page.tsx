import { LegalProse, PageBackgroundHero } from "@/components/storefront";
import { termsConditions } from "@/lib/content/legal";

export default function TermsPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageBackgroundHero title="Terms & Conditions" />
      <LegalProse document={termsConditions} />
    </main>
  );
}
