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
      className={cn(
        "relative mx-auto w-[92%] max-w-7xl overflow-x-clip md:w-full md:px-6 md:touch-pan-y lg:w-[80%] lg:px-0 lg:touch-auto",
        className,
      )}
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
              <div className="relative h-[30vh] min-h-40 overflow-hidden rounded-2xl bg-brand-black shadow-lg md:aspect-[16/9] md:h-auto md:min-h-0 md:rounded-3xl lg:aspect-auto lg:h-[70vh] lg:min-h-[22rem]">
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
