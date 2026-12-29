"use client";

import {
  EyeIcon,
  MoreHorizontalIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";
import * as React from "react";
import { getCustomerKpisAction } from "@/actions/dashboard";
import { getCustomerAction, listCustomersAction } from "@/actions/users";
import {
  AdminKpiCard,
  AdminPageHeader,
  AdminPageSkeleton,
  AdminPagination,
} from "@/components/admin";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ADMIN_PAGE_SIZE, ADMIN_SEARCH_DEBOUNCE_MS } from "@/constants/admin";
import {
  type AppOrderStatus,
  ORDER_STATUS_LABEL,
} from "@/constants/order-status";
import {
  type AppPaymentStatus,
  PAYMENT_STATUS_LABEL,
} from "@/constants/payment-status";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useLiveRefresh } from "@/hooks/use-live-refresh";
import { cn } from "@/lib/utils";
import { formatPkr } from "@/lib/utils/money";

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  totalOrders: number;
  totalItemsPurchased: number;
};

type CustomerDetail = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  orders: Array<{
    id: string;
    orderNumber: string;
    total: number;
    itemCount: number;
    status: string;
    paymentStatus: string;
  }>;
};

export default function AdminUsersPage() {
  const [items, setItems] = React.useState<CustomerRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, ADMIN_SEARCH_DEBOUNCE_MS);
  const [kpis, setKpis] = React.useState({
    addedToday: 0,
    addedThisMonth: 0,
    totalCustomers: 0,
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [detail, setDetail] = React.useState<CustomerDetail | null>(null);

  const load = React.useCallback(async () => {
    const [listResult, kpiResult] = await Promise.all([
      listCustomersAction({
        query: debouncedQuery,
        page,
        pageSize: ADMIN_PAGE_SIZE,
      }),
      getCustomerKpisAction(),
    ]);
    setLoading(false);
    if (!listResult.ok) {
      setError(listResult.error);
      return;
    }
    if (!kpiResult.ok) {
      setError(kpiResult.error);
      return;
    }
    setError(null);
    setItems(listResult.data.items);
    setTotal(listResult.data.total);
    setKpis(kpiResult.data);
  }, [debouncedQuery, page]);

  React.useEffect(() => {
    void load();
  }, [load]);
  useLiveRefresh(load);

  React.useEffect(() => {
    void debouncedQuery;
    setPage(1);
  }, [debouncedQuery]);

  if (loading && items.length === 0 && !error) {
    return <AdminPageSkeleton />;
  }

  return (
    <div className="flex flex-col gap-10">
      <AdminPageHeader
        title="Users"
        description="Customers only (role USER). Admins are excluded."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminKpiCard
          title="Added today"
          value={kpis.addedToday}
          description="New customers today (Asia/Karachi)."
          icon={<UserPlusIcon className="size-6" />}
        />
        <AdminKpiCard
          title="Added this month"
          value={kpis.addedThisMonth}
          description="New customers this month."
          icon={<UsersIcon className="size-6" />}
        />
        <AdminKpiCard
          title="Total customers"
          value={kpis.totalCustomers}
          description="All customer accounts."
          icon={<UsersIcon className="size-6" />}
        />
      </div>

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search customers…"
        className="h-10 max-w-md rounded-2xl bg-background"
        aria-label="Search customers"
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Items</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">View</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-muted-foreground"
                >
                  No customers yet.
                </TableCell>
              </TableRow>
            ) : (
              items.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone ?? "—"}</TableCell>
                  <TableCell className="max-w-48 truncate">
                    {user.address ?? "—"}
                  </TableCell>
                  <TableCell>{user.totalOrders}</TableCell>
                  <TableCell>{user.totalItemsPurchased}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon" }),
                          "rounded-full",
                        )}
                        aria-label={`View ${user.name}`}
                      >
                        <MoreHorizontalIcon className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            void (async () => {
                              const result = await getCustomerAction(user.id);
                              if (result.ok) {
                                setDetail(result.data as CustomerDetail);
                              }
                            })();
                          }}
                        >
                          <EyeIcon />
                          View customer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AdminPagination
        page={page}
        total={total}
        pageSize={ADMIN_PAGE_SIZE}
        onPageChange={setPage}
      />

      <Dialog
        open={Boolean(detail)}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {detail ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading font-extrabold">
                  User Details
                </DialogTitle>
                <DialogDescription>
                  Name, contact, and order history.
                </DialogDescription>
              </DialogHeader>
              <dl className="grid gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Name</dt>
                  <dd className="font-medium">{detail.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="font-medium">{detail.email}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="font-medium">{detail.phone ?? "—"}</dd>
                </div>
              </dl>
              <ul className="flex flex-col gap-2">
                {detail.orders.length === 0 ? (
                  <li className="text-sm text-muted-foreground">
                    No orders yet.
                  </li>
                ) : (
                  detail.orders.map((order) => (
                    <li
                      key={order.id}
                      className="flex flex-col gap-1 rounded-2xl border border-border px-3 py-2 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">
                          #{order.orderNumber}
                        </span>
                        <span className="font-semibold">
                          {formatPkr(order.total)}
                        </span>
                      </div>
                      <p className="text-muted-foreground">
                        {order.itemCount} items ·{" "}
                        {PAYMENT_STATUS_LABEL[
                          order.paymentStatus as AppPaymentStatus
                        ] ?? order.paymentStatus}{" "}
                        ·{" "}
                        {ORDER_STATUS_LABEL[order.status as AppOrderStatus] ??
                          order.status}
                      </p>
                    </li>
                  ))
                )}
              </ul>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
