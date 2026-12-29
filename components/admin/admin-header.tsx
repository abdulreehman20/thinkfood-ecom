"use client";

import { BellIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import {
  getAdminNotificationsAction,
  markNotificationReadAction,
} from "@/actions/dashboard";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLiveRefresh } from "@/hooks/use-live-refresh";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Notice = {
  id: string;
  type: string;
  title: string;
  body: string;
  href?: string | null;
  createdAt: Date | string;
  readAt?: Date | string | null;
};

const noticeTime = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Karachi",
});

const noticeDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Karachi",
});

function noticeHeading(item: Notice) {
  const title =
    item.type === "contact"
      ? "New Contact"
      : item.type === "order"
        ? "New Order"
        : item.title;
  return `${title} - ${noticeTime.format(new Date(item.createdAt))}`;
}

type NoticeFilter = "all" | "unread" | "read";

export function AdminHeader() {
  const router = useRouter();
  const { data } = useSession();
  const [open, setOpen] = React.useState(false);
  const [notices, setNotices] = React.useState<Notice[]>([]);
  const [filter, setFilter] = React.useState<NoticeFilter>("all");

  const load = React.useCallback(async () => {
    const result = await getAdminNotificationsAction();
    if (result.ok) setNotices(result.data as Notice[]);
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);
  useLiveRefresh(load);

  const unread = notices.filter((n) => !n.readAt).length;
  const visible = notices.filter((item) => {
    if (filter === "unread") return !item.readAt;
    if (filter === "read") return Boolean(item.readAt);
    return true;
  });
  const name = data?.user?.name ?? "Admin";
  const email = data?.user?.email ?? "";

  async function openNotice(item: Notice) {
    if (item.href) {
      setOpen(false);
      router.push(item.href);
    }
    if (item.readAt) return;
    setNotices((current) =>
      current.map((notice) =>
        notice.id === item.id
          ? { ...notice, readAt: new Date().toISOString() }
          : notice,
      ),
    );
    await markNotificationReadAction(item.id);
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/95 px-3 backdrop-blur sm:h-16 sm:px-6">
      <SidebarTrigger className="rounded-xl" aria-label="Toggle sidebar" />
      <div className="min-w-0 flex-1">
        <p className="font-heading text-sm font-extrabold tracking-wide sm:text-base">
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
          onClick={() => {
            setOpen(true);
            void load();
          }}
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
        <SheetContent
          side="right"
          className="flex h-full w-[90%] max-w-none flex-col data-[side=right]:h-full data-[side=right]:w-[90%] data-[side=right]:max-w-none sm:max-w-md data-[side=right]:sm:max-w-md"
        >
          <SheetHeader>
            <SheetTitle className="font-heading font-extrabold">
              Notifications
            </SheetTitle>
            <SheetDescription>
              New orders and contact messages.
            </SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <Tabs
              value={filter}
              onValueChange={(value) => {
                if (value === "all" || value === "unread" || value === "read") {
                  setFilter(value);
                }
              }}
            >
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unread">Unread</TabsTrigger>
                <TabsTrigger value="read">Read</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <ul className="mt-4 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pb-6">
            {visible.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                No notifications yet.
              </li>
            ) : (
              visible.map((item) => {
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={cn(
                        "w-full rounded-2xl border border-border p-3 text-left",
                        !item.readAt ? "bg-primary/10" : "bg-card",
                      )}
                      onClick={() => void openNotice(item)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold">
                          {noticeHeading(item)}
                        </p>
                        {!item.readAt ? (
                          <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                        ) : null}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {item.body}
                      </p>
                      <p className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                        {noticeDate.format(new Date(item.createdAt))}
                        {item.href ? (
                          <span className="font-semibold text-foreground underline underline-offset-2">
                            {item.type === "order"
                              ? "View order"
                              : "View details"}
                          </span>
                        ) : null}
                      </p>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </SheetContent>
      </Sheet>
    </header>
  );
}
