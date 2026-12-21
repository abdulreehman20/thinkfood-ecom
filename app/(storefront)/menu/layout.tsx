import { MenuPageShell, ScrollToTop } from "@/components/storefront";

export default function MenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MenuPageShell>
      {children}
      <ScrollToTop className="text-primary" />
    </MenuPageShell>
  );
}
