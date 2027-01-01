import { createFileRoute } from "@tanstack/react-router";

import { isAngelesCheckoutKind } from "@/lib/angeles-checkout";

export const Route = createFileRoute("/api/angeles/checkout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin !== new URL(request.url).origin)
          return Response.json({ ok: false }, { status: 403 });
        const body = await request.text();
        if (body.length > 16000) return Response.json({ ok: false }, { status: 413 });
        let input: unknown;
        try {
          input = JSON.parse(body);
        } catch {
          return Response.json({ ok: false }, { status: 400 });
        }
        if (!input || typeof input !== "object")
          return Response.json({ ok: false }, { status: 400 });
        const payload = input as Record<string, unknown>;
        if (!isAngelesCheckoutKind(payload["kind"]))
          return Response.json({ ok: false }, { status: 400 });
        const sourceUrl =
          typeof payload["event_source_url"] === "string" ? payload["event_source_url"] : "";
        try {
          const source = new URL(sourceUrl);
          if (source.origin !== origin || !source.pathname.startsWith("/angeles")) {
            return Response.json({ ok: false }, { status: 400 });
          }
        } catch {
          return Response.json({ ok: false }, { status: 400 });
        }
        try {
          const { createAngelesCheckout } = await import("@/lib/server/angeles-checkout.server");
          const checkoutUrl = await createAngelesCheckout(payload["kind"], payload, request);
          if (!checkoutUrl) return Response.json({ ok: false }, { status: 503 });
          return Response.json({ ok: true, checkout_url: checkoutUrl });
        } catch {
          console.error("Angeles checkout processing failed");
          return Response.json({ ok: false }, { status: 503 });
        }
      },
    },
  },
});
