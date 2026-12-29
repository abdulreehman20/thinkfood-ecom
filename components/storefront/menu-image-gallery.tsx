import Image from "next/image";
import { cn } from "@/lib/utils";

const menuImages = [
  { src: "/menu/menu.jpeg", alt: "ThinkFood menu page 1" },
  { src: "/menu/menu-2.jpeg", alt: "ThinkFood menu page 2" },
  { src: "/menu/menu-3.jpeg", alt: "ThinkFood menu page 3" },
] as const;

type MenuImageGalleryProps = {
  className?: string;
};

export function MenuImageGallery({ className }: MenuImageGalleryProps) {
  return (
    <section
      className={cn(
        "mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:gap-8 sm:px-6 sm:py-12",
        className,
      )}
      aria-label="ThinkFood menu"
    >
      {menuImages.map((image) => (
        <div
          key={image.src}
          className="overflow-hidden rounded-2xl bg-[#f5f0e6] shadow-2xl ring-1 ring-white/10"
        >
          <Image
            src={image.src}
            alt={image.alt}
            width={1200}
            height={1697}
            className="h-auto w-full"
            sizes="(max-width: 768px) 100vw, 768px"
            preload={image.src === menuImages[0].src}
            fetchPriority={image.src === menuImages[0].src ? "high" : undefined}
          />
        </div>
      ))}
    </section>
  );
}
