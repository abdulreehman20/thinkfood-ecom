"use client";

import { ArrowRightIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type MenuSearchProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  className?: string;
  placeholder?: string;
};

export function MenuSearch({
  value,
  onChange,
  onSubmit,
  className,
  placeholder = "What do you wanna eat today?",
}: MenuSearchProps) {
  return (
    <search className={cn("relative mx-auto w-full max-w-2xl", className)}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit?.();
        }}
      >
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground sm:left-4" />
        <Input
          data-menu-search=""
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label="Search menu"
          className="h-10 rounded-full border border-border bg-background pr-12 pl-9 text-sm shadow-sm sm:h-12 sm:pl-11 sm:pr-14 md:h-14"
        />
        <Button
          type="submit"
          size="icon"
          className="absolute top-1/2 right-1 size-8 -translate-y-1/2 rounded-full sm:right-1.5 sm:size-9"
          aria-label="Search"
        >
          <ArrowRightIcon className="size-4" />
        </Button>
      </form>
    </search>
  );
}
