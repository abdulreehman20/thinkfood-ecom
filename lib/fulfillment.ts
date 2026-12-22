export const FULFILLMENT_STORAGE_KEY = "thinkfood-fulfillment";
export const CART_STORAGE_KEY = "thinkfood-cart";

export type FulfillmentChoice = {
  type: "DELIVERY" | "PICKUP";
  areaId?: string;
  areaName?: string;
  fee: number;
};

export function readFulfillment(): FulfillmentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FULFILLMENT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as FulfillmentChoice;
  } catch {
    return null;
  }
}

export function writeFulfillment(choice: FulfillmentChoice) {
  window.localStorage.setItem(FULFILLMENT_STORAGE_KEY, JSON.stringify(choice));
}
