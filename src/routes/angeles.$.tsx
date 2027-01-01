import { createFileRoute } from "@tanstack/react-router";

import { AngelesStaticPreview } from "@/components/angeles/AngelesStaticPreview";

export const Route = createFileRoute("/angeles/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { serveAngelesPage } = await import("@/lib/server/angeles-static.server");
        return serveAngelesPage(request, params._splat ?? "");
      },
    },
  },
  component: AngelesSplatRoute,
});

function AngelesSplatRoute() {
  const { _splat } = Route.useParams();
  return <AngelesStaticPreview splat={_splat ?? ""} />;
}
