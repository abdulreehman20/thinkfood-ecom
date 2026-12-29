"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { MenuNavTab } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

type CategoryTabsProps = {
  tabs: MenuNavTab[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
};

export function CategoryTabs({
  tabs,
  value,
  onValueChange,
  className,
}: CategoryTabsProps) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);

  function scrollByDir(dir: -1 | 1) {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({
      left: dir * Math.min(280, node.clientWidth * 0.7),
      behavior: "smooth",
    });
  }

  React.useEffect(() => {
    const root = scrollerRef.current;
    if (!root) return;
    const selected = root.querySelector<HTMLElement>(
      `[data-tab-id="${value}"]`,
    );
    selected?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [value]);

  return (
    <div className={cn("relative w-full", className)}>
      <Tabs
        value={value}
        onValueChange={onValueChange}
        className="w-full gap-0"
      >
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="hidden size-11 shrink-0 rounded-full bg-brand-black text-white hover:bg-brand-black/90 hover:text-primary sm:inline-flex"
            aria-label="Scroll categories left"
            onClick={() => scrollByDir(-1)}
          >
            <ChevronLeftIcon className="size-4" />
          </Button>

          <div
            ref={scrollerRef}
            className="no-scrollbar min-w-0 flex-1 overflow-x-auto py-1"
          >
            <TabsList
              variant="default"
              className="h-auto! min-h-9 w-max min-w-full justify-start gap-1.5 rounded-none bg-transparent p-0 sm:min-h-12 sm:gap-2.5"
            >
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  data-tab-id={tab.id}
                  className={cn(
                    "h-8! shrink-0 rounded-full border px-3 py-1.5 font-heading text-[10px] font-bold tracking-wide transition-colors sm:h-12! sm:px-6 sm:py-2.5 sm:text-sm",
                    "border-brand-black bg-brand-black text-white",
                    "data-active:border-primary data-active:bg-primary data-active:text-primary-foreground",
                    "hover:text-white data-active:hover:text-primary-foreground",
                  )}
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="size-8 shrink-0 rounded-full bg-brand-black text-white hover:bg-brand-black/90 hover:text-primary sm:size-11"
            aria-label="Scroll categories right"
            onClick={() => scrollByDir(1)}
          >
            <ChevronRightIcon className="size-4" />
          </Button>
        </div>
      </Tabs>
    </div>
  );
}
