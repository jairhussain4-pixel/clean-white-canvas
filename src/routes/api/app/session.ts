import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";
import { readSession } from "@/lib/server/session";
import { getBuyer } from "@/lib/server/store";

export const Route = createFileRoute("/api/app/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const email = await readSession(request.headers.get("cookie"));
        if (!email) {
          return json({ ok: false }, 401);
        }
        const buyer = await getBuyer(email);
        if (!buyer) {
          return json({ ok: false }, 401);
        }
        return json({ ok: true, buyer });
      },
    },
  },
});
