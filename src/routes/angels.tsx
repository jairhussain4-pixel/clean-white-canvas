import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";

export const Route = createFileRoute("/angels")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { serveAngelsPage } = await import("@/lib/server/angels-static.server");
        return serveAngelsPage(request, "");
      },
    },
  },
  component: AngelsRoute,
});

function AngelsRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const normalized = pathname.replace(/\/+$/, "") || "/";
  if (normalized === "/angels") {
    return (
      <iframe
        title="Guardian Angel Reading"
        src="/angels/index.html"
        style={{ width: "100%", height: "100vh", border: 0, display: "block" }}
      />
    );
  }
  return <Outlet />;
}
