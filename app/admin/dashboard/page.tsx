"use client";

import { BanknoteIcon, PackageIcon, ShoppingBagIcon } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { getDashboardAction } from "@/actions/dashboard";
import {
  AdminKpiCard,
  type AdminOrderRow,
  AdminPageHeader,
  AdminPageSkeleton,
  OrdersTable,
} from "@/components/admin";
import { ProductImage } from "@/components/product-image";
import { buttonVariants } from "@/components/ui/button";
import { useLiveRefresh } from "@/hooks/use-live-refresh";
import { cn } from "@/lib/utils";
import { formatPkr } from "@/lib/utils/money";

type Highlights = {
  popularProducts: Array<{
    id: string;
    name: string;
    imageUrl: string;
    price: number;
  }>;
  topAreas: Array<{
    rank: number;
    id: string;
    name: string;
    fee: number;
    orderCount: number;
  }>;
  recentCustomers: Array<{
    id: string;
    name: string;
    phone: string | null;
    address: string | null;
    orderCount: number;
  }>;
};

export default function DashboardPage() {
  const [state, setState] = React.useState<{
    kpis: {
      monthRevenue: number;
      monthOrders: number;
      totalProducts: number;
      allTimeRevenue: number;
      allTimeOrders: number;
    };
    todayOrders: { items: AdminOrderRow[] };
    highlights: Highlights;
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const result = await getDashboardAction();
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    setState({
      kpis: result.data.kpis,
      todayOrders: {
        items: result.data.todayOrders.items as AdminOrderRow[],
      },
      highlights: result.data.highlights,
    });
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);
  useLiveRefresh(load);

  // Keep showing the last good data if a background refresh fails.
  if (error && !state) {
    return (
      <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (!state) return <AdminPageSkeleton />;

  const { kpis, todayOrders, highlights } = state;

  return (
    <div className="flex flex-col gap-10">
      <AdminPageHeader
        title="Dashboard"
        description="Welcome back — view store analytics and recent orders."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminKpiCard
          title="All-time revenue"
          value={formatPkr(kpis.allTimeRevenue)}
          description="Paid orders since launch."
          icon={<BanknoteIcon className="size-6" />}
        />
        <AdminKpiCard
          title="Revenue this month"
          value={formatPkr(kpis.monthRevenue)}
          description="Paid orders this month (Asia/Karachi)."
          icon={<BanknoteIcon className="size-6" />}
        />
        <AdminKpiCard
          title="This month / Total orders"
          value={`${kpis.monthOrders} / ${kpis.allTimeOrders}`}
          description="Orders this month versus all-time."
          icon={<ShoppingBagIcon className="size-6" />}
        />
        <AdminKpiCard
          title="Total products"
          value={kpis.totalProducts}
          description="Products in store catalog."
          icon={<PackageIcon className="size-6" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-heading text-sm font-extrabold">
            Popular products
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {highlights.popularProducts.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                Mark products as popular to feature them here.
              </li>
            ) : (
              highlights.popularProducts.slice(0, 6).map((product) => (
                <li key={product.id} className="flex items-center gap-3">
                  <div className="relative size-12 overflow-hidden rounded-xl bg-muted">
                    <ProductImage src={product.imageUrl} alt="" sizes="48px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatPkr(product.price)}
                    </p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-heading text-sm font-extrabold">
            Top delivery areas
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {highlights.topAreas.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                Add delivery areas to see them here.
              </li>
            ) : (
              highlights.topAreas.map((area) => (
                <li
                  key={area.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-muted-foreground">{area.rank}.</span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {area.name}
                  </span>
                  <span className="text-muted-foreground">
                    {area.orderCount} · {formatPkr(area.fee)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-heading text-sm font-extrabold">
            Recent customers
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {highlights.recentCustomers.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                No customers yet.
              </li>
            ) : (
              highlights.recentCustomers.map((customer) => (
                <li key={customer.id} className="text-sm">
                  <p className="font-medium">{customer.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {customer.phone ?? "No phone"} · {customer.orderCount}{" "}
                    orders
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {customer.address ?? "No address"}
                  </p>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      <OrdersTable
        orders={todayOrders.items}
        showFilters={false}
        onOrderUpdated={load}
        title="Today’s Orders"
        description="Showing orders placed today (Asia/Karachi)."
        actions={
          <Link
            href="/admin/orders"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-full font-heading text-xs font-extrabold",
            )}
          >
            View All Orders
          </Link>
        }
      />
    </div>
  );
}
