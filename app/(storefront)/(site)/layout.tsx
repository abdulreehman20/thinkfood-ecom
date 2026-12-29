import { Suspense } from "react";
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
      <Suspense fallback={<div className="h-[10vh] min-h-14 max-h-20" />}>
        <StorefrontNavbar />
      </Suspense>
      <div className="flex flex-1 flex-col">{children}</div>
      <StorefrontFooter />
      <CartSheet />
      <AuthDialog />
      <ScrollToTop />
    </div>
  );
}
