import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetail } from "@/components/storefront/order-detail";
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
    <Suspense
      fallback={
        <p className="text-sm text-muted-foreground">Loading order…</p>
      }
    >
      <HistoryOrderDetail params={params} />
    </Suspense>
  );
}
