"use client";

import {
  ArrowLeftIcon,
  ClipboardListIcon,
  LogOutIcon,
  MenuIcon,
  UserRoundIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { useAuth } from "@/components/storefront/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { accountSidebarNav } from "@/config/account-navigation";
import { cn } from "@/lib/utils";

const icons = {
  home: ArrowLeftIcon,
  account: UserRoundIcon,
  history: ClipboardListIcon,
  logout: LogOutIcon,
} as const;

function NavLinks({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  return (
    <nav className={cn("flex flex-col gap-1", className)} aria-label="Account">
      {accountSidebarNav.map((item) => {
        const Icon = icons[item.id];
        const active =
          item.id !== "logout" &&
          (pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(`${item.href}/`)));

        const node =
          item.id === "logout" ? (
            <button
              key={item.id}
              type="button"
              className="inline-flex items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
              onClick={() => {
                logout();
                onNavigate?.();
                router.push("/");
              }}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </button>
          ) : (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "inline-flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-black text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              onClick={onNavigate}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );

        return (
          <React.Fragment key={item.id}>
            {node}
            {item.id === "home" || item.id === "history" ? (
              <Separator className="my-2" />
            ) : null}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function AccountSidebar() {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-border pr-6 lg:block">
        <div className="sticky top-28">
          <NavLinks />
        </div>
      </aside>

      <div className="mb-4 lg:hidden">
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={() => setOpen(true)}
        >
          <MenuIcon className="size-4" />
          Account menu
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="left" className="w-full sm:max-w-xs">
            <SheetHeader>
              <SheetTitle className="font-heading font-extrabold uppercase">
                Account
              </SheetTitle>
            </SheetHeader>
            <NavLinks className="px-4 pb-6" onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
