import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";
import { readSession } from "@/lib/server/session";
import { getBuyer, upsertBuyer } from "@/lib/server/store";

export const Route = createFileRoute("/api/app/profile")({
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
        const body = (await request.json()) as {
          firstName?: string;
          sign?: string;
          birthDate?: string;
        };
        const next = await upsertBuyer(email, {
          tier: buyer.tier,
          firstName: body.firstName?.trim() || buyer.firstName,
          sign: body.sign?.trim() || buyer.sign,
          birthDate: body.birthDate?.trim() || buyer.birthDate,
        });
        return json({ ok: true, buyer: next });
      },
    },
  },
});
