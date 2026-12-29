import { db } from "@/lib/db";
import { DEFAULT_TAX_PERCENT } from "@/lib/utils/order-pricing";

export async function getStoreSettings() {
  return db.storeSettings.upsert({
    where: { id: "default" },
    create: { id: "default", taxPercent: DEFAULT_TAX_PERCENT },
    update: {},
  });
}

export async function getTaxPercent() {
  const settings = await getStoreSettings();
  return settings.taxPercent;
}

export async function getRestaurantOpen() {
  const settings = await getStoreSettings();
  return settings.isOpen;
}

export async function upsertRestaurantOpen(isOpen: boolean) {
  return db.storeSettings.upsert({
    where: { id: "default" },
    create: { id: "default", taxPercent: DEFAULT_TAX_PERCENT, isOpen },
    update: { isOpen },
  });
}

export async function upsertTaxPercent(taxPercent: number) {
  return db.storeSettings.upsert({
    where: { id: "default" },
    create: { id: "default", taxPercent },
    update: { taxPercent },
  });
}
