import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  href?: string;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
};

const sizeClass = {
  sm: "size-8 sm:size-9",
  md: "size-9 sm:size-10",
  lg: "size-10 sm:size-12",
} as const;

const textClass = {
  sm: "text-lg sm:text-xl",
  md: "text-xl sm:text-2xl",
  lg: "text-2xl sm:text-3xl",
} as const;

export function BrandLogo({
  className,
  href = "/",
  size = "lg",
  inverted = false,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        className,
      )}
      aria-label="ThinkFood home"
    >
      <Image
        src="/think.png"
        alt=""
        width={64}
        height={64}
        className={cn("object-contain", sizeClass[size])}
        preload
        fetchPriority="high"
      />
      <span
        className={cn(
          "font-heading font-extrabold tracking-tight",
          textClass[size],
          inverted ? "text-white" : "text-foreground",
        )}
      >
        Think<span className="text-primary">Food</span>
      </span>
    </Link>
  );
}
