"use client";

import type * as React from "react";
import { FulfillmentDialog } from "@/components/storefront/fulfillment-dialog";
import { AuthProvider } from "@/components/storefront/providers/auth-provider";
import { CartProvider } from "@/components/storefront/providers/cart-provider";
import { FulfillmentProvider } from "@/components/storefront/providers/fulfillment-provider";

export function StorefrontProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <FulfillmentProvider>
        <CartProvider>
          {children}
          <FulfillmentDialog />
        </CartProvider>
      </FulfillmentProvider>
    </AuthProvider>
  );
}
