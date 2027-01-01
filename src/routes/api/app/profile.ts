import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";
import {
  buyerFromSession,
  payloadFromBuyer,
  readSession,
  sessionCookie,
  signSession,
} from "@/lib/server/session";

export const Route = createFileRoute("/api/app/profile")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const session = await readSession(request.headers.get("cookie"));
        if (!session) {
          return json({ ok: false }, 401);
        }
        const body = (await request.json()) as {
          firstName?: string;
          sign?: string;
          birthDate?: string;
        };
        const buyer = await buyerFromSession({
          ...session,
          firstName: body.firstName?.trim() || session.firstName,
          sign: body.sign?.trim() || session.sign,
          birthDate: body.birthDate?.trim() || session.birthDate,
        });
        const cookie = sessionCookie(await signSession(payloadFromBuyer(buyer)));
        return json({ ok: true, buyer }, 200, { "Set-Cookie": cookie });
      },
    },
  },
});
