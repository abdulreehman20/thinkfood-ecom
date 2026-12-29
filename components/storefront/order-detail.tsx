import {
  CalendarIcon,
  CheckIcon,
  ChefHatIcon,
  CircleXIcon,
  CreditCardIcon,
  MapPinIcon,
  PackageIcon,
  ShoppingBagIcon,
  TruckIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ProductImage } from "@/components/product-image";
import { Separator } from "@/components/ui/separator";
import {
  type AppOrderStatus,
  ORDER_STATUS_LABEL,
} from "@/constants/order-status";
import {
  type AppPaymentStatus,
  type AppPaymentType,
  PAYMENT_STATUS_LABEL,
} from "@/constants/payment-status";
import { productSizeLabel } from "@/constants/product-sizes";
import { formatRs } from "@/lib/format-currency";
import { formatDisplayName } from "@/lib/format-display-name";
import { cn } from "@/lib/utils";

const PAYMENT_TYPE_LABEL: Record<AppPaymentType, string> = {
  COD: "Cash on Delivery",
  ONLINE: "Online",
};

type OrderDetailProps = {
  order: {
    orderNumber: string;
    status: string;
    placedAt: Date | string;
    fulfillmentType: string;
    canceledAt: Date | string | null;
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    landmark: string | null;
    deliveryInstructions: string | null;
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
      unitPrice: number;
      lineTotal: number;
      size: string | null;
      specialInstructions: string | null;
    }>;
    statusEvents: Array<{
      id: string;
      status: string;
      createdAt: Date | string;
    }>;
  };
};

function formatWhen(value: Date | string) {
  return new Date(value).toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function statusLabel(status: string) {
  return ORDER_STATUS_LABEL[status as AppOrderStatus] ?? status;
}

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

function OrderCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof ShoppingBagIcon;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <h2 className="flex items-center gap-2 font-heading text-base font-extrabold tracking-tight">
        <Icon className="size-4 text-muted-foreground" aria-hidden />
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function OrderDetail({ order }: OrderDetailProps) {
  const events =
    order.statusEvents.length > 0
      ? order.statusEvents
      : [{ id: "placed", status: "PLACED", createdAt: order.placedAt }];
  const steps = stepsFor(order.fulfillmentType, order.status);
  const currentIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === order.status),
  );
  const timeline =
    order.status === "CANCELED"
      ? [
          ...events.map((event) => ({
            id: event.id,
            label: statusLabel(event.status),
            at: event.createdAt as Date | string | null,
          })),
          ...(events.some((event) => event.status === "CANCELED")
            ? []
            : [
                {
                  id: "canceled",
                  label: "Canceled",
                  at: order.canceledAt ?? order.placedAt,
                },
              ]),
        ]
      : steps
          .filter((_, index) => index <= currentIndex)
          .map((step) => {
            const event = [...events]
              .reverse()
              .find((item) => item.status === step.id);
            return {
              id: step.id,
              label: statusLabel(step.id),
              at:
                event?.createdAt ??
                (step.id === "PLACED" ? order.placedAt : null),
            };
          });
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const paymentType =
    PAYMENT_TYPE_LABEL[order.paymentType as AppPaymentType] ??
    order.paymentType;
  const paymentStatus =
    PAYMENT_STATUS_LABEL[order.paymentStatus as AppPaymentStatus] ??
    order.paymentStatus;

  return (
    <section className="flex flex-col gap-6">
      <Link
        href="/history"
        className="text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        ← Back to orders
      </Link>

      <div>
        <p className="font-heading text-2xl font-extrabold">
          Order #{order.orderNumber}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {statusLabel(order.status)} · {formatWhen(order.placedAt)}
        </p>
      </div>

      <div className="rounded-3xl bg-brand-black p-5 text-white sm:p-6">
        <p className="font-heading text-sm font-extrabold tracking-wide">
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

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <OrderCard title={`Items (${itemCount})`} icon={ShoppingBagIcon}>
            <ul className="flex flex-col gap-4">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <ProductImage
                      src={item.imageUrl}
                      alt={formatDisplayName(item.name)}
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {formatDisplayName(item.name)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Qty: {item.quantity} · {formatRs(item.unitPrice)}
                      {item.size
                        ? ` · Size: ${productSizeLabel(item.size)}`
                        : ""}
                    </p>
                    {item.specialInstructions ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Note: {item.specialInstructions}
                      </p>
                    ) : null}
                  </div>
                  <p className="shrink-0 text-sm font-semibold">
                    {formatRs(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>
          </OrderCard>

          <OrderCard title="Status History" icon={CalendarIcon}>
            <ol className="flex flex-col">
              {timeline.map((step, index) => {
                const last = index === timeline.length - 1;
                return (
                  <li key={step.id} className="flex gap-3">
                    <div className="flex w-4 flex-col items-center">
                      <span className="mt-1 size-2.5 shrink-0 rounded-full bg-emerald-600" />
                      {last ? null : (
                        <span className="mt-1 w-px flex-1 bg-emerald-600/40" />
                      )}
                    </div>
                    <div className={cn("min-w-0 pb-5", last && "pb-0")}>
                      <p className="text-sm font-semibold text-foreground">
                        {step.label}
                      </p>
                      {step.at ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatWhen(step.at)}
                        </p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </OrderCard>
        </div>

        <div className="flex flex-col gap-4">
          <OrderCard
            title={
              order.fulfillmentType === "PICKUP" ? "Pickup" : "Delivery Address"
            }
            icon={MapPinIcon}
          >
            <div className="flex flex-col gap-1.5 text-sm">
              <p className="font-semibold text-foreground">
                {order.customerName}
              </p>
              <p className="text-muted-foreground">{order.shippingAddress}</p>
              {order.landmark ? (
                <p className="text-muted-foreground">{order.landmark}</p>
              ) : null}
              <p className="text-muted-foreground">{order.customerPhone}</p>
              {order.deliveryInstructions ? (
                <p className="mt-1 whitespace-pre-wrap rounded-lg bg-muted px-3 py-2 text-muted-foreground">
                  <span className="font-medium text-foreground">
                    Instructions:
                  </span>{" "}
                  {order.deliveryInstructions}
                </p>
              ) : null}
            </div>
          </OrderCard>

          <OrderCard title="Payment Summary" icon={CreditCardIcon}>
            <dl className="flex flex-col gap-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Payment Method</dt>
                <dd className="font-medium">{paymentType}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Payment Status</dt>
                <dd
                  className={cn(
                    "font-medium",
                    order.paymentStatus === "PAID" && "text-emerald-600",
                  )}
                >
                  {paymentStatus}
                </dd>
              </div>
              <Separator className="my-1" />
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{formatRs(order.subtotal)}</dd>
              </div>
              {order.discountTotal > 0 ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Discount</dt>
                  <dd>− {formatRs(order.discountTotal)}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Tax</dt>
                <dd>{formatRs(order.taxTotal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd
                  className={cn(
                    order.deliveryFee > 0 && "font-medium text-emerald-600",
                  )}
                >
                  {formatRs(order.deliveryFee)}
                </dd>
              </div>
              <Separator className="my-1" />
              <div className="flex items-center justify-between gap-3 font-semibold">
                <dt>Total</dt>
                <dd>{formatRs(order.total)}</dd>
              </div>
            </dl>
          </OrderCard>
        </div>
      </div>
    </section>
  );
}
