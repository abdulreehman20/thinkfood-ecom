"use server";

import { ok } from "@/lib/action-result";
import { listPublicDeliveryAreas } from "@/repositories/delivery";
import {
  getPublicRestaurantOpen,
  getPublicTaxPercent,
} from "@/repositories/settings";

export async function getPublicStorefrontSettingsAction() {
  const [areas, taxPercent, isOpen] = await Promise.all([
    listPublicDeliveryAreas(),
    getPublicTaxPercent(),
    getPublicRestaurantOpen(),
  ]);
  return ok({ areas, taxPercent, isOpen });
}

export async function listPublicDeliveryAreasAction() {
  return ok(await listPublicDeliveryAreas());
}

export async function getTaxPercentAction() {
  return ok({ taxPercent: await getPublicTaxPercent() });
}
