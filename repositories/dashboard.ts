import { ROLES } from "@/constants/roles";
import { db } from "@/lib/db";
import { formatDisplayName } from "@/lib/format-display-name";
import {
  karachiDateKey,
  karachiDayBounds,
  karachiMonthBounds,
  karachiMonthPrefix,
} from "@/lib/timezone";
import { listTopDeliveryAreas } from "@/repositories/delivery";
import { listNotificationsForUser } from "@/repositories/notifications";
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
  ]);

  return {
    monthRevenue: monthRevenueAgg._sum.total ?? 0,
    monthOrders,
    totalProducts,
    allTimeRevenue: allTimeRevenueAgg._sum.total ?? 0,
    allTimeOrders,
  };
}

export async function getDashboardHighlights() {
  const [popularProducts, topAreas, recentCustomers] = await Promise.all([
    db.product.findMany({
      where: { isPopular: true },
      select: {
        id: true,
        name: true,
        imageUrl: true,
        salePrice: true,
        price: true,
        discountPercent: true,
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    listTopDeliveryAreas(10),
    db.user.findMany({
      where: { role: ROLES.USER },
      include: {
        addresses: { orderBy: { createdAt: "desc" }, take: 1 },
        orders: {
          select: { shippingAddress: true },
          orderBy: { placedAt: "desc" },
          take: 1,
        },
        _count: { select: { orders: true } },
      },
      orderBy: [{ orders: { _count: "desc" } }, { createdAt: "desc" }],
      take: 5,
    }),
  ]);

  return {
    popularProducts: popularProducts.map((product) => ({
      id: product.id,
      name: formatDisplayName(product.name),
      imageUrl: product.imageUrl,
      price:
        product.discountPercent && product.discountPercent > 0
          ? product.salePrice
          : product.price,
    })),
    topAreas,
    recentCustomers: recentCustomers.map((user) => ({
      id: user.id,
      name: user.name,
      phone: user.phoneNumber,
      address:
        user.addresses[0]?.line1 ?? user.orders[0]?.shippingAddress ?? null,
      orderCount: user._count.orders,
    })),
  };
}

export async function getTodaysOrdersForDashboard() {
  return listOrders({ todayOnly: true, page: 1, pageSize: 15 });
}

export async function listAdminNotifications(adminUserId: string) {
  return listNotificationsForUser(adminUserId);
}

export async function getCustomerKpis() {
  const today = karachiDayBounds(karachiDateKey());
  const month = karachiMonthBounds(karachiMonthPrefix());
  const customerWhere = { role: ROLES.USER };

  const [addedToday, addedThisMonth, totalCustomers] = await Promise.all([
    db.user.count({
      where: {
        ...customerWhere,
        createdAt: { gte: today.start, lte: today.end },
      },
    }),
    db.user.count({
      where: {
        ...customerWhere,
        createdAt: { gte: month.start, lte: month.end },
      },
    }),
    db.user.count({ where: customerWhere }),
  ]);

  return { addedToday, addedThisMonth, totalCustomers };
}
