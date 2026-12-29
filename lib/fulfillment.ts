export const FULFILLMENT_STORAGE_KEY = "thinkfood-fulfillment";
export const CART_STORAGE_KEY = "thinkfood-cart";
export const FULFILLMENT_TTL_MS = 60 * 60 * 1000;

export type FulfillmentChoice = {
  type: "DELIVERY" | "PICKUP";
  areaId?: string;
  areaName?: string;
  fee: number;
  savedAt?: number;
};

export function readFulfillment(): FulfillmentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FULFILLMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FulfillmentChoice;
    if (
      typeof parsed.savedAt !== "number" ||
      Date.now() - parsed.savedAt >= FULFILLMENT_TTL_MS
    ) {
      window.localStorage.removeItem(FULFILLMENT_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeFulfillment(choice: FulfillmentChoice) {
  window.localStorage.setItem(
    FULFILLMENT_STORAGE_KEY,
    JSON.stringify({ ...choice, savedAt: choice.savedAt ?? Date.now() }),
  );
}

export function clearFulfillment() {
  window.localStorage.removeItem(FULFILLMENT_STORAGE_KEY);
}
