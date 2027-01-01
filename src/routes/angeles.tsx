import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";

import { AngelesStaticPreview } from "@/components/angeles/AngelesStaticPreview";
import { isAngelesFunnelPath } from "@/lib/angeles/static-preview";

export const Route = createFileRoute("/angeles")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { serveAngelesPage } = await import("@/lib/server/angeles-static.server");
        return serveAngelesPage(request, "");
      },
    },
  },
  component: AngelesRoute,
});

function AngelesRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (isAngelesFunnelPath(pathname)) {
    return <AngelesStaticPreview splat="" />;
  }
  return <Outlet />;
}
