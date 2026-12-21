"use server";

import { headers } from "next/headers";
import { hashPassword } from "better-auth/crypto";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { auth, getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ROLES } from "@/constants/roles";
import { bootstrapAdminSchema } from "@/validations/auth";
import { countAdmins, findUserByEmail, promoteToAdmin } from "@/repositories/users";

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
      return fail("Invalid bootstrap credentials", {
        form: parsed.error.issues.map((i) => i.message),
      });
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

    // Ensure still only one admin (race guard)
    const after = await countAdmins();
    if (after > 1) {
      console.error("[auth] bootstrap race — multiple admins detected");
      return fail("Bootstrap conflict — contact support");
    }

    return ok({ userId });
  } catch (error) {
    console.error("[auth] bootstrapAdminAction", error);
    return fail(error instanceof Error ? error.message : "Bootstrap failed");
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
    return fail("Sign out failed");
  }
}
