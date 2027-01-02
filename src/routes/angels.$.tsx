import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/angels/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { serveAngelsPage } = await import("@/lib/server/angels-static.server");
        return serveAngelsPage(request, params._splat ?? "");
      },
    },
  },
  component: AngelsSplatRoute,
});

function AngelsSplatRoute() {
  const { _splat } = Route.useParams();
  const clean = (_splat ?? "").replace(/^\/+|\/+$/g, "");
  const src = clean === "brd" ? "/angels/brd/index.html" : "/angels/index.html";
  return (
    <iframe
      title="Guardian Angel Reading"
      src={src}
      style={{ width: "100%", height: "100vh", border: 0, display: "block" }}
    />
  );
}
