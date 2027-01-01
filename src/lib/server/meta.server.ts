import { META_PIXEL_ID } from "@/config/offer";

export interface MetaEvent {
  event_name: string; event_id: string; event_time: number; action_source: "website";
  event_source_url?: string;
  user_data: { em?: string[]; fn?: string[]; fbp?: string; fbc?: string;
    client_ip_address?: string; client_user_agent?: string };
  custom_data?: { currency: string; value: number };
}

export async function sendMetaEvent(event: MetaEvent): Promise<boolean> {
  const token = process.env["META_CAPI_TOKEN"]?.trim();
  if (!token || !META_PIXEL_ID) return false;
  try {
    const response = await fetch(`https://graph.facebook.com/v21.0/${META_PIXEL_ID}/events`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ access_token: token, data: [event] }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      console.error(`Meta rejected ${event.event_name}: HTTP ${response.status}`);
      return false;
    }
    const result = await response.json() as { events_received?: number; error?: unknown };
    return !result.error && (result.events_received ?? 0) >= 1;
  } catch {
    console.error(`Meta unavailable for ${event.event_name}`);
    return false;
  }
}
