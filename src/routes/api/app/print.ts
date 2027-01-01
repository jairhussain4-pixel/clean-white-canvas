import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";
import { getBuyerByToken } from "@/lib/server/store";

export const Route = createFileRoute("/api/app/print")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const token = new URL(request.url).searchParams.get("token") ?? "";
        const buyer = await getBuyerByToken(token);
        if (!buyer) {
          return json({ ok: false }, 404);
        }
        return json({ ok: true, buyer });
      },
    },
  },
});
