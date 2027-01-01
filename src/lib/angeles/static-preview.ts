const PAGE_HTML: Record<string, string> = {
  "": "/angeles/index.html",
  brd: "/angeles/brd/index.html",
  pGwZSDj: "/angeles/pGwZSDj/index.html",
  enviodosdados: "/angeles/enviodosdados/index.html",
  "assinatura-poder": "/angeles/assinatura-poder/index.html",
  "g-ass": "/angeles/g-ass/index.html",
  "obrigado-correio": "/angeles/obrigado-correio/index.html",
};

/** Map an /angeles splat to the static HTML file. Members-app paths stay on the React routes. */
export function angelesStaticHtmlPath(splat = ""): string | null {
  const clean = splat.replace(/^\/+|\/+$/g, "");
  if (clean === "app" || clean.startsWith("app/")) return null;
  if (clean.includes(".")) return null;
  return PAGE_HTML[clean] ?? null;
}

export function isAngelesFunnelPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return normalized === "/angeles";
}
