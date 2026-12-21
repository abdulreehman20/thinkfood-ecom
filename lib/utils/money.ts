/** Money stored as integer whole PKR (rupees). */

export function computeSalePrice(
  price: number,
  discountPercent: number | null | undefined,
): number {
  const safePrice = Math.max(0, Math.round(price));
  const pct = Math.min(100, Math.max(0, discountPercent ?? 0));
  if (pct <= 0) return safePrice;
  return Math.round(safePrice * (1 - pct / 100));
}

export function formatPkr(amount: number): string {
  return `Rs. ${new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount))}`;
}

export function sumMoney(values: number[]): number {
  return values.reduce((acc, value) => acc + Math.round(value), 0);
}
