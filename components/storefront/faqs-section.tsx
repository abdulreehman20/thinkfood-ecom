"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { contactFaqs, type FaqItem } from "@/lib/content/faqs";
import { cn } from "@/lib/utils";

type FaqsSectionProps = {
  faqs?: FaqItem[];
  className?: string;
  id?: string;
};

export function FaqsSection({
  faqs = contactFaqs,
  className,
  id = "faqs",
}: FaqsSectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-28 bg-muted/40 px-4 py-12 sm:px-6 sm:py-16 lg:px-8",
        className,
      )}
      aria-labelledby="faqs-heading"
    >
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-8 text-center">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Support
          </p>
          <h2
            id="faqs-heading"
            className="mt-2 font-heading text-3xl font-extrabold uppercase tracking-tight sm:text-4xl"
          >
            Frequently Asked Questions
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
            Quick answers about hours, payments, deals, events, and dining at
            ThinkFood.
          </p>
        </div>

        <Accordion multiple className="rounded-3xl border-border bg-background">
          {faqs.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id} className="px-1">
              <AccordionTrigger
                className={cn(
                  "gap-3 px-4 py-4 hover:no-underline",
                  "**:data-[slot=accordion-trigger-icon]:hidden",
                )}
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-black text-primary">
                  <PlusIcon className="size-3.5 group-aria-expanded/accordion-trigger:hidden" />
                  <MinusIcon className="hidden size-3.5 group-aria-expanded/accordion-trigger:inline" />
                </span>
                <span className="flex-1 font-heading text-sm font-bold uppercase tracking-wide text-foreground sm:text-base">
                  {faq.question}
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pl-[3.25rem] text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
