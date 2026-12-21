import { DownloadIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type MenuPdfViewerProps = {
  className?: string;
  pdfSrc?: string;
};

export function MenuPdfViewer({
  className,
  pdfSrc = siteConfig.menuPdf,
}: MenuPdfViewerProps) {
  return (
    <section
      className={cn(
        "mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:px-8",
        className,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold uppercase tracking-tight">
            View our menu
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse the full ThinkFood menu PDF, or download a copy for later.
          </p>
        </div>
        <a
          href={pdfSrc}
          download
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 font-heading text-xs font-extrabold uppercase",
          )}
        >
          <DownloadIcon data-icon="inline-start" className="size-4" />
          Download Menu
        </a>
      </div>

      <div className="overflow-hidden rounded-3xl border border-border bg-muted shadow-sm">
        <iframe
          title="ThinkFood menu PDF"
          src={`${pdfSrc}#view=FitH`}
          className="h-[75vh] w-full border-0 bg-background"
        />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Having trouble viewing the PDF?{" "}
        <a
          href={pdfSrc}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground underline-offset-2 hover:text-primary hover:underline"
        >
          Open it in a new tab
        </a>
        .
      </p>
    </section>
  );
}
