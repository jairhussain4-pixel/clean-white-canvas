import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/angeles")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { serveAngelesPage } = await import("@/lib/server/angeles-static.server");
        return serveAngelesPage(request, "");
      },
    },
  },
});
