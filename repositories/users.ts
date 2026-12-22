import { ROLES } from "@/constants/roles";
import { db } from "@/lib/db";

export type UserListParams = {
  query?: string;
  page?: number;
  pageSize?: number;
};

export async function listCustomers(params: UserListParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 15;
  const where = {
    role: ROLES.USER,
    ...(params.query?.trim()
      ? {
          OR: [
            {
              name: {
                contains: params.query.trim(),
                mode: "insensitive" as const,
              },
            },
            {
              email: {
                contains: params.query.trim(),
                mode: "insensitive" as const,
              },
            },
            {
              phoneNumber: {
                contains: params.query.trim(),
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    db.user.findMany({
      where,
      include: {
        addresses: { where: { isDefault: true }, take: 1 },
        _count: { select: { orders: true } },
        orders: {
          select: {
            items: { select: { quantity: true } },
            paymentType: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.user.count({ where }),
  ]);

  const mapped = items.map((user) => {
    const itemsPurchased = user.orders.reduce(
      (sum, order) =>
        sum + order.items.reduce((s, item) => s + item.quantity, 0),
      0,
    );
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phoneNumber,
      address: user.addresses[0]?.line1 ?? null,
      totalOrders: user._count.orders,
      totalItemsPurchased: itemsPurchased,
      createdAt: user.createdAt,
    };
  });

  return { items: mapped, total, page, pageSize };
}

export async function getCustomerById(id: string) {
  const user = await db.user.findFirst({
    where: { id, role: ROLES.USER },
    include: {
      addresses: { orderBy: { createdAt: "desc" } },
      orders: {
        include: { items: true },
        orderBy: { placedAt: "desc" },
      },
    },
  });
  if (!user) return null;

  const paymentUsage = user.orders.reduce(
    (acc, order) => {
      acc[order.paymentType] += 1;
      return acc;
    },
    { COD: 0, ONLINE: 0 },
  );

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phoneNumber,
    emailVerified: user.emailVerified,
    phoneVerified: user.phoneNumberVerified,
    addresses: user.addresses,
    paymentUsage,
    orders: user.orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      paymentType: order.paymentType,
      paymentStatus: order.paymentStatus,
      placedAt: order.placedAt,
      itemCount: order.items.reduce((s, i) => s + i.quantity, 0),
      items: order.items,
    })),
  };
}

export async function countAdmins() {
  return db.user.count({ where: { role: ROLES.ADMIN } });
}

export async function promoteToAdmin(userId: string) {
  return db.user.update({
    where: { id: userId },
    data: { role: ROLES.ADMIN },
  });
}

export async function findUserByEmail(email: string) {
  return db.user.findUnique({ where: { email } });
}
