import { z } from "zod";

export const userListQuerySchema = z.object({
  query: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(15),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required.")
    .max(120, "Name must be 120 characters or fewer."),
});

export const addressInputSchema = z.object({
  label: z.string().max(40).optional(),
  line1: z.string().min(3).max(240),
  city: z.string().max(80).optional(),
  notes: z.string().max(240).optional(),
  isDefault: z.boolean().optional(),
});
