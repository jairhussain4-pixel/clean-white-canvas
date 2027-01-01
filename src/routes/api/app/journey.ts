import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";
import { readSession } from "@/lib/server/session";
import type { JourneyEntry } from "@/lib/buyer-types";
import { getBuyer, upsertBuyer } from "@/lib/server/store";

export const Route = createFileRoute("/api/app/journey")({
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
        const body = (await request.json()) as { day?: number; entry?: JourneyEntry };
        if (!body.day || !body.entry) {
          return json({ ok: false, error: "Missing day" }, 400);
        }
        const next = await upsertBuyer(email, {
          tier: buyer.tier,
          journey: { ...buyer.journey, [String(body.day)]: body.entry },
        });
        return json({ ok: true, buyer: next });
      },
    },
  },
});
