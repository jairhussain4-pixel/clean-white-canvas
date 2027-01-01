import { createFileRoute } from "@tanstack/react-router";
import { trackingEventSchema } from "@/lib/tracking-event";

export const Route = createFileRoute("/api/tracking/event")({
  server: { handlers: { POST: async ({ request }) => {
    const origin = request.headers.get("origin");
    if (origin !== new URL(request.url).origin) return Response.json({ ok: false }, { status: 403 });
    const body = await request.text();
    if (body.length > 16000) return Response.json({ ok: false }, { status: 413 });
    let input: unknown;
    try { input = JSON.parse(body); } catch { return Response.json({ ok: false }, { status: 400 }); }
    const parsed = trackingEventSchema.safeParse(input);
    if (!parsed.success || new URL(parsed.data.sourceUrl).origin !== origin ||
      Math.abs(Date.now() / 1000 - parsed.data.eventTime) > 600) {
      return Response.json({ ok: false }, { status: 400 });
    }
    try {
      const { recordTrackingEvent } = await import("@/lib/server/tracking.server");
      const sent = await recordTrackingEvent(parsed.data, request);
      return Response.json({ ok: sent }, { status: sent ? 200 : 503 });
    } catch {
      console.error("Tracking event processing failed");
      return Response.json({ ok: false }, { status: 503 });
    }
  } } },
});
