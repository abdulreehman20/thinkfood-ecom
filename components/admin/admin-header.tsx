"use client";

import { BellIcon } from "lucide-react";
import * as React from "react";
import { getAdminNotificationsAction } from "@/actions/dashboard";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Notice = {
  id: string;
  title: string;
  body: string;
  createdAt: Date | string;
  readAt?: Date | string | null;
};

export function AdminHeader() {
  const { data } = useSession();
  const [open, setOpen] = React.useState(false);
  const [notices, setNotices] = React.useState<Notice[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await getAdminNotificationsAction();
      if (!cancelled && result.ok) {
        setNotices(result.data as Notice[]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const unread = notices.filter((n) => !n.readAt).length;
  const name = data?.user?.name ?? "Admin";
  const email = data?.user?.email ?? "";

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/95 px-3 backdrop-blur sm:h-16 sm:px-6">
      <SidebarTrigger className="rounded-xl" aria-label="Toggle sidebar" />
      <div className="min-w-0 flex-1">
        <p className="font-heading text-sm font-extrabold uppercase tracking-wide sm:text-base">
          Admin Portal
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold leading-tight">{name}</p>
          <p className="text-xs text-muted-foreground">{email}</p>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="icon-lg"
          className="relative rounded-full"
          aria-label={
            unread > 0
              ? `Open notifications, ${unread} unread`
              : "Open notifications"
          }
          onClick={() => setOpen(true)}
        >
          <BellIcon className="size-4" />
          {unread > 0 ? (
            <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary font-heading text-[10px] font-extrabold text-primary-foreground">
              {unread}
            </span>
          ) : null}
        </Button>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-heading font-extrabold uppercase">
              Notifications
            </SheetTitle>
            <SheetDescription>
              Recent orders and contact messages.
            </SheetDescription>
          </SheetHeader>
          <ul className="flex flex-col gap-2 px-4 pb-6">
            {notices.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                No notifications yet.
              </li>
            ) : (
              notices.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    "rounded-2xl border border-border p-3",
                    !item.readAt ? "bg-primary/10" : "bg-card",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold">{item.title}</p>
                    <span className="shrink-0 text-[10px] text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.body}
                  </p>
                </li>
              ))
            )}
          </ul>
        </SheetContent>
      </Sheet>
    </header>
  );
}
