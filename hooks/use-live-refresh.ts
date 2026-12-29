"use client";

import { useEffect, useEffectEvent } from "react";

/**
 * Re-run `refresh` on an interval and whenever the tab regains focus.
 * ponytail: polling costs one request per open tab per interval; move to
 * server-sent events if traffic makes that expensive.
 */
export function useLiveRefresh(
  refresh: () => void | Promise<void>,
  intervalMs = 8000,
) {
  const tick = useEffectEvent(async () => {
    if (document.visibilityState !== "visible") return;
    try {
      await refresh();
    } catch (error) {
      // Offline or mid-deploy: keep the current data, the next tick retries.
      console.warn("[live-refresh]", error);
    }
  });

  useEffect(() => {
    const run = () => void tick();
    const id = setInterval(run, intervalMs);
    window.addEventListener("focus", run);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", run);
      document.removeEventListener("visibilitychange", run);
    };
  }, [intervalMs]);
}
