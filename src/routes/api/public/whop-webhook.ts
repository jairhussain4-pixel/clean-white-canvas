import { createFileRoute } from "@tanstack/react-router";

import { sendPurchaseCapi } from "@/lib/server/capi";
import { sendDeliveryEmail } from "@/lib/server/email";
import { originFrom } from "@/lib/server/http";
import { deliveryAlreadySent } from "@/lib/server/idempotency";
import { parsePaymentEvent } from "@/lib/server/payment";
import { buyerFromSession, payloadFromBuyer } from "@/lib/server/session";
import { verifyWhopWebhook } from "@/lib/server/webhook";

export const Route = createFileRoute("/api/public/whop-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["WHOP_WEBHOOK_SECRET"]?.trim() ?? "";
        const rawBody = await request.text();
        if (!secret) {
          return Response.json({ ok: true, skipped: "webhook secret not configured" });
        }
        const valid = await verifyWhopWebhook(rawBody, request.headers, secret);
        if (!valid) {
          return Response.json({ ok: false, error: "invalid signature" }, { status: 401 });
        }
        let payload: unknown;
        try {
          payload = JSON.parse(rawBody) as unknown;
        } catch {
          return Response.json({ ok: false, error: "invalid json" }, { status: 400 });
        }
        const payment = parsePaymentEvent(payload);
        if (!payment || !payment.paid || !payment.tier) {
          return Response.json({ ok: true, ignored: true });
        }
        const buyer = await buyerFromSession(
          payloadFromBuyer({
            email: payment.email,
            tier: payment.tier,
            paidTier: payment.tier,
            firstName: payment.firstName ?? "",
            sign: payment.sign ?? "",
            birthDate: payment.birthDate ?? "",
          }),
        );
        const alreadySent = await deliveryAlreadySent(payment.email, payment.paymentId);
        if (alreadySent === null) {
          return Response.json({ ok: false, error: "delivery lookup failed" }, { status: 500 });
        }
        if (!alreadySent) {
          const sent = await sendDeliveryEmail(buyer, originFrom(request), payment.paymentId);
          if (!sent && process.env["BREVO_API_KEY"]?.trim()) {
            return Response.json({ ok: false, error: "delivery email failed" }, { status: 500 });
          }
        }
        await sendPurchaseCapi({
          paymentId: payment.paymentId,
          email: payment.email,
          tier: payment.tier,
          ...(payment.fbp ? { fbp: payment.fbp } : {}),
          ...(payment.fbc ? { fbc: payment.fbc } : {}),
        });
        return Response.json({ ok: true });
      },
    },
  },
});
