import { z } from "zod";

export const productInputSchema = z.object({
  name: z.string().min(1).max(160),
  description: z.string().max(5000).default(""),
  categoryId: z.string().min(1),
  price: z.coerce.number().int().min(0),
  discountPercent: z.coerce
    .number()
    .int()
    .min(0)
    .max(100)
    .optional()
    .nullable(),
  discountLabel: z.string().max(40).optional().nullable(),
  imageUrl: z
    .string()
    .min(1)
    .refine(
      (value) =>
        value.startsWith("http://") ||
        value.startsWith("https://") ||
        value.startsWith("/"),
      "Upload an image or paste a public image URL",
    ),
  imageKey: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  isPopular: z.boolean().optional().default(false),
});

export const productUpdateSchema = productInputSchema.partial().extend({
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
  name: z.string().min(1).max(80),
  sortOrder: z.coerce.number().int().optional(),
});
