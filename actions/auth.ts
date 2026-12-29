"use server";

import { hashPassword } from "better-auth/crypto";
import { headers } from "next/headers";
import { ROLES } from "@/constants/roles";
import {
  type ActionResult,
  fail,
  failFrom,
  invalid,
  ok,
} from "@/lib/action-result";
import { type AuthUser, auth, getSession, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import {
  countAdmins,
  findUserByEmail,
  promoteToAdmin,
} from "@/repositories/users";
import { bootstrapAdminSchema, updatePhoneSchema } from "@/validations/auth";

async function ensureCredentialPassword(userId: string, password: string) {
  const hashed = await hashPassword(password);
  const existing = await db.account.findFirst({
    where: { userId, providerId: "credential" },
  });
  if (existing) {
    await db.account.update({
      where: { id: existing.id },
      data: { password: hashed },
    });
    return;
  }
  await db.account.create({
    data: {
      userId,
      accountId: userId,
      providerId: "credential",
      password: hashed,
    },
  });
}

/**
 * One-time admin bootstrap.
 * Allowed only when zero ADMIN users exist.
 * Prefer env ADMIN_BOOTSTRAP_EMAIL + ADMIN_BOOTSTRAP_PASSWORD,
 * or pass explicit payload matching those (never elevates if an admin exists).
 */
export async function bootstrapAdminAction(input?: {
  email?: string;
  password?: string;
  name?: string;
}): Promise<ActionResult<{ userId: string }>> {
  try {
    if (process.env.ADMIN_BOOTSTRAP_ENABLED !== "true") {
      return fail("Admin bootstrap is locked");
    }

    const adminCount = await countAdmins();
    if (adminCount > 0) {
      return fail("An admin account already exists");
    }

    const email =
      input?.email?.trim() || process.env.ADMIN_BOOTSTRAP_EMAIL || "";
    const password =
      input?.password || process.env.ADMIN_BOOTSTRAP_PASSWORD || "";
    const name =
      input?.name?.trim() ||
      process.env.ADMIN_BOOTSTRAP_NAME ||
      "ThinkFood Admin";

    const parsed = bootstrapAdminSchema.safeParse({ email, password, name });
    if (!parsed.success) {
      return invalid(parsed.error);
    }

    const existing = await findUserByEmail(parsed.data.email);
    if (existing) {
      if (existing.role === ROLES.ADMIN) {
        return fail("An admin account already exists");
      }
      await promoteToAdmin(existing.id);
      // Google-only (or other) accounts need a credential password for email login
      await ensureCredentialPassword(existing.id, parsed.data.password);
      return ok({ userId: existing.id });
    }

    const created = await auth.api.signUpEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
        name: parsed.data.name,
      },
    });

    const userId = created.user.id;
    // databaseHooks force USER — promote after create
    await promoteToAdmin(userId);
    await db.user.update({
      where: { id: userId },
      data: { emailVerified: true },
    });

    // Ensure still only one admin (race guard)
    const after = await countAdmins();
    if (after > 1) {
      console.error("[auth] bootstrap race — multiple admins detected");
      return fail("Bootstrap conflict — contact support");
    }

    return ok({ userId });
  } catch (error) {
    console.error("[auth] bootstrapAdminAction", error);
    return failFrom(
      error,
      "The admin account could not be created. Please try again.",
    );
  }
}

export async function getSessionAction() {
  return getSession();
}

export async function signOutAction(): Promise<ActionResult<{ done: true }>> {
  try {
    await auth.api.signOut({
      headers: await headers(),
    });
    return ok({ done: true });
  } catch (error) {
    console.error("[auth] signOutAction", error);
    return fail("Could not sign out. Try again.");
  }
}

async function phoneTaken(phoneNumber: string, exceptUserId?: string) {
  const existing = await db.user.findUnique({
    where: { phoneNumber },
    select: { id: true },
  });
  return Boolean(existing && existing.id !== exceptUserId);
}

export async function ensurePhoneAvailableAction(
  phoneNumber: string,
): Promise<ActionResult<{ phoneNumber: string }>> {
  const normalized = normalizePhone(phoneNumber);
  if (!isValidPhone(normalized))
    return fail("Enter a valid phone number, like 03001234567.");
  if (await phoneTaken(normalized)) {
    return fail("This phone number is already registered");
  }
  return ok({ phoneNumber: normalized });
}

/** Attach or replace a phone without OTP so the user can log in with it. */
export async function updatePhoneAction(
  raw: unknown,
): Promise<ActionResult<{ phoneNumber: string }>> {
  try {
    const session = await requireUser();
    const parsed = updatePhoneSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
    const phoneNumber = normalizePhone(parsed.data.phoneNumber);
    if (!isValidPhone(phoneNumber))
      return fail("Enter a valid phone number, like 03001234567.");
    if (await phoneTaken(phoneNumber, session.user.id)) {
      return fail("This phone number is already registered");
    }
    await db.user.update({
      where: { id: session.user.id },
      data: { phoneNumber, phoneNumberVerified: true },
    });
    return ok({ phoneNumber });
  } catch (error) {
    console.error("[auth] updatePhoneAction", error);
    return failFrom(
      error,
      "Your phone number could not be updated. Please try again.",
    );
  }
}

export async function deleteAccountAction(): Promise<
  ActionResult<{ done: true }>
> {
  try {
    const session = await requireUser();
    const user = session.user as AuthUser;
    if (user.role === ROLES.ADMIN) {
      const admins = await countAdmins();
      if (admins <= 1) {
        return fail("Cannot delete the sole admin account");
      }
    }

    await db.$transaction([
      db.order.updateMany({
        where: { userId: user.id },
        data: { userId: null },
      }),
      db.session.deleteMany({ where: { userId: user.id } }),
      db.account.deleteMany({ where: { userId: user.id } }),
      db.user.delete({ where: { id: user.id } }),
    ]);

    return ok({ done: true });
  } catch (error) {
    console.error("[auth] deleteAccountAction", error);
    return failFrom(
      error,
      "Your account could not be deleted. Please try again.",
    );
  }
}
