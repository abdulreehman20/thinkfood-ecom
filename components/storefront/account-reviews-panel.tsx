"use client";

import { BadgeCheckIcon, StarIcon } from "lucide-react";
import Image from "next/image";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  pendingReviews as initialPending,
  submittedReviews as initialSubmitted,
  type PendingReview,
  type SubmittedReview,
} from "@/lib/dummy/account-reviews";
import { cn } from "@/lib/utils";

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {([1, 2, 3, 4, 5] as const).map((star) => (
        <button
          key={star}
          type="button"
          aria-label={`${star} star${star === 1 ? "" : "s"}`}
          aria-pressed={value === star}
          className="rounded-md p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => onChange(star)}
        >
          <StarIcon
            className={cn(
              "size-5",
              star <= value
                ? "fill-primary text-primary"
                : "fill-transparent text-muted-foreground/40",
            )}
          />
        </button>
      ))}
    </div>
  );
}

function PendingCard({
  item,
  onSubmit,
}: {
  item: PendingReview;
  onSubmit: (payload: { id: string; rating: number; text: string }) => void;
}) {
  const [rating, setRating] = React.useState(0);
  const [text, setText] = React.useState("");

  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex gap-3 sm:gap-4">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-20">
          <Image
            src={item.image}
            alt={item.productName}
            fill
            className="object-cover"
            sizes="80px"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-sm font-bold uppercase sm:text-base">
            {item.productName}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Ordered on {item.orderedOn}
          </p>
          <div className="mt-3">
            <StarPicker value={rating} onChange={setRating} />
          </div>
        </div>
      </div>

      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Share what other guests should know."
        className="mt-4 min-h-24 rounded-2xl border border-border bg-background"
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Order #{item.orderId}</p>
        <Button
          type="button"
          className="font-heading text-xs font-extrabold uppercase"
          onClick={() => {
            if (rating < 1) {
              toast.add({
                title: "Pick a rating",
                description: "Select 1–5 stars before submitting.",
                type: "warning",
              });
              return;
            }
            onSubmit({ id: item.id, rating, text: text.trim() });
          }}
        >
          Submit review
        </Button>
      </div>
    </article>
  );
}

function ReviewedCard({ item }: { item: SubmittedReview }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex gap-3 sm:gap-4">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-20">
          <Image
            src={item.image}
            alt={item.productName}
            fill
            className="object-cover"
            sizes="80px"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-heading text-sm font-bold uppercase sm:text-base">
                {item.productName}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                Reviewed on {item.reviewedOn}
              </p>
            </div>
            {item.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                <BadgeCheckIcon className="size-3" />
                Verified purchase
              </span>
            ) : null}
          </div>
          <p className="mt-2 flex items-center gap-0.5">
            <span className="sr-only">{`${item.rating} out of 5 stars`}</span>
            {([1, 2, 3, 4, 5] as const).map((star) => (
              <StarIcon
                key={star}
                className={cn(
                  "size-4",
                  star <= item.rating
                    ? "fill-primary text-primary"
                    : "fill-transparent text-muted-foreground/40",
                )}
                aria-hidden
              />
            ))}
          </p>
          <p className="mt-2 font-heading text-sm font-bold">{item.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {item.text}
          </p>
        </div>
      </div>
    </article>
  );
}

export function AccountReviewsPanel() {
  const [pending, setPending] = React.useState(initialPending);
  const [submitted, setSubmitted] = React.useState(initialSubmitted);

  function handleSubmit(payload: { id: string; rating: number; text: string }) {
    const item = pending.find((entry) => entry.id === payload.id);
    if (!item) return;

    const next: SubmittedReview = {
      id: `sr-${payload.id}`,
      productName: item.productName,
      image: item.image,
      reviewedOn: "Just now",
      rating: payload.rating,
      title: payload.text ? payload.text.slice(0, 40) : "Guest review",
      text: payload.text || "Thanks for the great meal!",
      verified: true,
    };

    setPending((current) => current.filter((entry) => entry.id !== payload.id));
    setSubmitted((current) => [next, ...current]);
    toast.add({
      title: "Review submitted",
      description: "Thanks for rating your order.",
      type: "success",
    });
  }

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">
          Ratings & reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Rate recent dishes and manage reviews from past orders.
        </p>
      </div>

      <Tabs defaultValue="to-review">
        <TabsList className="h-auto gap-2 rounded-full bg-transparent p-0">
          <TabsTrigger
            value="to-review"
            className="rounded-full border border-transparent px-4 py-2 data-active:border-border data-active:bg-muted"
          >
            To review ({pending.length})
          </TabsTrigger>
          <TabsTrigger
            value="reviewed"
            className="rounded-full border border-transparent px-4 py-2 data-active:border-border data-active:bg-muted"
          >
            Reviewed ({submitted.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="to-review" className="mt-5 flex flex-col gap-4">
          {pending.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              You’re all caught up — nothing left to review.
            </p>
          ) : (
            pending.map((item) => (
              <PendingCard key={item.id} item={item} onSubmit={handleSubmit} />
            ))
          )}
        </TabsContent>

        <TabsContent value="reviewed" className="mt-5 flex flex-col gap-4">
          {submitted.map((item) => (
            <ReviewedCard key={item.id} item={item} />
          ))}
        </TabsContent>
      </Tabs>
    </section>
  );
}
