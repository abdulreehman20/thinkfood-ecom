import { z } from "zod";

export const deliveryAreaInputSchema = z.object({
  name: z.string().min(1).max(80),
  fee: z.coerce.number().int().min(0).max(100000),
});

export const deliveryListQuerySchema = z.object({
  query: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(15),
});

export const taxPercentSchema = z.object({
  taxPercent: z.coerce.number().int().min(0).max(100),
});
