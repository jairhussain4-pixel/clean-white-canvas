import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import type { ParsedPayment } from "@/lib/server/payment";
import { sendPurchaseCapi } from "@/lib/server/capi";
import { sendUtmifyOrder } from "@/lib/server/utmify.server";
import { sendDeliveryEmail } from "@/lib/server/email";
import { deliveryAlreadySent } from "@/lib/server/idempotency";
import { buyerFromSession, payloadFromBuyer } from "@/lib/server/session";

export async function processPaidSale(payment: ParsedPayment, raw: unknown, origin: string): Promise<boolean> {
  if (!payment.tier || payment.test) return true;
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: previous, error } = await db.from("whop_sales").select("*")
    .eq("whop_payment_id", payment.paymentId).maybeSingle();
  if (error) throw new Error("Sale lookup failed");
  const sessionId = z.uuid().safeParse(payment.metadata["tracking_session_id"]);
  const sessionQuery = db.from("tracking_sessions").select("*");
  // An email fallback is used only if there is a single matching recent session.
  const { data: sessions, error: sessionError } = sessionId.success
    ? await sessionQuery.eq("id", sessionId.data).eq("email", payment.email).limit(1)
    : await sessionQuery.eq("email", payment.email)
      .gte("updated_at", new Date(new Date(payment.paidAt).getTime() - 7 * 86400000).toISOString())
      .lte("created_at", payment.paidAt).order("updated_at", { ascending: false }).limit(2);
  if (sessionError) throw new Error("Sale attribution lookup failed");
  const session = sessions?.length === 1 ? sessions[0] : undefined;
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
    ...(session ? { session_id: session.id, matched_by: sessionId.success ? "metadata" : "email" } : {}),
  }, { onConflict: "whop_payment_id" });
  if (saveError) throw new Error("Sale save failed");
  const alreadySent = await deliveryAlreadySent(payment.email, payment.paymentId);
  const deliveryOk = alreadySent === true || (alreadySent === false && await sendDeliveryEmail(buyer, origin, payment.paymentId, payment.funnel));
  const text = (key: string): string | undefined => typeof metadata[key] === "string" ? String(metadata[key]) : undefined;
  const stablePayment = { ...payment, paidAt: previous?.paid_at ?? payment.paidAt };
  let metaOk = Boolean(previous?.meta_sent_at);
  if (!metaOk) {
    const fbp = text("fbp"), fbc = text("fbc");
    const angeles = payment.funnel === "angeles";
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
