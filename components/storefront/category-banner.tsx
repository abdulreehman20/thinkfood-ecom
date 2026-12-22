import Image from "next/image";
import type { MenuCategory } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

type CategoryBannerProps = {
  category: MenuCategory;
  className?: string;
};

export function CategoryBanner({ category, className }: CategoryBannerProps) {
  return (
    <div
      className={cn(
        "relative h-36 w-full overflow-hidden rounded-2xl sm:h-44 md:h-56 md:rounded-3xl",
        className,
      )}
    >
      <Image
        src={category.bannerImage}
        alt={category.label}
        fill
        unoptimized={category.bannerImage.startsWith("http")}
        className="object-cover"
        sizes="(max-width: 1280px) 100vw, 1280px"
      />
    </div>
  );
}
