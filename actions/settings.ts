"use server";

import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import {
  type ActionResult,
  fail,
  failFrom,
  invalid,
  ok,
} from "@/lib/action-result";
import { auth, requireAdmin } from "@/lib/auth";
import {
  getStoreSettings,
  upsertRestaurantOpen,
  upsertTaxPercent,
} from "@/repositories/settings";
import { countAdmins } from "@/repositories/users";
import { changeEmailSchema, changePasswordSchema } from "@/validations/auth";
import {
  restaurantOpenSchema,
  revokeSessionSchema,
  taxPercentSchema,
  updateAdminNameSchema,
} from "@/validations/settings";

export async function getAdminSettingsAction() {
  const session = await requireAdmin();
  const settings = await getStoreSettings();
  let sessions: Awaited<ReturnType<typeof auth.api.listSessions>> = [];
  try {
    sessions = await auth.api.listSessions({
      headers: await headers(),
    });
  } catch (error) {
    console.error("[settings] listSessions", error);
  }
  return ok({
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      phoneNumber:
        (session.user as { phoneNumber?: string | null }).phoneNumber ?? null,
    },
    sessions,
    taxPercent: settings.taxPercent,
    isOpen: settings.isOpen,
  });
}

export async function updateRestaurantOpenAction(
  raw: unknown,
): Promise<ActionResult<{ isOpen: boolean }>> {
  try {
    await requireAdmin();
    const parsed = restaurantOpenSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
    const settings = await upsertRestaurantOpen(parsed.data.isOpen);
    updateTag("settings");
    revalidatePath("/");
    revalidatePath("/checkout");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/settings");
    return ok({ isOpen: settings.isOpen });
  } catch (error) {
    console.error("[settings] restaurantOpen", error);
    return failFrom(
      error,
      "The restaurant status could not be saved. Please try again.",
    );
  }
}

export async function updateTaxPercentAction(
  raw: unknown,
): Promise<ActionResult<{ taxPercent: number }>> {
  try {
    await requireAdmin();
    const parsed = taxPercentSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
    const settings = await upsertTaxPercent(parsed.data.taxPercent);
    updateTag("settings");
    revalidatePath("/");
    revalidatePath("/checkout");
    return ok({ taxPercent: settings.taxPercent });
  } catch (error) {
    console.error("[settings] tax", error);
    return failFrom(
      error,
      "The tax percentage could not be saved. Please try again.",
    );
  }
}

export async function updateAdminNameAction(
  raw: unknown,
): Promise<ActionResult<{ name: string }>> {
  try {
    await requireAdmin();
    const parsed = updateAdminNameSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
    await auth.api.updateUser({
      body: { name: parsed.data.name },
      headers: await headers(),
    });
    return ok({ name: parsed.data.name });
  } catch (error) {
    console.error("[settings] updateName", error);
    return failFrom(error, "Your name could not be updated. Please try again.");
  }
}

export async function changeAdminPasswordAction(
  raw: unknown,
): Promise<ActionResult<{ done: true }>> {
  try {
    await requireAdmin();
    const parsed = changePasswordSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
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
    return failFrom(
      error,
      "Your password could not be changed. Please try again.",
    );
  }
}

export async function requestAdminEmailChangeAction(
  raw: unknown,
): Promise<ActionResult<{ sent: true }>> {
  try {
    await requireAdmin();
    const parsed = changeEmailSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
    await auth.api.changeEmail({
      body: { newEmail: parsed.data.newEmail },
      headers: await headers(),
    });
    return ok({ sent: true });
  } catch (error) {
    console.error("[settings] changeEmail", error);
    return failFrom(
      error,
      "The email change could not be started. Please try again.",
    );
  }
}

export async function revokeSessionAction(
  raw: unknown,
): Promise<ActionResult<{ done: true }>> {
  try {
    await requireAdmin();
    const parsed = revokeSessionSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
    await auth.api.revokeSession({
      body: { token: parsed.data.token },
      headers: await headers(),
    });
    return ok({ done: true });
  } catch (error) {
    console.error("[settings] revokeSession", error);
    return failFrom(
      error,
      "That session could not be signed out. Please try again.",
    );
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
    return failFrom(
      error,
      "Your other sessions could not be signed out. Please try again.",
    );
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
