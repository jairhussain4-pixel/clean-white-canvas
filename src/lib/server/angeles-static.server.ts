const PAGE_HTML: Record<string, string> = {
  "": "index.html",
  brd: "brd/index.html",
  pGwZSDj: "pGwZSDj/index.html",
  enviodosdados: "enviodosdados/index.html",
  "assinatura-poder": "assinatura-poder/index.html",
  "g-ass": "g-ass/index.html",
  "obrigado-correio": "obrigado-correio/index.html",
};

function htmlResponse(html: string): Response {
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}

async function readPublicHtml(request: Request, relativePath: string): Promise<string | null> {
  const assetUrl = new URL(`/angeles/${relativePath}`, request.url);
  try {
    const response = await fetch(assetUrl);
    if (response.ok) return await response.text();
  } catch {
    /* Fall through to filesystem for local Node preview. */
  }
  try {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    return await readFile(join(process.cwd(), "public", "angeles", relativePath), "utf8");
  } catch {
    return null;
  }
}

export async function serveAngelesPage(request: Request, splat = ""): Promise<Response> {
  const clean = splat.replace(/^\/+|\/+$/g, "");
  if (clean === "app" || clean.startsWith("app/")) {
    return new Response("Not found", { status: 404 });
  }
  if (clean.includes(".")) {
    return new Response("Not found", { status: 404 });
  }
  const relative = PAGE_HTML[clean];
  if (!relative) return new Response("Not found", { status: 404 });
  const html = await readPublicHtml(request, relative);
  if (!html) return new Response("Not found", { status: 404 });
  return htmlResponse(html);
}
