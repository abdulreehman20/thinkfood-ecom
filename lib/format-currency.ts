const formatter = new Intl.NumberFormat("en-PK", {
  maximumFractionDigits: 0,
});

/** Formats a PKR amount for storefront UI (e.g. "Rs. 696"). */
export function formatRs(amount: number): string {
  return `Rs. ${formatter.format(amount)}`;
}
