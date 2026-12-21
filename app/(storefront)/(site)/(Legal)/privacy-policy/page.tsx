import { LegalProse, PageBackgroundHero } from "@/components/storefront";
import { privacyPolicy } from "@/lib/content/legal";

export default function PrivacyPage() {
  return (
    <main className="flex flex-1 flex-col">
      <PageBackgroundHero title="Privacy Policy" />
      <LegalProse document={privacyPolicy} />
    </main>
  );
}
