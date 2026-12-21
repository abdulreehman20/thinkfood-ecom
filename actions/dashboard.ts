"use server";

import { fail, ok } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import {
  getDashboardKpis,
  getTodaysOrdersForDashboard,
  listAdminNotifications,
} from "@/repositories/dashboard";

export async function getDashboardAction() {
  try {
    const session = await requireAdmin();
    const [kpis, todayOrders] = await Promise.all([
      getDashboardKpis(),
      getTodaysOrdersForDashboard(),
    ]);
    return ok({ kpis, todayOrders, adminId: session.user.id });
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
    return fail(error instanceof Error ? error.message : "Notifications failed");
  }
}
