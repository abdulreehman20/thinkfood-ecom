"use server";

import { revalidatePath } from "next/cache";
import {
  type ActionResult,
  fail,
  failFrom,
  invalid,
  ok,
} from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { limitByIp } from "@/lib/rate-limit";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import {
  createContactMessage,
  deleteContactMessage,
  getContactMessageById,
  listContactMessages,
  markContactRead,
  markContactReplied,
} from "@/repositories/contacts";
import { notifyAdmins } from "@/repositories/notifications";
import {
  contactListQuerySchema,
  contactMessageSchema,
} from "@/validations/contact";

export async function submitContactAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const limited = await limitByIp("contact", 20, 10 * 60 * 1000);
    if (!limited.ok) {
      return fail("Too many messages. Please try again later.");
    }
    const parsed = contactMessageSchema.safeParse(raw);
    if (!parsed.success) {
      return invalid(parsed.error);
    }
    const captchaOk = await verifyRecaptchaToken(parsed.data.captchaToken);
    if (!captchaOk) {
      return fail("Please complete the captcha.");
    }
    const message = await createContactMessage({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      message: parsed.data.message,
    });
    await notifyAdmins({
      type: "contact",
      title: "New contact",
      body: `${message.name}: ${message.message}`,
      href: "/admin/contact",
    });
    revalidatePath("/admin/contact");
    revalidatePath("/admin/dashboard");
    return ok({ id: message.id });
  } catch (error) {
    console.error("[contacts] submit", error);
    return failFrom(error, "Your message could not be sent. Please try again.");
  }
}

export async function listContactsAction(raw?: unknown) {
  await requireAdmin();
  const parsed = contactListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) return invalid(parsed.error);
  return ok(await listContactMessages(parsed.data));
}

export async function getContactAction(id: string) {
  await requireAdmin();
  const contact = await getContactMessageById(id);
  if (!contact) return fail("Contact not found");
  return ok(contact);
}

export async function markContactReadAction(id: string) {
  await requireAdmin();
  await markContactRead(id);
  return ok({ id });
}

export async function markContactRepliedAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const existing = await getContactMessageById(id);
    if (!existing) return fail("Contact not found");
    await markContactReplied(id);
    revalidatePath("/admin/contact");
    return ok({ id });
  } catch (error) {
    console.error("[contacts] replied", error);
    return failFrom(
      error,
      "The message could not be marked as replied. Please try again.",
    );
  }
}

export async function deleteContactAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const existing = await getContactMessageById(id);
    if (!existing) return fail("Contact not found");
    await deleteContactMessage(id);
    revalidatePath("/admin/contact");
    return ok({ id });
  } catch (error) {
    console.error("[contacts] delete", error);
    return failFrom(
      error,
      "The message could not be deleted. Please try again.",
    );
  }
}
