/** Business timezone for “today” / “this month” metrics. */
export const BUSINESS_TZ = "Asia/Karachi";

/** Returns YYYY-MM-DD in Asia/Karachi for a given Date (default now). */
export function karachiDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Start/end UTC bounds for a Karachi calendar day key (YYYY-MM-DD). */
export function karachiDayBounds(dateKey: string): { start: Date; end: Date } {
  // Karachi is UTC+5 year-round (no DST).
  const start = new Date(`${dateKey}T00:00:00+05:00`);
  const end = new Date(`${dateKey}T23:59:59.999+05:00`);
  return { start, end };
}

export function karachiMonthPrefix(date = new Date()): string {
  return karachiDateKey(date).slice(0, 7);
}

export function karachiMonthBounds(yyyyMm: string): { start: Date; end: Date } {
  const [y, m] = yyyyMm.split("-").map(Number);
  const start = new Date(
    `${yyyyMm}-01T00:00:00+05:00`,
  );
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const end = new Date(
    `${yyyyMm}-${String(lastDay).padStart(2, "0")}T23:59:59.999+05:00`,
  );
  return { start, end };
}
