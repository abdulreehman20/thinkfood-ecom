"use client";

import { ChevronRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { accountOrders, type OrderStatus } from "@/lib/dummy/orders";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

const statusLabel: Record<OrderStatus, string> = {
  placed: "Placed",
  confirmed: "Confirmed",
  delivered: "Delivered",
};

const statusClass: Record<OrderStatus, string> = {
  placed: "bg-amber-100 text-amber-900",
  confirmed: "bg-sky-100 text-sky-900",
  delivered: "bg-emerald-100 text-emerald-900",
};

export function OrderHistoryList() {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">
          Order history
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track deliveries and review past ThinkFood orders.
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {accountOrders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/history#${order.id}`}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm transition-colors hover:bg-muted/40 sm:gap-4 sm:p-4"
            >
              <div className="flex shrink-0 -space-x-2">
                {order.thumbs.slice(0, 2).map((thumb) => (
                  <div
                    key={thumb.id}
                    className="relative size-12 overflow-hidden rounded-xl ring-2 ring-card sm:size-14"
                  >
                    <Image
                      src={thumb.image}
                      alt={thumb.name}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                ))}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-heading text-sm font-bold uppercase">
                    Order #{order.id}
                  </p>
                  <Badge
                    className={cn(
                      "border-transparent",
                      statusClass[order.status],
                    )}
                  >
                    {statusLabel[order.status]}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  Placed on {order.placedOn}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground sm:text-sm">
                  {order.itemCount} items · {order.address}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    Total
                  </p>
                  <p className="font-heading text-sm font-extrabold sm:text-base">
                    {formatRs(order.total)}
                  </p>
                </div>
                <span className="flex size-8 items-center justify-center rounded-full bg-muted">
                  <ChevronRightIcon className="size-4" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
