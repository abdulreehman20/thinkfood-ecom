import {
  CheckIcon,
  ChefHatIcon,
  CircleXIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  type AppOrderStatus,
  ORDER_STATUS_LABEL,
} from "@/constants/order-status";
import { formatRs } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type OrderDetailProps = {
  order: {
    orderNumber: string;
    status: string;
    placedAt: Date | string;
    fulfillmentType: string;
    shippingAddress: string;
    landmark: string | null;
    paymentType: string;
    paymentStatus: string;
    subtotal: number;
    discountTotal: number;
    taxTotal: number;
    deliveryFee: number;
    total: number;
    items: Array<{
      id: string;
      name: string;
      imageUrl: string;
      quantity: number;
      lineTotal: number;
      specialInstructions: string | null;
    }>;
    statusEvents: Array<{
      id: string;
      status: string;
      createdAt: Date | string;
    }>;
  };
};

function stepsFor(fulfillmentType: string, status: string) {
  if (status === "CANCELED") {
    return [
      { id: "PLACED", label: "Placed", icon: PackageIcon },
      { id: "CANCELED", label: "Canceled", icon: CircleXIcon },
    ];
  }
  if (fulfillmentType === "PICKUP") {
    return [
      { id: "PLACED", label: "Placed", icon: PackageIcon },
      { id: "PREPARING", label: "Preparing", icon: ChefHatIcon },
      { id: "READY_FOR_PICKUP", label: "Ready", icon: CheckIcon },
      { id: "PICKED_UP", label: "Picked Up", icon: CheckIcon },
    ];
  }
  return [
    { id: "PLACED", label: "Placed", icon: PackageIcon },
    { id: "PREPARING", label: "Preparing", icon: ChefHatIcon },
    { id: "OUT_FOR_DELIVERY", label: "Out for delivery", icon: TruckIcon },
    { id: "DELIVERED", label: "Delivered", icon: CheckIcon },
  ];
}

export function OrderDetail({ order }: OrderDetailProps) {
  const steps = stepsFor(order.fulfillmentType, order.status);
  const currentIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === order.status),
  );
  const events =
    order.statusEvents.length > 0
      ? order.statusEvents
      : [{ id: "placed", status: order.status, createdAt: order.placedAt }];

  return (
    <section className="flex flex-col gap-6">
      <Link
        href="/history"
        className="text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        ← Back to orders
      </Link>

      <div>
        <p className="font-heading text-2xl font-extrabold uppercase">
          Order #{order.orderNumber}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {ORDER_STATUS_LABEL[order.status as AppOrderStatus] ?? order.status} ·{" "}
          {new Date(order.placedAt).toLocaleString()}
        </p>
      </div>

      <div className="rounded-3xl bg-brand-black p-5 text-white sm:p-6">
        <p className="font-heading text-sm font-extrabold uppercase tracking-wide">
          Order progress
        </p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const done = index <= currentIndex;
            return (
              <li
                key={step.id}
                className="flex items-center gap-3 sm:flex-col sm:text-center"
              >
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full",
                    done ? "bg-primary text-primary-foreground" : "bg-white/10",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="text-sm font-medium">{step.label}</span>
              </li>
            );
          })}
        </ol>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-primary"
            style={{
              width: `${((currentIndex + 1) / steps.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-border bg-card p-5">
          <h2 className="font-heading text-sm font-extrabold uppercase">
            Items
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <div className="relative size-14 overflow-hidden rounded-xl bg-muted">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    unoptimized={item.imageUrl.startsWith("http")}
                    className="object-cover"
                    sizes="56px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Qty {item.quantity}
                    {item.specialInstructions
                      ? ` · ${item.specialInstructions}`
                      : ""}
                  </p>
                </div>
                <p className="text-sm font-semibold">
                  {formatRs(item.lineTotal)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-border bg-card p-5">
          <h2 className="font-heading text-sm font-extrabold uppercase">
            {order.fulfillmentType === "PICKUP" ? "Pickup" : "Delivery address"}
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            {order.shippingAddress}
          </p>
          {order.landmark ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Landmark: {order.landmark}
            </p>
          ) : null}
        </section>

        <section className="rounded-3xl border border-border bg-card p-5">
          <h2 className="font-heading text-sm font-extrabold uppercase">
            Status history
          </h2>
          <ol className="mt-4 flex flex-col gap-3">
            {events.map((event) => (
              <li key={event.id} className="flex justify-between gap-3 text-sm">
                <span>
                  {ORDER_STATUS_LABEL[event.status as AppOrderStatus] ??
                    event.status}
                </span>
                <span className="text-muted-foreground">
                  {new Date(event.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-3xl border border-border bg-card p-5">
          <h2 className="font-heading text-sm font-extrabold uppercase">
            Payment summary
          </h2>
          <dl className="mt-4 flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatRs(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Discount</dt>
              <dd>− {formatRs(order.discountTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax</dt>
              <dd>{formatRs(order.taxTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd>{formatRs(order.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <dt>Total</dt>
              <dd>{formatRs(order.total)}</dd>
            </div>
            <p className="text-xs text-muted-foreground">
              {order.paymentType} · {order.paymentStatus}
            </p>
          </dl>
        </section>
      </div>
    </section>
  );
}
