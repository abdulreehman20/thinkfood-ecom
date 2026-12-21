import { z } from "zod";

export const updateAdminNameSchema = z.object({
  name: z.string().min(1).max(120),
});

export const revokeSessionSchema = z.object({
  token: z.string().min(1),
});
