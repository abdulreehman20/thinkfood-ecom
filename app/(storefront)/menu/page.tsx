import { MenuBrowse } from "@/components/storefront";

export default function MenuPage() {
  return (
    <main className="flex flex-1 flex-col gap-6 pb-16 pt-4 sm:pt-6">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          Menu
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Scroll the full menu or jump with category tabs.
        </p>
      </div>
      <MenuBrowse />
    </main>
  );
}
