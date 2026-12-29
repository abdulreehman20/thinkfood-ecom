"use client";

import { BikeIcon, MapPinIcon, NavigationIcon, StoreIcon } from "lucide-react";
import Image from "next/image";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { siteAddress, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const BRANCH = "ThinkFood";
const selectItemClass =
  "data-highlighted:bg-brand-black data-highlighted:text-white data-[selected]:bg-brand-black data-[selected]:text-white data-highlighted:**:text-white data-[selected]:**:text-white focus:bg-brand-black focus:text-white not-data-[variant=destructive]:focus:**:text-white";

function defaultAreaId(
  areas: { id: string; name: string }[],
  currentId?: string,
) {
  if (currentId && areas.some((area) => area.id === currentId))
    return currentId;
  const blockA = areas.find(
    (area) => area.name.trim().toLowerCase() === "block a",
  );
  return blockA?.id ?? areas[0]?.id ?? "";
}

export function FulfillmentDialog() {
  const { areas, choice, dialogOpen, setDialogOpen, saveChoice, ready } =
    useFulfillment();
  const [mode, setMode] = React.useState<"DELIVERY" | "PICKUP">(
    choice?.type ?? "DELIVERY",
  );
  const [areaId, setAreaId] = React.useState("");

  React.useEffect(() => {
    if (!dialogOpen) return;
    setMode(choice?.type ?? "DELIVERY");
    setAreaId(defaultAreaId(areas, choice?.areaId));
  }, [dialogOpen, choice?.type, choice?.areaId, areas]);

  const selectedArea = areas.find((area) => area.id === areaId) ?? areas[0];
  const areaItems = Object.fromEntries(
    areas.map((area) => [area.id, area.name]),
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
      <DialogContent
        className="gap-0 overflow-hidden p-0 sm:max-w-lg"
        showCloseButton={Boolean(choice)}
      >
        <div className="flex items-center justify-center bg-brand-black px-6 py-5">
          <Image
            src="/think.png"
            alt=""
            width={56}
            height={56}
            className="size-12 object-contain"
            preload
            fetchPriority="high"
          />
          <span className="ml-2 font-heading text-2xl font-extrabold tracking-tight text-white">
            Think<span className="text-primary">Food</span>
          </span>
        </div>

        <div className="flex flex-col gap-5 px-6 pt-5 pb-6">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-extrabold">
              How do you want your order?
            </DialogTitle>
            <DialogDescription>
              Choose delivery to your area or pick up from ThinkFood.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 rounded-full bg-muted p-1">
            {(
              [
                { id: "DELIVERY", label: "Delivery", icon: BikeIcon },
                { id: "PICKUP", label: "Pick-Up", icon: StoreIcon },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-full font-heading text-xs font-extrabold",
                  mode === tab.id
                    ? "bg-brand-black text-white"
                    : "text-muted-foreground",
                )}
                onClick={() => setMode(tab.id)}
              >
                <tab.icon className="size-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {mode === "DELIVERY" ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold">
                Please select your location
              </p>
              {areas.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                  Delivery areas are not available yet. Choose pickup instead.
                </p>
              ) : (
                <Select
                  items={areaItems}
                  value={selectedArea?.id ?? ""}
                  onValueChange={(value) => {
                    if (value) setAreaId(value);
                  }}
                >
                  <SelectTrigger className="h-12 w-full rounded-2xl border-border bg-background px-4">
                    <SelectValue placeholder="Please select your location" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {areas.map((area) => (
                      <SelectItem
                        key={area.id}
                        value={area.id}
                        className={selectItemClass}
                      >
                        {area.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button
                type="button"
                className="h-12 rounded-2xl bg-brand-black font-heading text-sm font-extrabold text-white hover:bg-brand-black/90"
                disabled={!selectedArea}
                onClick={() => {
                  if (!selectedArea) return;
                  saveChoice({
                    type: "DELIVERY",
                    areaId: selectedArea.id,
                    areaName: selectedArea.name,
                    fee: selectedArea.fee,
                  });
                }}
              >
                Select
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold">Select Branch</p>
              <Select items={{ ThinkFood: BRANCH }} value={BRANCH}>
                <SelectTrigger className="h-12 w-full rounded-2xl border-border bg-background px-4">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={BRANCH} className={selectItemClass}>
                    {BRANCH}
                  </SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-3 rounded-2xl border border-border bg-muted/40 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-black text-white">
                  <MapPinIcon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-sm font-extrabold">
                    Branch Location
                  </p>
                  <p className="mt-1 text-sm font-medium">6PM - 3AM</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {siteAddress()}
                  </p>
                  <a
                    href={siteConfig.maps.openUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-2"
                  >
                    <NavigationIcon className="size-3.5" />
                    Get Directions
                  </a>
                </div>
              </div>
              <Button
                type="button"
                className="h-12 rounded-2xl bg-brand-black font-heading text-sm font-extrabold text-white hover:bg-brand-black/90"
                onClick={() => saveChoice({ type: "PICKUP", fee: 0 })}
              >
                Select
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
