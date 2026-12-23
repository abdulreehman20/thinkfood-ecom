"use client";

import Image from "next/image";
import { isUsableImageSrc, shouldUnoptimizeImage } from "@/lib/product-image";
import { cn } from "@/lib/utils";

type ProductImageProps = {
  src?: string | null;
  alt: string;
  sizes: string;
  fit?: "cover" | "contain";
  className?: string;
  priority?: boolean;
};

export function ProductImage({
  src,
  alt,
  sizes,
  fit = "cover",
  className,
  priority,
}: ProductImageProps) {
  if (!isUsableImageSrc(src)) {
    return (
      <div className={cn("absolute inset-0 bg-muted", className)} aria-hidden />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      unoptimized={shouldUnoptimizeImage(src)}
      className={cn(
        fit === "contain" ? "object-contain" : "object-cover",
        className,
      )}
      sizes={sizes}
    />
  );
}
