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
  query?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? 15;
  const q = params?.query?.trim();
  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" as const } },
          { email: { contains: q, mode: "insensitive" as const } },
          { phone: { contains: q, mode: "insensitive" as const } },
          { message: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};
  const [items, total] = await Promise.all([
    db.contactMessage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.contactMessage.count({ where }),
  ]);
  return { items, total, page, pageSize };
}

export async function getContactMessageById(id: string) {
  return db.contactMessage.findUnique({ where: { id } });
}

export async function markContactRead(id: string) {
  return db.contactMessage.update({
    where: { id },
    data: { isRead: true },
  });
}

export async function markContactReplied(id: string) {
  return db.contactMessage.update({
    where: { id },
    data: { isReplied: true, isRead: true },
  });
}

export async function deleteContactMessage(id: string) {
  return db.contactMessage.delete({ where: { id } });
}
