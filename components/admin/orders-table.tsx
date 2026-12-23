"use client";

import * as React from "react";
import {
  updateOrderStatusAction,
  updatePaymentStatusAction,
} from "@/actions/orders";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/admin-status-badge";
import { ProductImage } from "@/components/product-image";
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
  type AppOrderStatus,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_TRANSITIONS,
  ORDER_STATUSES,
} from "@/constants/order-status";
import {
  type AppPaymentStatus,
  canTransitionPaymentStatus,
  PAYMENT_STATUS_LABEL,
  PAYMENT_STATUSES,
} from "@/constants/payment-status";
import { formatDisplayName } from "@/lib/format-display-name";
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
  query?: string;
  status?: string;
  date?: string;
  onQueryChange?: (query: string) => void;
  onStatusChange?: (status: string) => void;
  onDateChange?: (date: string) => void;
  onOrderUpdated?: () => void;
  rowOffset?: number;
};

export function OrdersTable({
  orders,
  showFilters = true,
  title = "Orders",
  description,
  actions,
  query = "",
  status = "all",
  date = "all",
  onQueryChange,
  onStatusChange,
  onDateChange,
  onOrderUpdated,
  rowOffset = 0,
}: OrdersTableProps) {
  const [selected, setSelected] = React.useState<AdminOrderRow | null>(null);
  const [savingId, setSavingId] = React.useState<string | null>(null);

  async function patchStatus(order: AdminOrderRow, next: AppOrderStatus) {
    setSavingId(order.id);
    const result = await updateOrderStatusAction({
      orderId: order.id,
      status: next,
    });
    setSavingId(null);
    if (!result.ok) {
      toast.add({
        title: "Status update failed",
        description: result.error,
        type: "error",
      });
      return;
    }
    onOrderUpdated?.();
    toast.add({ title: "Order status updated", type: "success" });
  }

  async function patchPayment(order: AdminOrderRow, next: AppPaymentStatus) {
    setSavingId(order.id);
    const result = await updatePaymentStatusAction({
      orderId: order.id,
      paymentStatus: next,
    });
    setSavingId(null);
    if (!result.ok) {
      toast.add({
        title: "Payment update failed",
        description: result.error,
        type: "error",
      });
      return;
    }
    onOrderUpdated?.();
    toast.add({ title: "Payment status updated", type: "success" });
  }

  return (
    <div className="flex flex-col gap-4">
      {(title || description || actions) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {title ? (
              <h2 className="font-heading text-lg font-extrabold sm:text-xl">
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
            onChange={(event) => onQueryChange?.(event.target.value)}
            placeholder="Search orders, customers, address…"
            className="h-10 max-w-md rounded-2xl bg-background"
            aria-label="Search orders"
          />
          <div className="flex flex-wrap gap-2">
            <Select
              value={status}
              onValueChange={(value) => onStatusChange?.(value ?? "all")}
            >
              <SelectTrigger className="h-10 min-w-44 rounded-2xl border-border bg-background">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Filter by status</SelectItem>
                {ORDER_STATUSES.map((key) => (
                  <SelectItem key={key} value={key}>
                    {ORDER_STATUS_LABEL[key as AppOrderStatus]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={date}
              onValueChange={(value) => onDateChange?.(value ?? "all")}
            >
              <SelectTrigger className="h-10 min-w-40 rounded-2xl border-border bg-background">
                <SelectValue placeholder="Filter by dates" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Filter by dates</SelectItem>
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
                const disabled = savingId === order.id;
                return (
                  <TableRow key={order.id}>
                    <TableCell className="text-muted-foreground">
                      {rowOffset + index + 1}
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
                      <Select
                        value={order.paymentStatus}
                        disabled={disabled}
                        onValueChange={(value) => {
                          if (value) {
                            void patchPayment(order, value as AppPaymentStatus);
                          }
                        }}
                      >
                        <SelectTrigger className="h-8 min-w-28 rounded-full border-0 bg-transparent px-0 shadow-none">
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_STATUSES.filter(
                            (key) =>
                              key === order.paymentStatus ||
                              canTransitionPaymentStatus(
                                order.paymentStatus as AppPaymentStatus,
                                key,
                              ),
                          ).map((key) => (
                            <SelectItem key={key} value={key}>
                              {PAYMENT_STATUS_LABEL[key]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={order.status}
                        disabled={disabled}
                        onValueChange={(value) => {
                          if (value) {
                            void patchStatus(order, value as AppOrderStatus);
                          }
                        }}
                      >
                        <SelectTrigger className="h-8 min-w-32 rounded-full border-0 bg-transparent px-0 shadow-none">
                          <OrderStatusBadge status={order.status} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={order.status}>
                            {ORDER_STATUS_LABEL[
                              order.status as AppOrderStatus
                            ] ?? order.status}
                          </SelectItem>
                          {(
                            ORDER_STATUS_TRANSITIONS[
                              order.status as AppOrderStatus
                            ] ?? []
                          ).map((key) => (
                            <SelectItem key={key} value={key}>
                              {ORDER_STATUS_LABEL[key]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-full font-heading text-[10px] font-bold"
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
                <DialogTitle className="font-heading font-extrabold">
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
                        <ProductImage
                          src={item.imageUrl}
                          alt={formatDisplayName(item.name)}
                          sizes="48px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {formatDisplayName(item.name)}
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
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
