import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";

export const Route = createFileRoute("/api/checkout/prepare")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as { email?: string };
        if (!body.email) {
          return json({ ok: false }, 400);
        }
        // Quiz answers travel to Whop in checkout metadata. Login does not depend on this write.
        return json({ ok: true });
      },
    },
  },
});
