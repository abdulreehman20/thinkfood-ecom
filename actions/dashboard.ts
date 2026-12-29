"use server";

import { failFrom, ok } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import {
  getCustomerKpis,
  getDashboardHighlights,
  getDashboardKpis,
  getTodaysOrdersForDashboard,
  listAdminNotifications,
} from "@/repositories/dashboard";
import { markNotificationRead } from "@/repositories/notifications";
import { getRestaurantOpen } from "@/repositories/settings";

export async function getDashboardAction() {
  try {
    const session = await requireAdmin();
    const [kpis, todayOrders, highlights, isOpen] = await Promise.all([
      getDashboardKpis(),
      getTodaysOrdersForDashboard(),
      getDashboardHighlights(),
      getRestaurantOpen(),
    ]);
    return ok({
      kpis,
      todayOrders,
      highlights,
      isOpen,
      adminId: session.user.id,
    });
  } catch (error) {
    console.error("[dashboard]", error);
    return failFrom(
      error,
      "The dashboard could not be loaded. Please try again.",
    );
  }
}

export async function getAdminNotificationsAction() {
  try {
    const session = await requireAdmin();
    return ok(await listAdminNotifications(session.user.id));
  } catch (error) {
    console.error("[dashboard] notifications", error);
    return failFrom(
      error,
      "Notifications could not be loaded. Please try again.",
    );
  }
}

export async function markNotificationReadAction(id: string) {
  try {
    const session = await requireAdmin();
    await markNotificationRead(id, session.user.id);
    return ok({ id });
  } catch (error) {
    console.error("[dashboard] markRead", error);
    return failFrom(error, "The notification could not be marked as read.");
  }
}

export async function getCustomerKpisAction() {
  await requireAdmin();
  return ok(await getCustomerKpis());
}
