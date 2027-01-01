import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";
import { buyerFromSession, readSignedPayload } from "@/lib/server/session";

export const Route = createFileRoute("/api/app/print")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const token = new URL(request.url).searchParams.get("token") ?? "";
        const payload = await readSignedPayload(token);
        if (!payload) {
          return json({ ok: false }, 404);
        }
        return json({ ok: true, buyer: await buyerFromSession(payload) });
      },
    },
  },
});
