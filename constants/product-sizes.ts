export const PRODUCT_SIZES = ["SMALL", "MEDIUM", "LARGE", "XL"] as const;

export type ProductSize = (typeof PRODUCT_SIZES)[number];

export const PRODUCT_SIZE_LABEL: Record<ProductSize, string> = {
  SMALL: "Small",
  MEDIUM: "Medium",
  LARGE: "Large",
  XL: "XL",
};

/** Label for a stored size; falls back to the raw value for legacy rows. */
export function productSizeLabel(size: string) {
  return PRODUCT_SIZE_LABEL[size as ProductSize] ?? size;
}
