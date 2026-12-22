import { z } from "zod";

export const updateAdminNameSchema = z.object({
  name: z.string().min(1).max(120),
});

export const revokeSessionSchema = z.object({
  token: z.string().min(1),
});

export const taxPercentSchema = z.object({
  taxPercent: z.coerce.number().int().min(0).max(100),
});
