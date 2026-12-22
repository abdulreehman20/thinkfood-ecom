import { ChevronRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  type AppOrderStatus,
  ORDER_STATUS_LABEL,
} from "@/constants/order-status";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

export type HistoryOrderCard = {
  orderNumber: string;
  status: string;
  placedAt: Date | string;
  shippingAddress: string;
  total: number;
  items: Array<{
    id: string;
    name: string;
    imageUrl: string;
    quantity: number;
  }>;
};

const statusClass: Record<string, string> = {
  PLACED: "bg-amber-100 text-amber-900",
  PREPARING: "bg-sky-100 text-sky-900",
  OUT_FOR_DELIVERY: "bg-violet-100 text-violet-900",
  READY_FOR_PICKUP: "bg-primary/25 text-foreground",
  DELIVERED: "bg-emerald-100 text-emerald-900",
  PICKED_UP: "bg-emerald-100 text-emerald-900",
  CANCELED: "bg-destructive/10 text-destructive",
};

export function OrderHistoryList({ orders }: { orders: HistoryOrderCard[] }) {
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

      {orders.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
          No orders yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => {
            const itemCount = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0,
            );
            return (
              <li key={order.orderNumber}>
                <Link
                  href={`/history/${order.orderNumber}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm transition-colors hover:bg-muted/40 sm:gap-4 sm:p-4"
                >
                  <div className="flex shrink-0 -space-x-2">
                    {order.items.slice(0, 2).map((thumb) => (
                      <div
                        key={thumb.id}
                        className="relative size-12 overflow-hidden rounded-xl ring-2 ring-card sm:size-14"
                      >
                        <Image
                          src={thumb.imageUrl}
                          alt={thumb.name}
                          fill
                          unoptimized={thumb.imageUrl.startsWith("http")}
                          className="object-cover"
                          sizes="56px"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-bold uppercase">
                        Order #{order.orderNumber}
                      </p>
                      <Badge
                        className={cn(
                          "border-transparent",
                          statusClass[order.status] ?? "bg-muted",
                        )}
                      >
                        {ORDER_STATUS_LABEL[order.status as AppOrderStatus] ??
                          order.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                      Placed on {new Date(order.placedAt).toLocaleString()}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground sm:text-sm">
                      {itemCount} items · {order.shippingAddress}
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
            );
          })}
        </ul>
      )}
    </section>
  );
}
