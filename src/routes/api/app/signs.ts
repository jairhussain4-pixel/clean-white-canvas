import { createFileRoute } from "@tanstack/react-router";

import { randomToken } from "@/lib/server/crypto";
import { json } from "@/lib/server/http";
import { readSession } from "@/lib/server/session";
import { getBuyer, upsertBuyer } from "@/lib/server/store";

export const Route = createFileRoute("/api/app/signs")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const email = await readSession(request.headers.get("cookie"));
        if (!email) {
          return json({ ok: false }, 401);
        }
        const buyer = await getBuyer(email);
        if (!buyer) {
          return json({ ok: false }, 401);
        }
        const body = (await request.json()) as { text?: string };
        const text = body.text?.trim() ?? "";
        if (!text) {
          return json({ ok: false, error: "Write the sign you noticed." }, 400);
        }
        const next = await upsertBuyer(email, {
          tier: buyer.tier,
          signs: [
            { id: randomToken(), text, createdAt: new Date().toISOString() },
            ...buyer.signs,
          ].slice(0, 100),
        });
        return json({ ok: true, buyer: next });
      },
    },
  },
});
