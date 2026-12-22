import { CheckCircle2Icon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SuccessPageProps = {
  searchParams: Promise<{ order?: string }>;
};

export default async function CheckoutSuccessPage({
  searchParams,
}: SuccessPageProps) {
  const params = await searchParams;
  const orderNumber = params.order?.trim();

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary/20 text-foreground">
        <CheckCircle2Icon className="size-8" />
      </span>
      <h1 className="font-heading text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
        Order placed
      </h1>
      {orderNumber ? (
        <p className="text-sm text-muted-foreground">
          Your order number is{" "}
          <span className="font-heading font-extrabold text-foreground">
            #{orderNumber}
          </span>
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Thanks — your order is on its way to the kitchen.
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/history"
          className={cn(
            buttonVariants({ size: "lg" }),
            "font-heading text-xs font-extrabold uppercase",
          )}
        >
          View order history
        </Link>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "font-heading text-xs font-extrabold uppercase",
          )}
        >
          Back to menu
        </Link>
      </div>
    </main>
  );
}
