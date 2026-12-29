"use client";

import * as React from "react";
import { useFulfillment } from "@/components/storefront/providers/fulfillment-provider";
import type { MenuProduct } from "@/lib/catalog/types";
import { CART_STORAGE_KEY } from "@/lib/fulfillment";
import {
  computeOrderTotals,
  type OrderTotals,
} from "@/lib/utils/order-pricing";

export type CartLineItem = {
  id: string;
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  originalUnitPrice?: number;
  quantity: number;
  size?: string;
  instructions?: string;
};

type AddToCartInput = {
  product: MenuProduct;
  quantity: number;
  size?: string;
  instructions?: string;
};

type CartContextValue = {
  items: CartLineItem[];
  itemCount: number;
  subtotal: number;
  totals: OrderTotals;
  hydrated: boolean;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (input: AddToCartInput) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
};

const CartContext = React.createContext<CartContextValue | null>(null);

function lineKey(productId: string, size?: string, instructions?: string) {
  return `${productId}::${size ?? ""}::${instructions?.trim() ?? ""}`;
}

function readStoredCart(): CartLineItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLineItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { choice, taxPercent } = useFulfillment();
  const [items, setItems] = React.useState<CartLineItem[]>([]);
  const [hydrated, setHydrated] = React.useState(false);
  const [isOpen, setOpen] = React.useState(false);

  React.useEffect(() => {
    setItems(readStoredCart());
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  function addItem(input: AddToCartInput) {
    const { product, quantity, size, instructions } = input;
    if (quantity < 1) return;

    const key = lineKey(product.id, size, instructions);
    setItems((current) => {
      const existing = current.find(
        (item) => lineKey(item.productId, item.size, item.instructions) === key,
      );
      if (existing) {
        return current.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }

      return [
        ...current,
        {
          id: crypto.randomUUID(),
          productId: product.id,
          name: product.name,
          image: product.image,
          unitPrice: product.price,
          originalUnitPrice: product.originalPrice,
          quantity,
          size,
          instructions: instructions?.trim() || undefined,
        },
      ];
    });
  }

  function updateQuantity(lineId: string, quantity: number) {
    setItems((current) => {
      if (quantity <= 0) {
        return current.filter((item) => item.id !== lineId);
      }
      return current.map((item) =>
        item.id === lineId ? { ...item, quantity } : item,
      );
    });
  }

  function removeItem(lineId: string) {
    setItems((current) => current.filter((item) => item.id !== lineId));
  }

  function clearCart() {
    setItems([]);
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const fulfillmentType = choice?.type ?? "DELIVERY";
  const totals = computeOrderTotals(
    items.map((item) => ({
      unitPrice: item.unitPrice,
      originalUnitPrice: item.originalUnitPrice,
      quantity: item.quantity,
    })),
    fulfillmentType,
    {
      taxPercent,
      deliveryFee: fulfillmentType === "DELIVERY" ? (choice?.fee ?? 0) : 0,
    },
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal: totals.itemsSubtotal,
        totals,
        hydrated,
        isOpen,
        setOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = React.useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
