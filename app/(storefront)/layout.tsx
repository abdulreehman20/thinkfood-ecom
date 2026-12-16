import {
  AuthDialog,
  CartSheet,
  StorefrontFooter,
  StorefrontNavbar,
  StorefrontProviders,
} from "@/components/storefront";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StorefrontProviders>
      <div className="flex min-h-full flex-1 flex-col bg-background">
        <StorefrontNavbar />
        <div className="flex flex-1 flex-col">{children}</div>
        <StorefrontFooter />
        <CartSheet />
        <AuthDialog />
      </div>
    </StorefrontProviders>
  );
}
