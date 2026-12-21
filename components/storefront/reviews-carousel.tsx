"use client";

import { StarIcon } from "lucide-react";
import * as React from "react";
import { GoogleMark } from "@/components/storefront/google-mark";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { Review } from "@/lib/dummy/reviews";
import { cn } from "@/lib/utils";

type ReviewsCarouselProps = {
  reviews: Review[];
  className?: string;
};

function StarRating({ rating }: { rating: number }) {
  return (
    <p className="flex items-center gap-0.5">
      <span className="sr-only">{`${rating} out of 5 stars`}</span>
      {([1, 2, 3, 4, 5] as const).map((star) => (
        <StarIcon
          key={star}
          className={cn(
            "size-3.5",
            star <= rating
              ? "fill-primary text-primary"
              : "fill-transparent text-muted-foreground/40",
          )}
          aria-hidden
        />
      ))}
    </p>
  );
}

export function ReviewsCarousel({ reviews, className }: ReviewsCarouselProps) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (!api || paused) return;
    const id = window.setInterval(() => {
      api.scrollNext();
    }, 4500);
    return () => window.clearInterval(id);
  }, [api, paused]);

  return (
    <section
      className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}
      aria-labelledby="reviews-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="mb-5 flex flex-col gap-1">
        <h2
          id="reviews-heading"
          className="font-heading text-2xl font-extrabold uppercase tracking-tight sm:text-3xl"
        >
          What guests say
        </h2>
        <p className="text-sm text-muted-foreground">
          Recent Google-style reviews — ready to swap for live sync later.
        </p>
      </div>

      <Carousel
        setApi={setApi}
        opts={{ loop: true, align: "start" }}
        className="w-full"
      >
        <CarouselContent className="-ml-3 sm:-ml-4">
          {reviews.map((review) => (
            <CarouselItem
              key={review.id}
              className="basis-[88%] pl-3 sm:basis-1/2 sm:pl-4 lg:basis-1/3"
            >
              <figure className="relative flex h-full flex-col gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm">
                <GoogleMark className="absolute top-4 right-4" />
                <div className="flex items-center gap-3 pr-16">
                  <Avatar size="lg">
                    <AvatarFallback className="bg-brand-black font-heading text-sm font-bold text-primary">
                      {review.authorInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <figcaption className="truncate font-heading text-sm font-bold uppercase">
                      {review.authorName}
                    </figcaption>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <StarRating rating={review.rating} />
                      <span className="text-xs text-muted-foreground">
                        {review.relativeTime}
                      </span>
                    </div>
                  </div>
                </div>
                <blockquote className="text-sm leading-relaxed text-muted-foreground">
                  “{review.text}”
                </blockquote>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-4 flex justify-end gap-2">
          <CarouselPrevious
            className="static translate-y-0 rounded-full"
            variant="secondary"
          />
          <CarouselNext
            className="static translate-y-0 rounded-full"
            variant="secondary"
          />
        </div>
      </Carousel>
    </section>
  );
}
