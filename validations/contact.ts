import { z } from "zod";

export const contactMessageSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z.email("Enter a valid email address, like name@example.com."),
  phone: z.string().max(20, "Enter a valid phone number.").optional(),
  message: z
    .string()
    .min(5, "Message must be at least 5 characters.")
    .max(5000, "Message must be 5000 characters or fewer."),
  captchaToken: z.string().min(1, "Please complete the captcha."),
});

export const contactListQuerySchema = z.object({
  query: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(15),
});
