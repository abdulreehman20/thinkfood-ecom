export const PAYMENT_STATUSES = ["PENDING", "PAID", "REFUND"] as const;
export type AppPaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABEL: Record<AppPaymentStatus, string> = {
  PENDING: "Pending",
  PAID: "Paid",
  REFUND: "Refund",
};

export const PAYMENT_STATUS_TRANSITIONS: Record<
  AppPaymentStatus,
  readonly AppPaymentStatus[]
> = {
  PENDING: ["PAID", "REFUND"],
  PAID: ["REFUND"],
  REFUND: [],
};

export function canTransitionPaymentStatus(
  from: AppPaymentStatus,
  to: AppPaymentStatus,
): boolean {
  if (from === to) return true;
  return PAYMENT_STATUS_TRANSITIONS[from].includes(to);
}

export const PAYMENT_TYPES = ["COD", "ONLINE"] as const;
export type AppPaymentType = (typeof PAYMENT_TYPES)[number];
