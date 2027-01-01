import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";
import { buyerFromSession, readSession } from "@/lib/server/session";

export const Route = createFileRoute("/api/app/journey")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const session = await readSession(request.headers.get("cookie"));
        if (!session) {
          return json({ ok: false }, 401);
        }
        return json({ ok: true, buyer: await buyerFromSession(session) });
      },
    },
  },
});
