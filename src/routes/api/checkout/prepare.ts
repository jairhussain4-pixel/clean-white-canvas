import { createFileRoute } from "@tanstack/react-router";

import { json } from "@/lib/server/http";
import { saveQuizSnapshot, type QuizSnapshot } from "@/lib/server/store";

export const Route = createFileRoute("/api/checkout/prepare")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as QuizSnapshot;
        if (!body.email) {
          return json({ ok: false }, 400);
        }
        await saveQuizSnapshot(body);
        return json({ ok: true });
      },
    },
  },
});
