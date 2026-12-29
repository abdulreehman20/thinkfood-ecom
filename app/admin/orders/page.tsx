"use client";

import {
  BanknoteIcon,
  ChefHatIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { getTodayOrderMetricsAction, listOrdersAction } from "@/actions/orders";
import {
  AdminKpiCard,
  type AdminOrderRow,
  AdminPageHeader,
  AdminPageSkeleton,
  AdminPagination,
  OrdersTable,
} from "@/components/admin";
import { ADMIN_PAGE_SIZE, ADMIN_SEARCH_DEBOUNCE_MS } from "@/constants/admin";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useLiveRefresh } from "@/hooks/use-live-refresh";
import { formatPkr } from "@/lib/utils/money";

function OrdersPageContent() {
  const router = useRouter();
  const linkedOrder = useSearchParams().get("order") ?? "";
  const [metrics, setMetrics] = React.useState({
    todayOrderCount: 0,
    todayEarnings: 0,
    preparingCount: 0,
    outOrReadyCount: 0,
  });
  const [orders, setOrders] = React.useState<AdminOrderRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState(linkedOrder);
  const [status, setStatus] = React.useState("all");
  const [date, setDate] = React.useState("all");
  const debouncedQuery = useDebouncedValue(query, ADMIN_SEARCH_DEBOUNCE_MS);

  const load = React.useCallback(async () => {
    const [metricsResult, ordersResult] = await Promise.all([
      getTodayOrderMetricsAction(),
      listOrdersAction({
        query: debouncedQuery,
        status,
        date,
        page,
        pageSize: ADMIN_PAGE_SIZE,
      }),
    ]);
    setLoading(false);
    if (!metricsResult.ok) {
      setError(metricsResult.error);
      return;
    }
    if (!ordersResult.ok) {
      setError(ordersResult.error);
      return;
    }
    setError(null);
    setMetrics(metricsResult.data);
    setOrders(ordersResult.data.items as AdminOrderRow[]);
    setTotal(ordersResult.data.total);
  }, [debouncedQuery, status, date, page]);

  React.useEffect(() => {
    void load();
  }, [load]);
  useLiveRefresh(load);

  // A notification can link here while the page is already open.
  React.useEffect(() => {
    if (!linkedOrder) return;
    setQuery(linkedOrder);
    setStatus("all");
    setDate("all");
  }, [linkedOrder]);

  React.useEffect(() => {
    void debouncedQuery;
    void status;
    void date;
    setPage(1);
  }, [debouncedQuery, status, date]);

  if (loading && orders.length === 0 && !error) {
    return <AdminPageSkeleton />;
  }

  return (
    <div className="flex flex-col gap-10">
      <AdminPageHeader
        title="Orders"
        description="Track and update current and past customer orders."
      />

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminKpiCard
          title="Today’s Orders"
          value={metrics.todayOrderCount}
          description="Orders placed today."
          icon={<PackageIcon className="size-6" />}
        />
        <AdminKpiCard
          title="Today’s Earnings"
          value={formatPkr(metrics.todayEarnings)}
          description="Paid totals today (Asia/Karachi)."
          icon={<BanknoteIcon className="size-6" />}
        />
        <AdminKpiCard
          title="Preparing"
          value={metrics.preparingCount}
          description="Orders currently being prepared."
          icon={<ChefHatIcon className="size-6" />}
        />
        <AdminKpiCard
          title="Out / Ready"
          value={metrics.outOrReadyCount}
          description="Out for delivery or ready for pickup."
          icon={<TruckIcon className="size-6" />}
        />
      </div>

      <OrdersTable
        orders={orders}
        title="All Orders"
        description="Search and filter the full order list."
        query={query}
        status={status}
        date={date}
        onQueryChange={setQuery}
        onStatusChange={setStatus}
        onDateChange={setDate}
        rowOffset={(page - 1) * ADMIN_PAGE_SIZE}
        onOrderUpdated={load}
        openOrderNumber={linkedOrder}
        onOrderClose={() => {
          if (!linkedOrder) return;
          setQuery("");
          router.replace("/admin/orders", { scroll: false });
        }}
      />

      <AdminPagination
        page={page}
        total={total}
        pageSize={ADMIN_PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}

export default function OrdersPage() {
  return (
    <React.Suspense fallback={<AdminPageSkeleton />}>
      <OrdersPageContent />
    </React.Suspense>
  );
}
