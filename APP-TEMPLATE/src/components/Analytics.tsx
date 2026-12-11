"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Sends a page_view on every route change. Mounted once in the root layout. */
export function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    track("page_view", { referrer: document.referrer || null });
  }, [pathname]);
  return null;
}
