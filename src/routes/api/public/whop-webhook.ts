import { createFileRoute } from "@tanstack/react-router";

import { sendPurchaseCapi } from "@/lib/server/capi";
import { sendDeliveryEmail } from "@/lib/server/email";
import { originFrom } from "@/lib/server/http";
import { parsePaymentEvent } from "@/lib/server/payment";
import {
  getQuizSnapshot,
  markPayment,
  markPaymentCapi,
  markPaymentEmailed,
  upsertBuyer,
} from "@/lib/server/store";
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
        const quiz = await getQuizSnapshot(payment.email);
        const buyer = await upsertBuyer(payment.email, {
          tier: payment.tier,
          paidTier: payment.tier,
          firstName: payment.firstName || quiz?.firstName || "",
          sign: payment.sign || quiz?.sign || "",
          birthDate: payment.birthDate || quiz?.birthDate || "",
        });
        const flags = await markPayment(payment.paymentId, payment.email, payment.tier);
        if (!flags.alreadyEmailed) {
          const sent = await sendDeliveryEmail(buyer, originFrom(request));
          if (sent) {
            await markPaymentEmailed(payment.paymentId);
          }
        }
        if (!flags.alreadyCapi) {
          const fbp = payment.fbp || quiz?.fbp;
          const fbc = payment.fbc || quiz?.fbc;
          const sent = await sendPurchaseCapi({
            paymentId: payment.paymentId,
            email: payment.email,
            tier: payment.tier,
            ...(fbp ? { fbp } : {}),
            ...(fbc ? { fbc } : {}),
          });
          if (sent) {
            await markPaymentCapi(payment.paymentId);
          }
        }
        return Response.json({ ok: true });
      },
    },
  },
});
