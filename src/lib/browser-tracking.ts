import { META_PIXEL_ID } from "@/config/offer";
import { captureTracking, readQuizProfile } from "@/lib/tracking";
import type { TrackingEvent } from "@/lib/tracking-event";

type Pixel = (...args: unknown[]) => void;
declare global { interface Window { fbq?: Pixel; gaMetaInitialized?: boolean } }

export function initializePixel(): void {
  if (window.gaMetaInitialized || !META_PIXEL_ID) return;
  window.gaMetaInitialized = true;
  if (!window.fbq) {
    const queue: unknown[][] = [];
    const pixel = (...args: unknown[]) => {
      const target = pixel as Pixel & { callMethod?: Pixel };
      if (target.callMethod) target.callMethod(...args); else queue.push(args);
    };
    Object.assign(pixel, { push: pixel, loaded: true, version: "2.0", queue });
    window.fbq = pixel;
    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    script.async = true;
    document.head.appendChild(script);
  }
  window.fbq("init", META_PIXEL_ID);
}

export function trackBrowserEvent(
  eventName: TrackingEvent["eventName"],
  extra: { email?: string; firstName?: string; value?: number } = {},
): string {
  initializePixel();
  const eventId = crypto.randomUUID();
  const profile = readQuizProfile();
  const event: TrackingEvent = {
    eventName, eventId, eventTime: Math.floor(Date.now() / 1000), sourceUrl: window.location.href,
    campaign: captureTracking(),
    ...(profile.email ? { email: profile.email } : {}),
    ...(profile.firstName ? { firstName: profile.firstName } : {}), ...extra,
    ...(extra.value !== undefined ? { currency: "USD" } : {}),
  };
  window.fbq?.("track", eventName,
    extra.value !== undefined ? { value: extra.value, currency: "USD" } : {}, { eventID: eventId });
  // Retries reuse the same ID, body and event time; never replay the browser pixel.
  const body = JSON.stringify(event);
  const send = async (attempt: number): Promise<void> => {
    try {
      const response = await fetch("/api/tracking/event", {
        method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true,
      });
      if (response.ok || response.status < 500) return;
    } catch { /* Retry a transport failure with the identical event. */ }
    if (attempt < 2) window.setTimeout(() => { void send(attempt + 1); }, 1000 * (attempt + 1));
  };
  void send(0);
  return eventId;
}
