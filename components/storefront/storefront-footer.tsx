import Link from "next/link";
import { BrandLogo } from "@/components/storefront/brand-logo";
import { footerLegalLinks, footerWebsiteLinks } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function StorefrontFooter() {
  return (
    <footer className="mt-auto bg-brand-black text-white">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8 lg:py-16">
        <div className="col-span-2 flex flex-col gap-4 lg:col-span-1">
          <BrandLogo className="[&_span:last-child]:text-white" />
          <p className="max-w-xs text-sm leading-relaxed text-white/70">
            {siteConfig.description}
          </p>
        </div>

        <div>
          <h3 className="font-heading text-sm font-extrabold uppercase tracking-wide text-primary">
            Website
          </h3>
          <ul className="mt-4 flex flex-col gap-2">
            {footerWebsiteLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-white/75 transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-sm font-extrabold uppercase tracking-wide text-primary">
            Legal
          </h3>
          <ul className="mt-4 flex flex-col gap-2">
            {footerLegalLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-white/75 transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h3 className="font-heading text-sm font-extrabold uppercase tracking-wide text-primary">
            Visit & contact
          </h3>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-white/75">
            {siteConfig.hours.map((row) => (
              <li key={row.label} className="flex justify-between gap-4">
                <span>{row.label}</span>
                <span className="text-right text-white">{row.value}</span>
              </li>
            ))}
            <li>
              <a
                href={siteConfig.phoneHref}
                className="transition-colors hover:text-primary"
              >
                {siteConfig.phone}
              </a>
            </li>
            <li>
              <a
                href={siteConfig.emailHref}
                className="transition-colors hover:text-primary"
              >
                {siteConfig.email}
              </a>
            </li>
            <li className="flex gap-3 pt-2">
              <a
                href={siteConfig.social.instagram}
                className="underline-offset-2 hover:text-primary hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                Instagram
              </a>
              <a
                href={siteConfig.social.facebook}
                className="underline-offset-2 hover:text-primary hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                Facebook
              </a>
              <a
                href={siteConfig.social.tiktok}
                className="underline-offset-2 hover:text-primary hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                TikTok
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-white/50 sm:px-6 lg:px-8">
          © {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
