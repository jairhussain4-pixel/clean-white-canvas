import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import { trackBrowserEvent } from "@/lib/browser-tracking";

export function TrackingScripts() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const previousPath = useRef<string | null>(null);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    trackBrowserEvent("PageView");
  }, [pathname]);
  return null;
}
