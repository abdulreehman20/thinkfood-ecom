"use client";

import * as React from "react";
import { getPublicStorefrontSettingsAction } from "@/actions/storefront";
import {
  clearFulfillment,
  FULFILLMENT_TTL_MS,
  type FulfillmentChoice,
  readFulfillment,
  writeFulfillment,
} from "@/lib/fulfillment";
import { DEFAULT_TAX_PERCENT } from "@/lib/utils/order-pricing";

export type PublicDeliveryArea = {
  id: string;
  name: string;
  slug: string;
  fee: number;
};

type FulfillmentContextValue = {
  choice: FulfillmentChoice | null;
  areas: PublicDeliveryArea[];
  taxPercent: number;
  isOpen: boolean;
  ready: boolean;
  dialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
  saveChoice: (choice: FulfillmentChoice) => void;
};

const FulfillmentContext = React.createContext<FulfillmentContextValue | null>(
  null,
);

export function FulfillmentProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [choice, setChoice] = React.useState<FulfillmentChoice | null>(null);
  const [areas, setAreas] = React.useState<PublicDeliveryArea[]>([]);
  const [taxPercent, setTaxPercent] = React.useState(DEFAULT_TAX_PERCENT);
  const [isOpen, setIsOpen] = React.useState(true);
  const [ready, setReady] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const expireIfNeeded = React.useCallback(() => {
    const stored = readFulfillment();
    if (stored) {
      setChoice(stored);
      return stored;
    }
    setChoice(null);
    setDialogOpen(true);
    return null;
  }, []);

  React.useEffect(() => {
    const stored = expireIfNeeded();
    setReady(true);
    void (async () => {
      const result = await getPublicStorefrontSettingsAction();
      if (!result.ok) return;
      setAreas(result.data.areas);
      setTaxPercent(result.data.taxPercent);
      setIsOpen(result.data.isOpen);
      if (stored?.type === "DELIVERY" && stored.areaId) {
        const live = result.data.areas.find(
          (area) => area.id === stored.areaId,
        );
        if (live) {
          const next = {
            type: "DELIVERY" as const,
            areaId: live.id,
            areaName: live.name,
            fee: live.fee,
            savedAt: stored.savedAt,
          };
          setChoice(next);
          writeFulfillment(next);
        }
      }
    })();
  }, [expireIfNeeded]);

  React.useEffect(() => {
    if (!choice?.savedAt) return;
    const remaining = FULFILLMENT_TTL_MS - (Date.now() - choice.savedAt);
    const timer = window.setTimeout(
      () => {
        clearFulfillment();
        setChoice(null);
        setDialogOpen(true);
      },
      Math.max(remaining, 0),
    );
    const onFocus = () => expireIfNeeded();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [choice?.savedAt, expireIfNeeded]);

  function saveChoice(next: FulfillmentChoice) {
    writeFulfillment(next);
    setChoice(readFulfillment());
    setDialogOpen(false);
  }

  return (
    <FulfillmentContext.Provider
      value={{
        choice,
        areas,
        taxPercent,
        isOpen,
        ready,
        dialogOpen,
        setDialogOpen,
        saveChoice,
      }}
    >
      {children}
    </FulfillmentContext.Provider>
  );
}

export function useFulfillment() {
  const context = React.useContext(FulfillmentContext);
  if (!context) {
    throw new Error("useFulfillment must be used within FulfillmentProvider");
  }
  return context;
}
