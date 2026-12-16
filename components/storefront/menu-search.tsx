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
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label="Search menu"
          className="h-12 rounded-full border border-border bg-background pr-14 pl-11 text-base shadow-sm md:h-14 md:text-sm"
        />
        <Button
          type="submit"
          size="icon"
          className="absolute top-1/2 right-1.5 size-9 -translate-y-1/2 rounded-full"
          aria-label="Search"
        >
          <ArrowRightIcon className="size-4" />
        </Button>
      </form>
    </search>
  );
}
