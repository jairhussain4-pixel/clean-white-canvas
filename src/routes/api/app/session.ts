import { createFileRoute } from "@tanstack/react-router";

import { refreshBuyerTier } from "@/lib/server/access";
import { json } from "@/lib/server/http";
import {
  buyerFromSession,
  payloadFromBuyer,
  readSession,
  sessionCookie,
  signSession,
} from "@/lib/server/session";

export const Route = createFileRoute("/api/app/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const session = await readSession(request.headers.get("cookie"));
        if (!session) {
          return json({ ok: false }, 401);
        }
        const buyer = await refreshBuyerTier(await buyerFromSession(session));
        const cookie = sessionCookie(await signSession(payloadFromBuyer(buyer)));
        return json({ ok: true, buyer }, 200, { "Set-Cookie": cookie });
      },
    },
  },
});
