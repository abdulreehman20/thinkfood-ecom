import { Badge } from "@/components/ui/badge";
import {
  type AppOrderStatus,
  ORDER_STATUS_LABEL,
} from "@/constants/order-status";
import {
  type AppPaymentStatus,
  PAYMENT_STATUS_LABEL,
} from "@/constants/payment-status";
import { cn } from "@/lib/utils";

const orderStatusClass: Record<AppOrderStatus, string> = {
  PLACED: "bg-amber-100 text-amber-900",
  PREPARING: "bg-sky-100 text-sky-900",
  OUT_FOR_DELIVERY: "bg-violet-100 text-violet-900",
  READY_FOR_PICKUP: "bg-primary/25 text-foreground",
  DELIVERED: "bg-emerald-100 text-emerald-900",
  PICKED_UP: "bg-emerald-100 text-emerald-900",
  CANCELED: "bg-destructive/10 text-destructive",
};

const paymentClass: Record<AppPaymentStatus, string> = {
  PAID: "bg-emerald-100 text-emerald-900",
  PENDING: "bg-amber-100 text-amber-900",
  REFUND: "bg-destructive/10 text-destructive",
};

export function OrderStatusBadge({
  status,
}: {
  status: AppOrderStatus | string;
}) {
  const key = status as AppOrderStatus;
  return (
    <Badge
      className={cn(
        "border-transparent",
        orderStatusClass[key] ?? "bg-muted text-foreground",
      )}
    >
      {ORDER_STATUS_LABEL[key] ?? status}
    </Badge>
  );
}

export function PaymentStatusBadge({
  status,
}: {
  status: AppPaymentStatus | string;
}) {
  const key = status as AppPaymentStatus;
  return (
    <Badge
      className={cn(
        "border-transparent",
        paymentClass[key] ?? "bg-muted text-foreground",
      )}
    >
      {PAYMENT_STATUS_LABEL[key] ?? status}
    </Badge>
  );
}
