import { z } from "zod";
import type { Json, Tables } from "@/integrations/supabase/types";
import type { ParsedPayment } from "@/lib/server/payment";
import { sendPurchaseCapi } from "@/lib/server/capi";
import { sendUtmifyOrder } from "@/lib/server/utmify.server";
import { sendDeliveryEmail } from "@/lib/server/email";
import { deliveryAlreadySent } from "@/lib/server/idempotency";
import { buyerFromSession, payloadFromBuyer } from "@/lib/server/session";

type Db = (typeof import("@/integrations/supabase/client.server"))["supabaseAdmin"];
type Session = Tables<"tracking_sessions">;
type MatchedBy = "metadata" | "return" | "email";

/**
 * Whop does not return the campaign data sent in a hosted checkout link, and the payer's
 * e-mail can differ from the one typed on the site. A new sale with no campaign match is
 * therefore left for Whop's first retry (30 s later), which gives the buyer's return visit
 * time to link the payment to the session that started the checkout.
 */
export const ATTRIBUTION_GRACE_MS = 25000;

/** Links a payment to the visitor session that returned from checkout. The first link wins. */
export async function claimPayment(paymentId: string, sessionId: string): Promise<void> {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { error } = await db.from("checkout_claims").upsert(
    { whop_payment_id: paymentId, session_id: sessionId },
    { onConflict: "whop_payment_id", ignoreDuplicates: true },
  );
  // 23503: the session was never recorded, so there is no campaign to link.
  if (error && error.code !== "23503") throw new Error("Checkout claim save failed");
}

async function sessionById(db: Db, id: string): Promise<Session | undefined> {
  const { data, error } = await db.from("tracking_sessions").select("*").eq("id", id).limit(1);
  if (error) throw new Error("Sale attribution lookup failed");
  return data?.[0];
}

async function findSession(
  db: Db, payment: ParsedPayment,
): Promise<{ session: Session; matchedBy: MatchedBy } | null> {
  const metadataId = z.uuid().safeParse(payment.metadata["tracking_session_id"]);
  if (metadataId.success) {
    const session = await sessionById(db, metadataId.data);
    if (session) return { session, matchedBy: "metadata" };
  }
  const { data: claim, error: claimError } = await db.from("checkout_claims").select("session_id")
    .eq("whop_payment_id", payment.paymentId).maybeSingle();
  if (claimError) throw new Error("Checkout claim lookup failed");
  if (claim) {
    const session = await sessionById(db, claim.session_id);
    if (session) return { session, matchedBy: "return" };
  }
  // An email fallback is used only if there is a single matching recent session.
  const { data: sessions, error } = await db.from("tracking_sessions").select("*").eq("email", payment.email)
    .gte("updated_at", new Date(new Date(payment.paidAt).getTime() - 7 * 86400000).toISOString())
    .lte("created_at", payment.paidAt).order("updated_at", { ascending: false }).limit(2);
  if (error) throw new Error("Sale attribution lookup failed");
  const only = sessions?.length === 1 ? sessions[0] : undefined;
  return only ? { session: only, matchedBy: "email" } : null;
}

export async function processPaidSale(payment: ParsedPayment, raw: unknown, origin: string): Promise<boolean> {
  if (!payment.tier || payment.test) return true;
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: previous, error } = await db.from("whop_sales").select("*")
    .eq("whop_payment_id", payment.paymentId).maybeSingle();
  if (error) throw new Error("Sale lookup failed");
  const match = await findSession(db, payment);
  // Keep a match stored by an earlier attempt if this attempt cannot find one.
  const session = match?.session ?? (previous?.session_id ? await sessionById(db, previous.session_id) : undefined);
  const carriesCampaign = ["utm_source", "utm_campaign", "src", "sck", "fbclid", "fbc"]
    .some((key) => typeof payment.metadata[key] === "string");
  const awaitReturn = !session && !carriesCampaign && !previous &&
    Date.now() - new Date(payment.paidAt).getTime() < ATTRIBUTION_GRACE_MS;
  const metadata: Record<string, unknown> = { ...(session ?? {}), ...payment.metadata };
  const firstName = payment.firstName ?? session?.first_name ?? "";
  const tier = payment.tier;
  const buyer = await buyerFromSession(payloadFromBuyer({
    email: payment.email, tier, paidTier: tier, firstName,
    sign: payment.sign ?? "", birthDate: payment.birthDate ?? "",
  }));
  // Store each destination independently. A failed destination must not replay a successful one.
  if (payment.amountCents === null) throw new Error("Missing real payment amount");
  const { error: saveError } = await db.from("whop_sales").upsert({
    whop_payment_id: payment.paymentId, email: payment.email,
    amount_cents: payment.amountCents, currency: payment.currency,
    paid_at: previous?.paid_at ?? payment.paidAt, raw: raw as NonNullable<Json>,
    ...(match ? { session_id: match.session.id, matched_by: match.matchedBy } : {}),
  }, { onConflict: "whop_payment_id" });
  if (saveError) throw new Error("Sale save failed");
  const alreadySent = await deliveryAlreadySent(payment.email, payment.paymentId);
  const deliveryOk = alreadySent === true || (alreadySent === false && await sendDeliveryEmail(buyer, origin, payment.paymentId, payment.funnel));
  // The buyer already has the e-mail; Meta and UTMify wait for the retry so they carry the campaign.
  if (awaitReturn) return false;
  const text = (key: string): string | undefined => typeof metadata[key] === "string" ? String(metadata[key]) : undefined;
  const stablePayment = { ...payment, paidAt: previous?.paid_at ?? payment.paidAt };
  let metaOk = Boolean(previous?.meta_sent_at);
  if (!metaOk) {
    const fbp = text("fbp"), fbc = text("fbc");
    const angeles = payment.funnel === "angeles" || payment.funnel === "angels";
    const ip = session?.ip ?? (angeles ? text("client_ip_address") : undefined);
    const userAgent = session?.user_agent ?? (angeles ? text("client_user_agent") : undefined);
    metaOk = await sendPurchaseCapi({
      paymentId: payment.paymentId, email: payment.email,
      amountCents: payment.amountCents, currency: payment.currency, paidAt: stablePayment.paidAt,
      ...(fbp ? { fbp } : {}), ...(fbc ? { fbc } : {}),
      ...(ip ? { ip } : {}),
      ...(userAgent ? { userAgent } : {}),
      sourceUrl: session?.landing_url ?? (angeles ? text("event_source_url") : undefined) ?? origin,
      ...(angeles ? { eventId: `purchase_${payment.paymentId}` } : {}),
    });
    const { error: updateError } = await db.from("whop_sales").update(metaOk
      ? { meta_sent_at: new Date().toISOString(), meta_error: null }
      : { meta_error: "Meta did not acknowledge the purchase" }).eq("whop_payment_id", payment.paymentId);
    if (updateError) throw new Error("Meta confirmation save failed");
  }
  let utmifyOk = Boolean(previous?.utmify_sent_at);
  if (!utmifyOk) {
    utmifyOk = await sendUtmifyOrder(stablePayment, metadata);
    const { error: updateError } = await db.from("whop_sales").update(utmifyOk
      ? { utmify_sent_at: new Date().toISOString(), utmify_error: null }
      : { utmify_error: "UTMify did not acknowledge the order" }).eq("whop_payment_id", payment.paymentId);
    if (updateError) throw new Error("UTMify confirmation save failed");
  }
  return deliveryOk && metaOk && utmifyOk;
}
