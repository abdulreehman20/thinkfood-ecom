"use client";

import {
  BanknoteIcon,
  ChefHatIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";
import * as React from "react";
import {
  getTodayOrderMetricsAction,
  listOrdersAction,
} from "@/actions/orders";
import {
  AdminKpiCard,
  AdminPageHeader,
  OrdersTable,
  type AdminOrderRow,
} from "@/components/admin";
import { formatPkr } from "@/lib/utils/money";

export default function OrdersPage() {
  const [metrics, setMetrics] = React.useState({
    todayOrderCount: 0,
    todayEarnings: 0,
    preparingCount: 0,
    outOrReadyCount: 0,
  });
  const [orders, setOrders] = React.useState<AdminOrderRow[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [filters, setFilters] = React.useState({
    query: "",
    status: "all",
    date: "all",
  });

  const load = React.useCallback(async () => {
    const [metricsResult, ordersResult] = await Promise.all([
      getTodayOrderMetricsAction(),
      listOrdersAction(filters),
    ]);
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
  }, [filters]);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Orders"
        description="Track and update current and past customer orders."
      />

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminKpiCard
          title="Today’s Orders"
          value={metrics.todayOrderCount}
          description="Orders placed today."
          icon={<PackageIcon className="size-4" />}
        />
        <AdminKpiCard
          title="Today’s Earnings"
          value={formatPkr(metrics.todayEarnings)}
          description="Paid totals today (Asia/Karachi)."
          icon={<BanknoteIcon className="size-4" />}
        />
        <AdminKpiCard
          title="Preparing"
          value={metrics.preparingCount}
          description="Orders currently being prepared."
          icon={<ChefHatIcon className="size-4" />}
        />
        <AdminKpiCard
          title="Out / Ready"
          value={metrics.outOrReadyCount}
          description="Out for delivery or ready for pickup."
          icon={<TruckIcon className="size-4" />}
        />
      </div>

      <OrdersTable
        orders={orders}
        title="All Orders"
        description="Search and filter the full order list."
        onFilterChange={setFilters}
        onOrderUpdated={() => {
          void load();
        }}
      />
    </div>
  );
}
