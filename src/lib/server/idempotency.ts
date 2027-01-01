import { sha256Hex } from "@/lib/server/crypto";

/**
 * Login and buyer profile live in the signed session cookie, not in server storage.
 *
 * Processed-payment idempotency does not use Supabase. The repo only has the
 * publishable key, the existing tracking tables grant access to service_role
 * only, and this project must not add Lovable-managed migrations by hand.
 *
 * Delivery email: before sending, look up Brevo transactional events for the
 * payment tag `ga-pay-<paymentId>` over the last 90 days. If that lookup fails,
 * the webhook returns 500 so Whop retries instead of sending a second email.
 * The send itself also carries a deterministic Brevo idempotencyKey derived
 * from the payment id. Brevo's key TTL is 30 minutes, so the tag lookup is the
 * longer-lived guard.
 *
 * Meta CAPI: Purchase uses event_id = Whop payment id, so Meta dedupes repeats.
 */

export function paymentTag(paymentId: string): string {
  return `ga-pay-${paymentId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80)}`;
}

export async function paymentIdempotencyUuid(paymentId: string): Promise<string> {
  const hex = await sha256Hex(`guardian-angel-delivery:${paymentId}`);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export async function deliveryAlreadySent(
  email: string,
  paymentId: string,
): Promise<boolean | null> {
  const apiKey = process.env["BREVO_API_KEY"]?.trim();
  const lovableKey = process.env["LOVABLE_API_KEY"]?.trim();
  if (!apiKey || !lovableKey) {
    return null;
  }
  const tag = paymentTag(paymentId);
  const url = new URL("https://connector-gateway.lovable.dev/brevo/smtp/statistics/events");
  url.searchParams.set("email", email);
  url.searchParams.set("days", "90");
  url.searchParams.set("limit", "100");
  url.searchParams.set("tags", JSON.stringify([tag]));
  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": apiKey,
        accept: "application/json",
      },
    });
    if (!response.ok) {
      console.error(`Brevo delivery lookup failed [${response.status}]: ${await response.text()}`);
      return null;
    }
    const data = (await response.json()) as { events?: Array<{ tag?: string; email?: string }> };
    return (data.events ?? []).some((event) => event.tag === tag);
  } catch {
    return null;
  }
}
