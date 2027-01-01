import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import { claimReturnedPayment, trackBrowserEvent } from "@/lib/browser-tracking";

export function TrackingScripts() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const previousPath = useRef<string | null>(null);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    // Runs once, before PageView creates a session for a browser that had none.
    if (previousPath.current === null) claimReturnedPayment();
    previousPath.current = pathname;
    trackBrowserEvent("PageView");
  }, [pathname]);
  return null;
}
