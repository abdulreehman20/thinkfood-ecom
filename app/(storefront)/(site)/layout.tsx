import {
  AuthDialog,
  CartSheet,
  ScrollToTop,
  StorefrontFooter,
  StorefrontNavbar,
} from "@/components/storefront";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <StorefrontNavbar />
      <div className="flex flex-1 flex-col">{children}</div>
      <StorefrontFooter />
      <CartSheet />
      <AuthDialog />
      <ScrollToTop />
    </div>
  );
}
