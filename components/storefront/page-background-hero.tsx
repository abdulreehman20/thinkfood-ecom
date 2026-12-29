import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type PageBackgroundHeroProps = {
  title: string;
  imageSrc?: string;
  className?: string;
  /** Visual height of the hero band */
  height?: "sm" | "md" | "lg";
};

const heightClass = {
  sm: "min-h-[28vh] sm:min-h-[32vh]",
  md: "min-h-[36vh] sm:min-h-[42vh]",
  lg: "min-h-[44vh] sm:min-h-[52vh]",
} as const;

export function PageBackgroundHero({
  title,
  imageSrc = siteConfig.pageBackground,
  className,
  height = "md",
}: PageBackgroundHeroProps) {
  return (
    <section
      className={cn(
        "relative isolate flex w-full items-center justify-center overflow-hidden",
        heightClass[height],
        className,
      )}
      aria-labelledby="page-hero-title"
    >
      <Image
        src={imageSrc}
        alt=""
        fill
        preload
        fetchPriority="high"
        className="object-cover"
        sizes="100vw"
        aria-hidden
      />
      <div className="absolute inset-0 bg-brand-black/65" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-background/35 to-transparent sm:h-20" />

      <h1
        id="page-hero-title"
        className="relative z-10 px-6 text-center font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl"
      >
        {title}
      </h1>
    </section>
  );
}
