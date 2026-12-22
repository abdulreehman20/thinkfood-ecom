import { ROLES } from "@/constants/roles";
import { db } from "@/lib/db";

export async function notifyAdmins(input: {
  type: string;
  title: string;
  body: string;
  href?: string;
}) {
  const admins = await db.user.findMany({
    where: { role: ROLES.ADMIN },
    select: { id: true },
  });
  if (admins.length === 0) return;
  await db.notification.createMany({
    data: admins.map((admin) => ({
      userId: admin.id,
      type: input.type,
      title: input.title,
      body: input.body,
      href: input.href ?? null,
    })),
  });
}

export async function listNotificationsForUser(userId: string) {
  return db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 80,
  });
}

export async function markNotificationRead(id: string, userId: string) {
  return db.notification.updateMany({
    where: { id, userId },
    data: { readAt: new Date() },
  });
}
