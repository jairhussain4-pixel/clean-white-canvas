import { createFileRoute, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { AngelesMemberApp } from "@/components/angeles/AngelesMemberApp";
import { readSession } from "@/lib/server/session";

const redirectAnonymousAngelesVisitor = createServerFn({ method: "GET" }).handler(async () => {
  const request = getRequest();
  const session = await readSession(request.headers.get("cookie"));
  if (!session) {
    throw redirect({ href: "/angeles/app/enter" });
  }
  return { ok: true as const };
});

export const Route = createFileRoute("/angeles/app/")({
  beforeLoad: async () => {
    await redirectAnonymousAngelesVisitor();
  },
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
