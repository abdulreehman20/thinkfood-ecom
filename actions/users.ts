"use server";

import { fail, invalid, ok } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { getCustomerById, listCustomers } from "@/repositories/users";
import { userListQuerySchema } from "@/validations/user";

export async function listCustomersAction(raw: unknown) {
  await requireAdmin();
  const parsed = userListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) return invalid(parsed.error);
  return ok(await listCustomers(parsed.data));
}

export async function getCustomerAction(id: string) {
  await requireAdmin();
  const customer = await getCustomerById(id);
  if (!customer) return fail("User not found");
  return ok(customer);
}
