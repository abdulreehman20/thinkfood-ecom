import { headers } from "next/headers";

type Bucket = {
  count: number;
  resetAt: number;
};

// ponytail: in-memory buckets, single process only. Upgrade to Redis if you run multiple servers.
const buckets = new Map<string, Bucket>();

export async function getRequestIp() {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headerStore.get("x-real-ip")?.trim() || "unknown";
}

export function consumeRateLimit(
  key: string,
  max: number,
  windowMs: number,
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const current = buckets.get(key);

  if (!current || now >= current.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  if (current.count >= max) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { ok: true };
}

export async function limitByIp(scope: string, max: number, windowMs: number) {
  const ip = await getRequestIp();
  return consumeRateLimit(`${scope}:${ip}`, max, windowMs);
}
