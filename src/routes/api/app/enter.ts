import { createFileRoute } from "@tanstack/react-router";

import { enterWithEmail } from "@/lib/server/access";
import { isEmail, json } from "@/lib/server/http";
import { payloadFromBuyer, sessionCookie, signSession } from "@/lib/server/session";

export const Route = createFileRoute("/api/app/enter")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as { email?: string };
        const email = body.email?.trim() ?? "";
        if (!isEmail(email)) {
          return json({ ok: false, error: "Enter a valid email." }, 400);
        }
        const buyer = await enterWithEmail(email);
        const cookie = sessionCookie(await signSession(payloadFromBuyer(buyer)));
        return json(
          {
            ok: true,
            email: buyer.email,
            tier: buyer.tier,
            firstName: buyer.firstName,
            sign: buyer.sign,
            birthDate: buyer.birthDate,
            needsOnboarding: !buyer.firstName || !buyer.sign,
          },
          200,
          { "Set-Cookie": cookie },
        );
      },
    },
  },
});
