"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import {
  createDeliveryArea,
  deleteDeliveryArea,
  getDeliveryAreaById,
  listDeliveryAreas,
  updateDeliveryArea,
} from "@/repositories/delivery";
import {
  deliveryAreaInputSchema,
  deliveryListQuerySchema,
} from "@/validations/delivery";

const deliveryAreaUpdateSchema = deliveryAreaInputSchema.extend({
  id: z.string().min(1),
});

function revalidateDelivery() {
  revalidatePath("/admin/delivery");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
}

export async function listDeliveryAreasAction(raw: unknown) {
  await requireAdmin();
  const parsed = deliveryListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) return fail("Invalid query");
  return ok(await listDeliveryAreas(parsed.data));
}

export async function getDeliveryAreaAction(id: string) {
  await requireAdmin();
  const area = await getDeliveryAreaById(id);
  if (!area) return fail("Area not found");
  return ok(area);
}

export async function createDeliveryAreaAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const parsed = deliveryAreaInputSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid area");
    const area = await createDeliveryArea(parsed.data);
    revalidateDelivery();
    return ok({ id: area.id });
  } catch (error) {
    console.error("[delivery] create", error);
    return fail(error instanceof Error ? error.message : "Create failed");
  }
}

export async function updateDeliveryAreaAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const parsed = deliveryAreaUpdateSchema.safeParse(raw);
    if (!parsed.success) return fail("Invalid area");
    const updated = await updateDeliveryArea(parsed.data.id, {
      name: parsed.data.name,
      fee: parsed.data.fee,
    });
    if (!updated) return fail("Area not found");
    revalidateDelivery();
    return ok({ id: updated.id });
  } catch (error) {
    console.error("[delivery] update", error);
    return fail(error instanceof Error ? error.message : "Update failed");
  }
}

export async function deleteDeliveryAreaAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const existing = await getDeliveryAreaById(id);
    if (!existing) return fail("Area not found");
    await deleteDeliveryArea(id);
    revalidateDelivery();
    return ok({ id });
  } catch (error) {
    console.error("[delivery] delete", error);
    return fail(error instanceof Error ? error.message : "Delete failed");
  }
}
