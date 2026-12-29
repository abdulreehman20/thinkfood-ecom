"use client";

import Image from "next/image";
import * as React from "react";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { heroSlides } from "@/lib/dummy/hero";
import { cn } from "@/lib/utils";

type HeroSliderProps = {
  className?: string;
};

export function HeroSlider({ className }: HeroSliderProps) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [selected, setSelected] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;

    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  React.useEffect(() => {
    if (!api) return;
    const id = window.setInterval(() => {
      api.scrollNext();
    }, 5500);
    return () => window.clearInterval(id);
  }, [api]);

  return (
    <section
      className={cn("relative mx-auto w-[92%] max-w-7xl md:w-[80%]", className)}
      aria-label="Promotional banners"
    >
      <Carousel
        setApi={setApi}
        opts={{ loop: true, align: "start" }}
        className="w-full"
      >
        <CarouselContent className="-ml-0">
          {heroSlides.map((slide) => (
            <CarouselItem key={slide.id} className="pl-0">
              <div className="relative h-[30vh] min-h-40 overflow-hidden rounded-2xl bg-brand-black shadow-lg md:h-[70vh] md:min-h-[22rem] md:rounded-3xl">
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  preload={slide.id === heroSlides[0].id}
                  fetchPriority={
                    slide.id === heroSlides[0].id ? "high" : undefined
                  }
                  className="object-cover"
                  sizes="(max-width: 768px) 92vw, 80vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-brand-black/70 via-brand-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 sm:p-6 md:p-8">
                  <p className="font-heading text-sm font-extrabold tracking-[0.18em] text-primary sm:text-base">
                    ThinkFood
                  </p>
                  <p className="max-w-md text-sm font-medium text-white/90 sm:text-base">
                    Bold late-night Chinese street food.
                  </p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious
          className="left-2 size-9 border-0 bg-black/45 text-white hover:bg-black/60 hover:text-primary disabled:opacity-40 md:left-4 md:size-10"
          variant="secondary"
        />
        <CarouselNext
          className="right-2 size-9 border-0 bg-black/45 text-white hover:bg-black/60 hover:text-primary disabled:opacity-40 md:right-4 md:size-10"
          variant="secondary"
        />
      </Carousel>

      <div
        className="mt-3 flex items-center justify-center gap-2"
        role="tablist"
        aria-label="Banner slides"
      >
        {heroSlides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={selected === index}
            aria-label={`Go to slide ${index + 1}`}
            className={cn(
              "h-2 rounded-full transition-all",
              selected === index
                ? "w-6 bg-primary"
                : "w-2 bg-brand-black/25 hover:bg-brand-black/40",
            )}
            onClick={() => api?.scrollTo(index)}
          />
        ))}
      </div>
    </section>
  );
}
