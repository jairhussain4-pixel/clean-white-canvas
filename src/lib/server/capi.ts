import { sha256Hex } from "@/lib/server/crypto";
import { sendMetaEvent } from "@/lib/server/meta.server";

export async function sendPurchaseCapi(input: {
  paymentId: string; email: string; amountCents: number; currency: string; paidAt: string;
  fbp?: string; fbc?: string; ip?: string; userAgent?: string; sourceUrl?: string; eventId?: string;
}): Promise<boolean> {
  return sendMetaEvent({
    event_name: "Purchase", event_time: Math.floor(new Date(input.paidAt).getTime() / 1000),
    event_id: input.eventId ?? input.paymentId, action_source: "website",
    ...(input.sourceUrl ? { event_source_url: input.sourceUrl } : {}),
    user_data: {
      em: [await sha256Hex(input.email.trim().toLowerCase())],
      ...(input.fbp ? { fbp: input.fbp } : {}), ...(input.fbc ? { fbc: input.fbc } : {}),
      ...(input.ip ? { client_ip_address: input.ip } : {}),
      ...(input.userAgent ? { client_user_agent: input.userAgent } : {}),
    }, custom_data: { currency: input.currency, value: input.amountCents / 100 },
  });
}
