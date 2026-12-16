import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  showWordmark?: boolean;
  href?: string;
};

export function BrandLogo({
  className,
  showWordmark = true,
  href = "/",
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        className,
      )}
      aria-label="ThinkFood home"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-xs font-extrabold tracking-tight text-primary-foreground sm:size-10 sm:text-sm">
        TF
      </span>
      {showWordmark ? (
        <span className="font-heading text-base font-extrabold uppercase tracking-tight text-foreground sm:text-lg">
          ThinkFood
        </span>
      ) : null}
    </Link>
  );
}
