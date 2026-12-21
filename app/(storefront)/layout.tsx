import { StorefrontProviders } from "@/components/storefront";
import { Toaster } from "@/components/ui/toast";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StorefrontProviders>
      <Toaster>{children}</Toaster>
    </StorefrontProviders>
  );
}
