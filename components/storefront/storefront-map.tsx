import { ExternalLinkIcon, MapPinIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type StorefrontMapProps = {
  className?: string;
};

export function StorefrontMap({ className }: StorefrontMapProps) {
  return (
    <section
      className={cn(
        "mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8",
        className,
      )}
      aria-labelledby="map-heading"
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Find us
          </p>
          <h2
            id="map-heading"
            className="mt-2 font-heading text-3xl font-extrabold uppercase tracking-tight"
          >
            Our Location
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {siteConfig.address}, {siteConfig.city}
          </p>
        </div>

        <a
          href={siteConfig.maps.openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 font-heading text-xs font-extrabold uppercase",
          )}
        >
          <MapPinIcon data-icon="inline-start" className="size-4" />
          Open location
          <ExternalLinkIcon data-icon="inline-end" className="size-3.5" />
        </a>
      </div>

      <div className="overflow-hidden rounded-3xl border border-border bg-muted shadow-sm">
        <iframe
          title={`Google Map — ${siteConfig.name}`}
          src={siteConfig.maps.embedUrl}
          className="aspect-video w-full border-0 md:aspect-[21/9]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </section>
  );
}
