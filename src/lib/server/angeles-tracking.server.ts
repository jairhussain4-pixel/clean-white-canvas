import type { AngelesTrackingEvent } from "@/lib/angeles-tracking-event";
import { sha256Hex } from "@/lib/server/crypto";
import { sendMetaEvent, type MetaEvent } from "@/lib/server/meta.server";

export async function recordAngelesTrackingEvent(
  event: AngelesTrackingEvent,
  request: Request,
): Promise<boolean> {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: previous, error: readError } = await db
    .from("tracking_events")
    .select("status,event_name")
    .eq("event_id", event.eventId)
    .maybeSingle();
  if (readError) throw new Error("Tracking lookup failed");
  if (previous && previous.event_name !== event.eventName) throw new Error("Event ID conflict");
  if (previous?.status === "sent") return true;
  const sessionId = event.campaign.tracking_session_id;
  const ip = request.headers.get("cf-connecting-ip") ?? undefined;
  const userAgent = request.headers.get("user-agent") ?? undefined;
  if (sessionId) {
    const { tracking_session_id: _id, ...campaign } = event.campaign;
    const { error } = await db.from("tracking_sessions").upsert({
      id: sessionId,
      utm_source: campaign.utm_source ?? null,
      utm_medium: campaign.utm_medium ?? null,
      utm_campaign: campaign.utm_campaign ?? null,
      utm_content: campaign.utm_content ?? null,
      utm_term: campaign.utm_term ?? null,
      src: campaign.src ?? null,
      sck: campaign.sck ?? null,
      fbp: campaign.fbp ?? null,
      fbc: campaign.fbc ?? null,
      ...(event.email ? { email: event.email.toLowerCase() } : {}),
      ...(event.firstName ? { first_name: event.firstName } : {}),
      ...(ip ? { ip } : {}),
      ...(userAgent ? { user_agent: userAgent } : {}),
      landing_url: event.sourceUrl,
    });
    if (error) throw new Error("Tracking session save failed");
  }
  const meta: MetaEvent = {
    event_name: event.eventName,
    event_id: event.eventId,
    event_time: event.eventTime,
    action_source: "website",
    event_source_url: event.sourceUrl,
    user_data: {
      ...(event.email ? { em: [await sha256Hex(event.email.trim().toLowerCase())] } : {}),
      ...(event.firstName ? { fn: [await sha256Hex(event.firstName.trim().toLowerCase())] } : {}),
      ...(event.campaign.fbp ? { fbp: event.campaign.fbp } : {}),
      ...(event.campaign.fbc ? { fbc: event.campaign.fbc } : {}),
      ...(ip ? { client_ip_address: ip } : {}),
      ...(userAgent ? { client_user_agent: userAgent } : {}),
    },
    ...(event.value !== undefined ? { custom_data: { value: event.value, currency: "USD" } } : {}),
  };
  const { error: insertError } = await db.from("tracking_events").upsert(
    {
      event_id: event.eventId,
      event_name: event.eventName,
      status: "failed",
      ...(sessionId ? { session_id: sessionId } : {}),
      detail: JSON.stringify(meta),
    },
    { onConflict: "event_id", ignoreDuplicates: true },
  );
  if (insertError) throw new Error("Tracking event save failed");
  const sent = await sendMetaEvent(meta);
  if (sent) {
    const { error } = await db.from("tracking_events").update({ status: "sent" }).eq("event_id", event.eventId);
    if (error) throw new Error("Tracking confirmation save failed");
  }
  return sent;
}
