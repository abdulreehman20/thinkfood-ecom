import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  href?: string;
  /** Visual size for navbar vs menu chrome */
  size?: "sm" | "md" | "lg";
};

const sizeClass = {
  sm: "h-9 w-auto sm:h-10",
  md: "h-10 w-auto sm:h-12",
  lg: "h-12 w-auto sm:h-14",
} as const;

export function BrandLogo({
  className,
  href = "/",
  size = "lg",
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        className,
      )}
      aria-label="ThinkFood home"
    >
      <Image
        src="/logo.jpeg"
        alt="ThinkFood"
        width={280}
        height={100}
        className={cn("object-contain object-left", sizeClass[size])}
        priority
      />
    </Link>
  );
}
