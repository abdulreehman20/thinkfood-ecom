import { z } from "zod";
import { PRODUCT_SIZES } from "@/constants/product-sizes";

/** No defaults here: a partial update must never reset omitted fields. */
const productFields = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a product name.")
    .max(160, "Product name must be 160 characters or fewer."),
  description: z
    .string()
    .max(5000, "Description must be 5,000 characters or fewer."),
  categoryId: z.string().min(1, "Choose a category."),
  price: z.coerce
    .number("Enter a valid price.")
    .int("Price must be a whole number of rupees.")
    .min(0, "Price cannot be negative."),
  discountPercent: z.coerce
    .number("Enter a valid discount percent.")
    .int("Discount must be a whole number.")
    .min(0, "Discount cannot be negative.")
    .max(100, "Discount cannot be more than 100%.")
    .optional()
    .nullable(),
  discountLabel: z
    .string()
    .max(40, "Discount label must be 40 characters or fewer.")
    .optional()
    .nullable(),
  imageUrl: z
    .string()
    .min(1, "Add a product image.")
    .refine(
      (value) =>
        value.startsWith("http://") ||
        value.startsWith("https://") ||
        value.startsWith("/"),
      "Upload an image or paste a public image URL.",
    ),
  imageKey: z.string().optional().nullable(),
  isActive: z.boolean(),
  isPopular: z.boolean(),
  sizes: z.array(z.enum(PRODUCT_SIZES, "Choose a valid size.")),
});

export const productInputSchema = productFields.extend({
  description: productFields.shape.description.default(""),
  isActive: productFields.shape.isActive.default(true),
  isPopular: productFields.shape.isPopular.default(false),
  sizes: productFields.shape.sizes.default([]),
});

export const productUpdateSchema = productFields.partial().extend({
  id: z.string().min(1),
});

export const productListQuerySchema = z.object({
  query: z.string().optional(),
  categoryId: z.string().optional(),
  discount: z.enum(["all", "with", "without"]).optional().default("all"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(15),
});

export const bulkIdsSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});

export const categoryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a category name.")
    .max(80, "Category name must be 80 characters or fewer."),
  sortOrder: z.coerce.number().int().optional(),
});
