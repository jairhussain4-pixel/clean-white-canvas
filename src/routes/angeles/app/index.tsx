import { createFileRoute } from "@tanstack/react-router";

import { AngelesMemberApp } from "@/components/angeles/AngelesMemberApp";

export const Route = createFileRoute("/angeles/app/")({
  head: () => ({
    meta: [{ title: "Santuario del Ángel de la Guarda" }],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Nunito+Sans:wght@400;600;700&display=swap",
      },
    ],
  }),
  component: AngelesMemberApp,
});
