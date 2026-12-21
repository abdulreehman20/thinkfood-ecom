"use client";

import { ChevronUpIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ScrollToTopProps = {
  className?: string;
  threshold?: number;
};

export function ScrollToTop({
  className,
  threshold = 480,
}: ScrollToTopProps) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > threshold);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  if (!visible) return null;

  return (
    <Button
      type="button"
      size="icon-lg"
      className={cn(
        "fixed right-4 bottom-4 z-40 rounded-full bg-brand-black text-primary shadow-lg hover:bg-brand-black/90 hover:text-primary sm:right-6 sm:bottom-6",
        className,
      )}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ChevronUpIcon className="size-5" />
    </Button>
  );
}
