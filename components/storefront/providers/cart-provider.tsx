"use client";

import * as React from "react";
import type { MenuProduct } from "@/lib/dummy/menu";

export type CartLineItem = {
  id: string;
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  instructions?: string;
};

type AddToCartInput = {
  product: MenuProduct;
  quantity: number;
  instructions?: string;
};

type CartContextValue = {
  items: CartLineItem[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (input: AddToCartInput) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
};

const CartContext = React.createContext<CartContextValue | null>(null);

function lineKey(productId: string, instructions?: string) {
  return `${productId}::${instructions?.trim() ?? ""}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartLineItem[]>([]);
  const [isOpen, setOpen] = React.useState(false);

  function addItem(input: AddToCartInput) {
    const { product, quantity, instructions } = input;
    if (quantity < 1) return;

    const key = lineKey(product.id, instructions);
    setItems((current) => {
      const existing = current.find(
        (item) => lineKey(item.productId, item.instructions) === key,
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
          quantity,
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
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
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
