"use client";

import Image from "next/image";
import * as React from "react";
import {
  updateOrderStatusAction,
  updatePaymentStatusAction,
} from "@/actions/orders";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/admin-status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_TRANSITIONS,
  type AppOrderStatus,
} from "@/constants/order-status";
import {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABEL,
  canTransitionPaymentStatus,
  type AppPaymentStatus,
} from "@/constants/payment-status";
import { formatPkr } from "@/lib/utils/money";

export type AdminOrderRow = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  placedAt: string | Date;
  paymentType: string;
  paymentStatus: string;
  status: string;
  total: number;
  items?: Array<{
    id: string;
    name: string;
    imageUrl: string;
    quantity: number;
    lineTotal: number;
  }>;
  _count?: { items: number };
};

type OrdersTableProps = {
  orders: AdminOrderRow[];
  showFilters?: boolean;
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  onFilterChange?: (filters: {
    query: string;
    status: string;
    date: string;
  }) => void;
  onOrderUpdated?: () => void;
};

export function OrdersTable({
  orders,
  showFilters = true,
  title = "Orders",
  description,
  actions,
  onFilterChange,
  onOrderUpdated,
}: OrdersTableProps) {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [dateFilter, setDateFilter] = React.useState("all");
  const [selected, setSelected] = React.useState<AdminOrderRow | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    onFilterChange?.({ query, status, date: dateFilter });
  }, [query, status, dateFilter, onFilterChange]);

  async function patchStatus(next: AppOrderStatus) {
    if (!selected) return;
    setSaving(true);
    const result = await updateOrderStatusAction({
      orderId: selected.id,
      status: next,
    });
    setSaving(false);
    if (!result.ok) {
      toast.add({ title: "Status update failed", description: result.error, type: "error" });
      return;
    }
    setSelected({ ...selected, status: next });
    onOrderUpdated?.();
    toast.add({ title: "Order status updated", type: "success" });
  }

  async function patchPayment(next: AppPaymentStatus) {
    if (!selected) return;
    setSaving(true);
    const result = await updatePaymentStatusAction({
      orderId: selected.id,
      paymentStatus: next,
    });
    setSaving(false);
    if (!result.ok) {
      toast.add({ title: "Payment update failed", description: result.error, type: "error" });
      return;
    }
    setSelected({ ...selected, paymentStatus: next });
    onOrderUpdated?.();
    toast.add({ title: "Payment status updated", type: "success" });
  }

  return (
    <div className="flex flex-col gap-4">
      {(title || description || actions) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {title ? (
              <h2 className="font-heading text-lg font-extrabold uppercase sm:text-xl">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {actions}
        </div>
      )}

      {showFilters ? (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search orders, customers…"
            className="h-10 max-w-md rounded-2xl bg-background"
            aria-label="Search orders"
          />
          <div className="flex flex-wrap gap-2">
            <Select
              value={status}
              onValueChange={(value) => setStatus(value ?? "all")}
            >
              <SelectTrigger className="h-10 min-w-44 rounded-2xl border-border bg-background">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {ORDER_STATUSES.map((key) => (
                  <SelectItem key={key} value={key}>
                    {ORDER_STATUS_LABEL[key as AppOrderStatus]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={dateFilter}
              onValueChange={(value) => setDateFilter(value ?? "all")}
            >
              <SelectTrigger className="h-10 min-w-36 rounded-2xl border-border bg-background">
                <SelectValue placeholder="Date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This week</SelectItem>
                <SelectItem value="month">This month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Shipping To</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Payment Type</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-28">
                <span className="sr-only">View</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={11}
                  className="h-24 text-center text-muted-foreground"
                >
                  No orders to show.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order, index) => {
                const itemCount =
                  order._count?.items ??
                  order.items?.reduce((s, i) => s + i.quantity, 0) ??
                  0;
                return (
                  <TableRow key={order.id}>
                    <TableCell className="text-muted-foreground">
                      {index + 1}
                    </TableCell>
                    <TableCell className="font-medium">
                      #{order.orderNumber}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.customerPhone}
                      </p>
                    </TableCell>
                    <TableCell className="max-w-48 truncate text-muted-foreground">
                      {order.shippingAddress}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {new Date(order.placedAt).toLocaleString()}
                    </TableCell>
                    <TableCell>{itemCount}</TableCell>
                    <TableCell className="font-semibold">
                      {formatPkr(order.total)}
                    </TableCell>
                    <TableCell>{order.paymentType}</TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-full font-heading text-[10px] font-bold uppercase"
                        onClick={() => setSelected(order)}
                      >
                        View Order
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent
          className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
          showCloseButton
        >
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading font-extrabold uppercase">
                  Order #{selected.orderNumber}
                </DialogTitle>
                <DialogDescription>
                  {new Date(selected.placedAt).toLocaleString()} ·{" "}
                  {selected.paymentType}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4">
                <div className="rounded-2xl border border-border bg-muted/40 p-3 text-sm">
                  <p className="font-semibold">{selected.customerName}</p>
                  <p className="text-muted-foreground">
                    {selected.customerPhone}
                  </p>
                  <p className="mt-2 text-muted-foreground">
                    {selected.shippingAddress}
                  </p>
                </div>
                <ul className="flex flex-col gap-2">
                  {(selected.items ?? []).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 rounded-2xl border border-border p-2"
                    >
                      <div className="relative size-12 overflow-hidden rounded-xl bg-muted">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Qty {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-semibold">
                        {formatPkr(item.lineTotal)}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <div className="flex flex-wrap gap-2">
                    <PaymentStatusBadge status={selected.paymentStatus} />
                    <OrderStatusBadge status={selected.status} />
                  </div>
                  <p className="font-heading text-lg font-extrabold">
                    {formatPkr(selected.total)}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Order status
                    </label>
                    <Select
                      value={selected.status}
                      onValueChange={(value) => {
                        if (value) void patchStatus(value as AppOrderStatus);
                      }}
                      disabled={saving}
                    >
                      <SelectTrigger className="h-10 rounded-2xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={selected.status}>
                          {ORDER_STATUS_LABEL[selected.status as AppOrderStatus] ??
                            selected.status}
                        </SelectItem>
                        {(
                          ORDER_STATUS_TRANSITIONS[
                            selected.status as AppOrderStatus
                          ] ?? []
                        ).map((key) => (
                          <SelectItem key={key} value={key}>
                            {ORDER_STATUS_LABEL[key]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Payment status
                    </label>
                    <Select
                      value={selected.paymentStatus}
                      onValueChange={(value) => {
                        if (value) void patchPayment(value as AppPaymentStatus);
                      }}
                      disabled={saving}
                    >
                      <SelectTrigger className="h-10 rounded-2xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_STATUSES.filter(
                          (key) =>
                            key === selected.paymentStatus ||
                            canTransitionPaymentStatus(
                              selected.paymentStatus as AppPaymentStatus,
                              key,
                            ),
                        ).map((key) => (
                          <SelectItem key={key} value={key}>
                            {PAYMENT_STATUS_LABEL[key]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
