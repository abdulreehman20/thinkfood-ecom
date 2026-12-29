"use client";

import { useRouter } from "next/navigation";
import { useLiveRefresh } from "@/hooks/use-live-refresh";

/** Re-fetch server-rendered catalog and order status without a manual reload. */
export function StorefrontLiveRefresh() {
  const router = useRouter();
  useLiveRefresh(() => {
    router.refresh();
  });
  return null;
}
