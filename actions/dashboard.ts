"use server";

import { fail, ok } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import {
  getCustomerKpis,
  getDashboardHighlights,
  getDashboardKpis,
  getTodaysOrdersForDashboard,
  listAdminNotifications,
} from "@/repositories/dashboard";
import { markNotificationRead } from "@/repositories/notifications";

export async function getDashboardAction() {
  try {
    const session = await requireAdmin();
    const [kpis, todayOrders, highlights] = await Promise.all([
      getDashboardKpis(),
      getTodaysOrdersForDashboard(),
      getDashboardHighlights(),
    ]);
    return ok({ kpis, todayOrders, highlights, adminId: session.user.id });
  } catch (error) {
    console.error("[dashboard]", error);
    return fail(error instanceof Error ? error.message : "Dashboard failed");
  }
}

export async function getAdminNotificationsAction() {
  try {
    const session = await requireAdmin();
    return ok(await listAdminNotifications(session.user.id));
  } catch (error) {
    console.error("[dashboard] notifications", error);
    return fail(
      error instanceof Error ? error.message : "Notifications failed",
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
    return fail(error instanceof Error ? error.message : "Update failed");
  }
}

export async function getCustomerKpisAction() {
  await requireAdmin();
  return ok(await getCustomerKpis());
}
