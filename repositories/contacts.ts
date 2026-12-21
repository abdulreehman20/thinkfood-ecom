import { db } from "@/lib/db";

export async function createContactMessage(input: {
  name: string;
  email: string;
  phone?: string | null;
  message: string;
}) {
  return db.contactMessage.create({
    data: {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim() || null,
      message: input.message.trim(),
    },
  });
}

export async function listContactMessages(params?: {
  page?: number;
  pageSize?: number;
}) {
  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? 25;
  const [items, total] = await Promise.all([
    db.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.contactMessage.count(),
  ]);
  return { items, total, page, pageSize };
}

export async function markContactRead(id: string) {
  return db.contactMessage.update({
    where: { id },
    data: { isRead: true },
  });
}
