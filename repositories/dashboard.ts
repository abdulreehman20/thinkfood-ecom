import { db } from "@/lib/db";
import {
  karachiDateKey,
  karachiDayBounds,
  karachiMonthBounds,
  karachiMonthPrefix,
} from "@/lib/timezone";
import { listOrders } from "@/repositories/orders";
import { countProducts } from "@/repositories/products";

export async function getDashboardKpis() {
  const monthKey = karachiMonthPrefix();
  const { start: monthStart, end: monthEnd } = karachiMonthBounds(monthKey);

  const [
    monthRevenueAgg,
    monthOrders,
    totalProducts,
    allTimeRevenueAgg,
    allTimeOrders,
    canceledOrders,
  ] = await Promise.all([
    db.order.aggregate({
      where: {
        placedAt: { gte: monthStart, lte: monthEnd },
        paymentStatus: "PAID",
      },
      _sum: { total: true },
    }),
    db.order.count({
      where: { placedAt: { gte: monthStart, lte: monthEnd } },
    }),
    countProducts(),
    db.order.aggregate({
      where: { paymentStatus: "PAID" },
      _sum: { total: true },
    }),
    db.order.count(),
    db.order.count({ where: { status: "CANCELED" } }),
  ]);

  return {
    monthRevenue: monthRevenueAgg._sum.total ?? 0,
    monthOrders,
    totalProducts,
    allTimeRevenue: allTimeRevenueAgg._sum.total ?? 0,
    allTimeOrders,
    canceledOrders,
  };
}

export async function getTodaysOrdersForDashboard() {
  return listOrders({ todayOnly: true, page: 1, pageSize: 20 });
}

export async function listAdminNotifications(adminUserId: string) {
  const stored = await db.notification.findMany({
    where: { userId: adminUserId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  if (stored.length > 0) return stored;

  // Derive lightweight notifications from recent activity (v1)
  const { start, end } = karachiDayBounds(karachiDateKey());
  const [recentOrders, unreadContacts] = await Promise.all([
    db.order.findMany({
      where: { placedAt: { gte: start, lte: end } },
      orderBy: { placedAt: "desc" },
      take: 5,
    }),
    db.contactMessage.findMany({
      where: { isRead: false },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return [
    ...recentOrders.map((order) => ({
      id: `order-${order.id}`,
      type: "order",
      title: "New order placed",
      body: `Order #${order.orderNumber} needs attention.`,
      href: "/admin/orders",
      readAt: null as Date | null,
      createdAt: order.placedAt,
    })),
    ...unreadContacts.map((msg) => ({
      id: `contact-${msg.id}`,
      type: "contact",
      title: "Contact message",
      body: `${msg.name}: ${msg.message.slice(0, 80)}`,
      href: "/admin/settings",
      readAt: null as Date | null,
      createdAt: msg.createdAt,
    })),
  ];
}
