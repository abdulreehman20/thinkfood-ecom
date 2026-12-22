import type { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import {
  karachiDateKey,
  karachiDayBounds,
  karachiMonthBounds,
  karachiMonthPrefix,
} from "@/lib/timezone";

export type OrderListParams = {
  query?: string;
  status?: OrderStatus | "all";
  date?: "all" | "today" | "week" | "month";
  page?: number;
  pageSize?: number;
  todayOnly?: boolean;
};

function publicOrderNumber() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

export async function listOrders(params: OrderListParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 15;
  const where: Prisma.OrderWhereInput = {};

  if (params.query?.trim()) {
    const q = params.query.trim();
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q, mode: "insensitive" } },
      { shippingAddress: { contains: q, mode: "insensitive" } },
    ];
  }

  if (params.status && params.status !== "all") {
    where.status = params.status;
  }

  if (params.todayOnly || params.date === "today") {
    const { start, end } = karachiDayBounds(karachiDateKey());
    where.placedAt = { gte: start, lte: end };
  } else if (params.date === "month") {
    const { start, end } = karachiMonthBounds(karachiMonthPrefix());
    where.placedAt = { gte: start, lte: end };
  } else if (params.date === "week") {
    const today = karachiDateKey();
    const end = karachiDayBounds(today).end;
    const startDate = new Date(karachiDayBounds(today).start);
    startDate.setDate(startDate.getDate() - 6);
    where.placedAt = { gte: startDate, lte: end };
  }

  const [items, total] = await Promise.all([
    db.order.findMany({
      where,
      include: {
        items: true,
        _count: { select: { items: true } },
      },
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.order.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getOrderById(id: string) {
  return db.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: true,
      statusEvents: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function getOrderByNumber(orderNumber: string) {
  return db.order.findUnique({
    where: { orderNumber },
    include: { items: true, statusEvents: { orderBy: { createdAt: "asc" } } },
  });
}

export async function listUserOrders(userId: string) {
  return db.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { placedAt: "desc" },
  });
}

export async function getUserOrderByNumber(
  userId: string,
  orderNumber: string,
) {
  return db.order.findFirst({
    where: { userId, orderNumber },
    include: {
      items: true,
      statusEvents: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return db.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id },
      data: {
        status,
        canceledAt: status === "CANCELED" ? new Date() : undefined,
      },
      include: { items: true },
    });
    await tx.orderStatusEvent.create({
      data: { orderId: id, status },
    });
    return updated;
  });
}

export async function updatePaymentStatus(
  id: string,
  paymentStatus: PaymentStatus,
) {
  return db.order.update({
    where: { id },
    data: { paymentStatus },
    include: { items: true },
  });
}

export async function createOrder(
  data: Omit<Prisma.OrderCreateInput, "orderNumber">,
) {
  let orderNumber = publicOrderNumber();
  while (await db.order.findUnique({ where: { orderNumber } })) {
    orderNumber = publicOrderNumber();
  }
  const order = await db.order.create({
    data: {
      ...data,
      orderNumber,
      statusEvents: { create: { status: "PLACED" } },
    },
    include: { items: true },
  });
  return order;
}

export async function getTodayOrderMetrics() {
  const { start, end } = karachiDayBounds(karachiDateKey());
  const todayWhere = { placedAt: { gte: start, lte: end } };

  const [orderCount, paidAgg, preparing, inTransit] = await Promise.all([
    db.order.count({ where: todayWhere }),
    db.order.aggregate({
      where: { ...todayWhere, paymentStatus: "PAID" },
      _sum: { total: true },
    }),
    db.order.count({ where: { status: "PREPARING" } }),
    db.order.count({
      where: {
        status: { in: ["OUT_FOR_DELIVERY", "READY_FOR_PICKUP"] },
      },
    }),
  ]);

  return {
    todayOrderCount: orderCount,
    todayEarnings: paidAgg._sum.total ?? 0,
    preparingCount: preparing,
    outOrReadyCount: inTransit,
  };
}
