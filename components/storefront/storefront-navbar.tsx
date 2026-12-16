"use client";

import {
  LogInIcon,
  MenuIcon,
  PhoneIcon,
  ShoppingBagIcon,
  UserRoundIcon,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { BrandLogo } from "@/components/storefront/brand-logo";
import { useAuth } from "@/components/storefront/providers/auth-provider";
import { useCart } from "@/components/storefront/providers/cart-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { accountNav, mainNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

function CartIconButton({
  className,
  onClick,
  count,
}: {
  className?: string;
  onClick: () => void;
  count: number;
}) {
  return (
    <Button
      variant="secondary"
      size="icon-lg"
      className={cn(
        "relative rounded-full bg-brand-black text-white hover:bg-brand-black/90 hover:text-primary",
        className,
      )}
      aria-label={count > 0 ? `Open cart, ${count} items` : "Open cart"}
      onClick={onClick}
    >
      <ShoppingBagIcon className="size-4" />
      {count > 0 ? (
        <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-primary font-heading text-[10px] font-extrabold text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Button>
  );
}

export function StorefrontNavbar() {
  const { itemCount, setOpen: setCartOpen } = useCart();
  const { isAuthenticated, setOpen: setAuthOpen } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-[10vh] min-h-14 max-h-20 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 font-heading text-sm font-bold uppercase tracking-wide text-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <CartIconButton count={itemCount} onClick={() => setCartOpen(true)} />

          <a
            href={siteConfig.phoneHref}
            aria-label={`Call ${siteConfig.phone}`}
            className={cn(
              buttonVariants({ variant: "secondary", size: "icon-lg" }),
              "rounded-full bg-brand-black text-white hover:bg-brand-black/90 hover:text-primary",
            )}
          >
            <PhoneIcon className="size-4" />
          </a>

          {isAuthenticated ? (
            <Button
              variant="secondary"
              size="lg"
              className="hidden rounded-full bg-brand-black px-4 font-heading text-xs font-bold uppercase text-white hover:bg-brand-black/90 hover:text-primary sm:inline-flex"
              render={<Link href={accountNav[0].href} />}
            >
              <UserRoundIcon data-icon="inline-start" className="size-4" />
              Orders
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="lg"
              className="hidden rounded-full bg-brand-black px-4 font-heading text-xs font-bold uppercase text-white hover:bg-brand-black/90 hover:text-primary sm:inline-flex"
              onClick={() => setAuthOpen(true)}
            >
              <LogInIcon data-icon="inline-start" className="size-4" />
              Login
            </Button>
          )}

          <Button
            variant="secondary"
            size="icon-lg"
            className="rounded-full bg-brand-black text-white hover:bg-brand-black/90 hover:text-primary sm:hidden"
            aria-label={isAuthenticated ? "Account" : "Login or register"}
            onClick={() => setAuthOpen(true)}
          >
            {isAuthenticated ? (
              <UserRoundIcon className="size-4" />
            ) : (
              <LogInIcon className="size-4" />
            )}
          </Button>

          <Button
            variant="secondary"
            size="icon-lg"
            className="rounded-full bg-brand-black text-white hover:bg-brand-black/90 hover:text-primary md:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon className="size-4" />
          </Button>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-full sm:max-w-sm">
          <SheetHeader>
            <SheetTitle className="font-heading text-lg font-extrabold uppercase">
              Menu
            </SheetTitle>
            <SheetDescription>Navigate ThinkFood</SheetDescription>
          </SheetHeader>
          <nav className="flex flex-col gap-1 px-4 pb-6" aria-label="Mobile">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-2xl px-4 py-3 font-heading text-base font-bold uppercase tracking-wide hover:bg-muted"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <Link
                href={accountNav[0].href}
                className="rounded-2xl px-4 py-3 font-heading text-base font-bold uppercase tracking-wide hover:bg-muted"
                onClick={() => setMobileOpen(false)}
              >
                Orders
              </Link>
            ) : null}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
