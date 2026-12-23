import { z } from "zod";

export const emailPasswordSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(120).optional(),
});

export const phonePasswordSchema = z.object({
  phoneNumber: z
    .string()
    .min(10)
    .max(20)
    .regex(/^\+?[0-9\s-]+$/, "Invalid phone number"),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(120).optional(),
});

export const updatePhoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(10)
    .max(20)
    .regex(/^\+?[0-9\s-]+$/, "Invalid phone number"),
});

export const signUpSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phoneNumber: z
    .string()
    .min(10)
    .max(20)
    .regex(/^\+?[0-9\s-]+$/, "Invalid phone number"),
  password: z.string().min(8).max(128),
});

export const bootstrapAdminSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(120).default("ThinkFood Admin"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(8).max(128),
  newPassword: z.string().min(8).max(128),
});

export const changeEmailSchema = z.object({
  newEmail: z.string().email(),
  otp: z.string().min(4).max(12).optional(),
});
