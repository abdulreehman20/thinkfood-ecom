"use server";

import { ok } from "@/lib/action-result";
import { listPublicDeliveryAreas } from "@/repositories/delivery";
import { getRestaurantOpen, getTaxPercent } from "@/repositories/settings";

export async function getPublicStorefrontSettingsAction() {
  const [areas, taxPercent, isOpen] = await Promise.all([
    listPublicDeliveryAreas(),
    getTaxPercent(),
    getRestaurantOpen(),
  ]);
  return ok({ areas, taxPercent, isOpen });
}

export async function listPublicDeliveryAreasAction() {
  return ok(await listPublicDeliveryAreas());
}

export async function getTaxPercentAction() {
  return ok({ taxPercent: await getTaxPercent() });
}
