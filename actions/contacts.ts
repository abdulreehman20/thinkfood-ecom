"use server";

import { revalidatePath } from "next/cache";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import {
  createContactMessage,
  listContactMessages,
  markContactRead,
} from "@/repositories/contacts";
import { contactMessageSchema } from "@/validations/contact";

export async function submitContactAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const parsed = contactMessageSchema.safeParse(raw);
    if (!parsed.success) {
      return fail("Invalid contact form", {
        form: parsed.error.issues.map((i) => i.message),
      });
    }
    const message = await createContactMessage(parsed.data);
    revalidatePath("/admin");
    return ok({ id: message.id });
  } catch (error) {
    console.error("[contacts] submit", error);
    return fail(error instanceof Error ? error.message : "Submit failed");
  }
}

export async function listContactsAction(raw?: unknown) {
  await requireAdmin();
  const page =
    typeof raw === "object" && raw && "page" in raw
      ? Number((raw as { page?: number }).page)
      : 1;
  return ok(await listContactMessages({ page }));
}

export async function markContactReadAction(id: string) {
  await requireAdmin();
  await markContactRead(id);
  return ok({ id });
}
