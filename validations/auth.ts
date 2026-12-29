import { z } from "zod";

const email = z.email("Enter a valid email address, like name@example.com.");
const password = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password must be 128 characters or fewer.");
const name = z
  .string()
  .min(1, "Name is required.")
  .max(120, "Name must be 120 characters or fewer.");
const phoneNumber = z
  .string()
  .min(10, "Phone number is too short.")
  .max(20, "Phone number is too long.")
  .regex(/^\+?[0-9\s-]+$/, "Phone number can only contain digits.");

export const emailPasswordSchema = z.object({
  email,
  password,
  name: name.optional(),
});

export const phonePasswordSchema = z.object({
  phoneNumber,
  password,
  name: name.optional(),
});

export const updatePhoneSchema = z.object({
  phoneNumber,
});

export const signUpSchema = z.object({
  name,
  email,
  phoneNumber: z.union([z.literal(""), phoneNumber]),
  password,
});

export const bootstrapAdminSchema = z.object({
  email,
  password,
  name: name.default("ThinkFood Admin"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password.").max(128),
  newPassword: password,
});

export const changeEmailSchema = z.object({
  newEmail: email,
  otp: z.string().min(4).max(12).optional(),
});
