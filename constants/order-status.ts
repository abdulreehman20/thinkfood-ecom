export const ORDER_STATUSES = [
  "PLACED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "READY_FOR_PICKUP",
  "DELIVERED",
  "PICKED_UP",
  "CANCELED",
] as const;

export type AppOrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<AppOrderStatus, string> = {
  PLACED: "Placed",
  PREPARING: "Preparing",
  OUT_FOR_DELIVERY: "Out for Delivery",
  READY_FOR_PICKUP: "Ready for Pickup",
  DELIVERED: "Delivered",
  PICKED_UP: "Picked Up",
  CANCELED: "Canceled",
};

/** Allowed next statuses from a given status. */
export const ORDER_STATUS_TRANSITIONS: Record<
  AppOrderStatus,
  readonly AppOrderStatus[]
> = {
  PLACED: ["PREPARING", "CANCELED"],
  PREPARING: ["OUT_FOR_DELIVERY", "READY_FOR_PICKUP", "CANCELED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "CANCELED"],
  READY_FOR_PICKUP: ["PICKED_UP", "CANCELED"],
  DELIVERED: [],
  PICKED_UP: [],
  CANCELED: [],
};

export function canTransitionOrderStatus(
  from: AppOrderStatus,
  to: AppOrderStatus,
): boolean {
  if (from === to) return true;
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}
