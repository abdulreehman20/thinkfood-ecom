"use client";

import * as React from "react";
import { getPublicStorefrontSettingsAction } from "@/actions/storefront";
import {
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
  const [ready, setReady] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  React.useEffect(() => {
    const stored = readFulfillment();
    setChoice(stored);
    setDialogOpen(!stored);
    setReady(true);
    void (async () => {
      const result = await getPublicStorefrontSettingsAction();
      if (!result.ok) return;
      setAreas(result.data.areas);
      setTaxPercent(result.data.taxPercent);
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
          };
          setChoice(next);
          writeFulfillment(next);
        }
      }
    })();
  }, []);

  function saveChoice(next: FulfillmentChoice) {
    writeFulfillment(next);
    setChoice(next);
    setDialogOpen(false);
  }

  return (
    <FulfillmentContext.Provider
      value={{
        choice,
        areas,
        taxPercent,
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
