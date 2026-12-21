"use client";

import {
  BanknoteIcon,
  PackageIcon,
  ShoppingBagIcon,
  XCircleIcon,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { getDashboardAction } from "@/actions/dashboard";
import {
  AdminKpiCard,
  AdminPageHeader,
  OrdersTable,
  type AdminOrderRow,
} from "@/components/admin";
import { buttonVariants } from "@/components/ui/button";
import { formatPkr } from "@/lib/utils/money";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const [state, setState] = React.useState<{
    kpis: {
      monthRevenue: number;
      monthOrders: number;
      totalProducts: number;
      allTimeRevenue: number;
      allTimeOrders: number;
      canceledOrders: number;
    };
    todayOrders: { items: AdminOrderRow[] };
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      const result = await getDashboardAction();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setState({
        kpis: result.data.kpis,
        todayOrders: {
          items: result.data.todayOrders.items as AdminOrderRow[],
        },
      });
    })();
  }, []);

  if (error) {
    return (
      <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (!state) {
    return <p className="text-sm text-muted-foreground">Loading dashboard…</p>;
  }

  const { kpis, todayOrders } = state;

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Dashboard"
        description="Welcome back — view store analytics and recent orders."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminKpiCard
          title="Revenue this month"
          value={formatPkr(kpis.monthRevenue)}
          description="Paid orders this month (Asia/Karachi)."
          icon={<BanknoteIcon className="size-4" />}
        />
        <AdminKpiCard
          title="Orders this month"
          value={kpis.monthOrders}
          description="Orders placed this month."
          icon={<ShoppingBagIcon className="size-4" />}
        />
        <AdminKpiCard
          title="Total products"
          value={kpis.totalProducts}
          description="Products in store catalog."
          icon={<PackageIcon className="size-4" />}
        />
        <AdminKpiCard
          title="Overview"
          value={formatPkr(kpis.allTimeRevenue)}
          description="All-time paid revenue."
          icon={<XCircleIcon className="size-4" />}
        >
          <dl className="mt-3 space-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
            <div className="flex justify-between gap-2">
              <dt>Total orders</dt>
              <dd className="font-semibold text-foreground">
                {kpis.allTimeOrders}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt>Canceled</dt>
              <dd className="font-semibold text-foreground">
                {kpis.canceledOrders}
              </dd>
            </div>
          </dl>
        </AdminKpiCard>
      </div>

      <OrdersTable
        orders={todayOrders.items}
        showFilters={false}
        title="Today’s Orders"
        description="Showing orders placed today (Asia/Karachi)."
        actions={
          <Link
            href="/admin/orders"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-full font-heading text-xs font-extrabold uppercase",
            )}
          >
            View All Orders
          </Link>
        }
      />
    </div>
  );
}
