"use server";

import { ok } from "@/lib/action-result";
import { listPublicDeliveryAreas } from "@/repositories/delivery";
import { getTaxPercent } from "@/repositories/settings";

export async function getPublicStorefrontSettingsAction() {
  const [areas, taxPercent] = await Promise.all([
    listPublicDeliveryAreas(),
    getTaxPercent(),
  ]);
  return ok({ areas, taxPercent });
}

export async function listPublicDeliveryAreasAction() {
  return ok(await listPublicDeliveryAreas());
}

export async function getTaxPercentAction() {
  return ok({ taxPercent: await getTaxPercent() });
}
