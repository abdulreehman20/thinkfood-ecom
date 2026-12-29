import { z } from "zod";

export const deliveryAreaInputSchema = z.object({
  name: z
    .string()
    .min(1, "Area name is required.")
    .max(80, "Area name must be 80 characters or fewer."),
  fee: z.coerce
    .number("Delivery fee must be a number.")
    .int("Delivery fee must be a whole number of rupees.")
    .min(0, "Delivery fee cannot be negative.")
    .max(100000, "Delivery fee cannot be more than Rs. 100,000."),
});

export const deliveryListQuerySchema = z.object({
  query: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(15),
});

export const taxPercentSchema = z.object({
  taxPercent: z.coerce
    .number("Tax must be a number.")
    .int("Tax must be a whole number.")
    .min(0, "Tax cannot be negative.")
    .max(100, "Tax cannot be more than 100%."),
});
