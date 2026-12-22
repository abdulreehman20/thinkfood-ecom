"use client";

import { BikeIcon, MapPinIcon, StoreIcon } from "lucide-react";
import * as React from "react";
import { useFulfillment } from "@/components/storefront/providers/fulfillment-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

export function FulfillmentDialog() {
  const { areas, choice, dialogOpen, setDialogOpen, saveChoice, ready } =
    useFulfillment();
  const [mode, setMode] = React.useState<"DELIVERY" | "PICKUP" | null>(
    choice?.type ?? null,
  );
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (dialogOpen) {
      setMode(choice?.type ?? null);
      setQuery("");
    }
  }, [dialogOpen, choice?.type]);

  const filtered = areas.filter((area) =>
    area.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  if (!ready) return null;

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(open) => {
        if (!choice && !open) return;
        setDialogOpen(open);
      }}
    >
      <DialogContent className="sm:max-w-lg" showCloseButton={Boolean(choice)}>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-extrabold uppercase">
            How do you want your order?
          </DialogTitle>
          <DialogDescription>
            Choose delivery to your area or pick up from ThinkFood.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className={cn(
              "rounded-2xl border-2 px-4 py-4 text-left",
              mode === "DELIVERY"
                ? "border-primary bg-primary/10"
                : "border-border",
            )}
            onClick={() => setMode("DELIVERY")}
          >
            <BikeIcon className="mb-2 size-5" />
            <p className="font-heading text-sm font-extrabold uppercase">
              Delivery
            </p>
          </button>
          <button
            type="button"
            className={cn(
              "rounded-2xl border-2 px-4 py-4 text-left",
              mode === "PICKUP"
                ? "border-primary bg-primary/10"
                : "border-border",
            )}
            onClick={() => setMode("PICKUP")}
          >
            <StoreIcon className="mb-2 size-5" />
            <p className="font-heading text-sm font-extrabold uppercase">
              Pick-Up
            </p>
          </button>
        </div>

        {mode === "DELIVERY" ? (
          <div className="flex flex-col gap-3">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your area…"
              className="h-10 rounded-2xl"
            />
            <ul className="max-h-56 overflow-auto rounded-2xl border border-border">
              {filtered.length === 0 ? (
                <li className="px-3 py-4 text-sm text-muted-foreground">
                  No matching areas.
                </li>
              ) : (
                filtered.map((area) => (
                  <li key={area.id}>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-muted"
                      onClick={() =>
                        saveChoice({
                          type: "DELIVERY",
                          areaId: area.id,
                          areaName: area.name,
                          fee: area.fee,
                        })
                      }
                    >
                      <span>{area.name}</span>
                      <span className="font-semibold">
                        {formatRs(area.fee)}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        ) : null}

        {mode === "PICKUP" ? (
          <div className="rounded-2xl border border-border bg-muted/40 p-4">
            <p className="inline-flex items-start gap-2 text-sm">
              <MapPinIcon className="mt-0.5 size-4 shrink-0" />
              <span>
                {siteConfig.address}
                <br />
                {siteConfig.city}
              </span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => window.open(siteConfig.maps.openUrl, "_blank")}
              >
                Get Directions
              </Button>
              <Button
                type="button"
                onClick={() => saveChoice({ type: "PICKUP", fee: 0 })}
              >
                Continue with pickup
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
