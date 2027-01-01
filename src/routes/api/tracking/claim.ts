import { createFileRoute } from "@tanstack/react-router";
import { checkoutClaimSchema } from "@/lib/tracking-event";

// Called by the page the buyer lands on after paying, so the sale keeps its campaign.
export const Route = createFileRoute("/api/tracking/claim")({
  server: { handlers: { POST: async ({ request }) => {
    const origin = request.headers.get("origin");
    if (origin !== new URL(request.url).origin) return Response.json({ ok: false }, { status: 403 });
    const body = await request.text();
    if (body.length > 1000) return Response.json({ ok: false }, { status: 413 });
    let input: unknown;
    try { input = JSON.parse(body); } catch { return Response.json({ ok: false }, { status: 400 }); }
    const parsed = checkoutClaimSchema.safeParse(input);
    if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
    try {
      const { claimPayment } = await import("@/lib/server/sale.server");
      await claimPayment(parsed.data.paymentId, parsed.data.trackingSessionId);
      return Response.json({ ok: true });
    } catch {
      console.error("Checkout claim processing failed");
      return Response.json({ ok: false }, { status: 503 });
    }
  } } },
});
