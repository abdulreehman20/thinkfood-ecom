import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import { BrandLogo } from "@/components/storefront/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MenuPageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-brand-black text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-black/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-[4.5rem] sm:px-6">
          <BrandLogo size="sm" className="rounded-md" />
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 border-white/40 bg-transparent font-heading text-xs font-bold uppercase text-white hover:bg-white/10 hover:text-primary",
            )}
          >
            <ChevronLeftIcon data-icon="inline-start" className="size-4" />
            Back to Home
          </Link>
        </div>
      </header>

      <p className="border-b border-white/10 bg-white/5 py-2 text-center text-xs text-white/70 sm:text-sm">
        All prices are exclusive of SST
      </p>

      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
