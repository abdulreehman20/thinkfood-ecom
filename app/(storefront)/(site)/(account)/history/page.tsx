import { Suspense } from "react";
import { OrderHistoryList } from "@/components/storefront";
import { StorefrontLiveRefresh } from "@/components/storefront/live-refresh";
import { OrderHistorySkeleton } from "@/components/storefront/storefront-skeletons";
import { requireUserOrRedirect } from "@/lib/auth";
import { listUserOrders } from "@/repositories/orders";

async function HistoryOrders() {
  const session = await requireUserOrRedirect();
  const orders = await listUserOrders(session.user.id);
  return <OrderHistoryList orders={orders} />;
}

export default function OrderHistoryPage() {
  return (
    <>
      <StorefrontLiveRefresh />
      <Suspense fallback={<OrderHistorySkeleton />}>
        <HistoryOrders />
      </Suspense>
    </>
  );
}
