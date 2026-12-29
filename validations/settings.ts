import { z } from "zod";

export const updateAdminNameSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required.")
    .max(120, "Name must be 120 characters or fewer."),
});

export const revokeSessionSchema = z.object({
  token: z.string().min(1),
});

export const taxPercentSchema = z.object({
  taxPercent: z.coerce
    .number("Tax must be a number.")
    .int("Tax must be a whole number.")
    .min(0, "Tax cannot be negative.")
    .max(100, "Tax cannot be more than 100%."),
});
