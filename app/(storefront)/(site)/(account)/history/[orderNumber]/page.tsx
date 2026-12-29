import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StorefrontLiveRefresh } from "@/components/storefront/live-refresh";
import { OrderDetail } from "@/components/storefront/order-detail";
import { OrderDetailSkeleton } from "@/components/storefront/storefront-skeletons";
import { requireUserOrRedirect } from "@/lib/auth";
import { getUserOrderByNumber } from "@/repositories/orders";

async function HistoryOrderDetail({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const session = await requireUserOrRedirect();
  const { orderNumber } = await params;
  const order = await getUserOrderByNumber(session.user.id, orderNumber);
  if (!order) notFound();
  return <OrderDetail order={order} />;
}

export default function OrderHistoryDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  return (
    <>
      <StorefrontLiveRefresh />
      <Suspense fallback={<OrderDetailSkeleton />}>
        <HistoryOrderDetail params={params} />
      </Suspense>
    </>
  );
}
