"use server";

import { headers } from "next/headers";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { auth, requireAdmin } from "@/lib/auth";
import { countAdmins } from "@/repositories/users";
import {
  revokeSessionSchema,
  updateAdminNameSchema,
} from "@/validations/settings";
import { changeEmailSchema, changePasswordSchema } from "@/validations/auth";

export async function getAdminSettingsAction() {
  const session = await requireAdmin();
  const sessions = await auth.api.listSessions({
    headers: await headers(),
  });
  return ok({
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
    },
    sessions,
  });
}

export async function updateAdminNameAction(
  raw: unknown,
): Promise<ActionResult<{ name: string }>> {
  try {
    await requireAdmin();
    const parsed = updateAdminNameSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid name");
    await auth.api.updateUser({
      body: { name: parsed.data.name },
      headers: await headers(),
    });
    return ok({ name: parsed.data.name });
  } catch (error) {
    console.error("[settings] updateName", error);
    return fail(error instanceof Error ? error.message : "Update failed");
  }
}

export async function changeAdminPasswordAction(
  raw: unknown,
): Promise<ActionResult<{ done: true }>> {
  try {
    await requireAdmin();
    const parsed = changePasswordSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid password payload");
    await auth.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
      },
      headers: await headers(),
    });
    return ok({ done: true });
  } catch (error) {
    console.error("[settings] changePassword", error);
    return fail(error instanceof Error ? error.message : "Password change failed");
  }
}

export async function requestAdminEmailChangeAction(
  raw: unknown,
): Promise<ActionResult<{ sent: true }>> {
  try {
    await requireAdmin();
    const parsed = changeEmailSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid email");
    await auth.api.changeEmail({
      body: { newEmail: parsed.data.newEmail },
      headers: await headers(),
    });
    return ok({ sent: true });
  } catch (error) {
    console.error("[settings] changeEmail", error);
    return fail(error instanceof Error ? error.message : "Email change failed");
  }
}

export async function revokeSessionAction(
  raw: unknown,
): Promise<ActionResult<{ done: true }>> {
  try {
    await requireAdmin();
    const parsed = revokeSessionSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid session");
    await auth.api.revokeSession({
      body: { token: parsed.data.token },
      headers: await headers(),
    });
    return ok({ done: true });
  } catch (error) {
    console.error("[settings] revokeSession", error);
    return fail(error instanceof Error ? error.message : "Revoke failed");
  }
}

export async function revokeOtherSessionsAction(): Promise<
  ActionResult<{ done: true }>
> {
  try {
    await requireAdmin();
    await auth.api.revokeOtherSessions({
      headers: await headers(),
    });
    return ok({ done: true });
  } catch (error) {
    console.error("[settings] revokeOtherSessions", error);
    return fail(error instanceof Error ? error.message : "Revoke failed");
  }
}

/** Block deleting the sole admin without a transfer flow. */
export async function deleteAdminAccountGuardAction(): Promise<
  ActionResult<{ allowed: boolean }>
> {
  await requireAdmin();
  const admins = await countAdmins();
  if (admins <= 1) {
    return fail("Cannot delete the sole admin account");
  }
  return ok({ allowed: true });
}
