import { createFileRoute } from "@tanstack/react-router";
import { originFrom } from "@/lib/server/http";
import { parsePaymentEvent } from "@/lib/server/payment";
import { verifyWhopWebhook } from "@/lib/server/webhook";

export const Route = createFileRoute("/api/public/whop-webhook")({
  server: { handlers: { POST: async ({ request }) => {
    const secret = process.env["WHOP_WEBHOOK_SECRET"]?.trim() ?? "";
    if (!secret) return Response.json({ ok: false }, { status: 503 });
    const rawBody = await request.text();
    if (rawBody.length > 256000) return Response.json({ ok: false }, { status: 413 });
    if (!await verifyWhopWebhook(rawBody, request.headers, secret)) {
      return Response.json({ ok: false, error: "invalid signature" }, { status: 401 });
    }
    let payload: unknown;
    try { payload = JSON.parse(rawBody); } catch { return Response.json({ ok: false }, { status: 400 }); }
    const payment = parsePaymentEvent(payload);
    if (!payment || !payment.paid || !payment.tier || payment.test) {
      return Response.json({ ok: true, ignored: true });
    }
    try {
      const { processPaidSale } = await import("@/lib/server/sale.server");
      const ok = await processPaidSale(payment, payload, originFrom(request));
      return Response.json({ ok }, { status: ok ? 200 : 503 });
    } catch {
      console.error("Whop sale processing failed; retry required");
      return Response.json({ ok: false }, { status: 503 });
    }
  } } },
});
