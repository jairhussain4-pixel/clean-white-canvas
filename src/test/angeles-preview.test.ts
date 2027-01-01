import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { angelesStaticHtmlPath, isAngelesFunnelPath } from "@/lib/angeles/static-preview";
import { routeTree } from "@/routeTree.gen";

describe("Angeles preview fallback", () => {
  it("maps funnel paths to the static HTML files", () => {
    expect(angelesStaticHtmlPath("")).toBe("/angeles/index.html");
    expect(angelesStaticHtmlPath("brd")).toBe("/angeles/brd/index.html");
    expect(angelesStaticHtmlPath("/pGwZSDj/")).toBe("/angeles/pGwZSDj/index.html");
    expect(angelesStaticHtmlPath("obrigado-correio")).toBe("/angeles/obrigado-correio/index.html");
  });

  it("leaves the Spanish members app on the React routes", () => {
    expect(angelesStaticHtmlPath("app")).toBeNull();
    expect(angelesStaticHtmlPath("app/enter")).toBeNull();
    expect(angelesStaticHtmlPath("app/print/token")).toBeNull();
    expect(isAngelesFunnelPath("/angeles")).toBe(true);
    expect(isAngelesFunnelPath("/angeles/")).toBe(true);
    expect(isAngelesFunnelPath("/angeles/app")).toBe(false);
    expect(isAngelesFunnelPath("/")).toBe(false);
  });

  it("still matches /angeles/app instead of falling through to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(["/angeles", "/angeles/$"]).toContain(router.matchRoutes("/angeles").at(-1)?.routeId);
    expect(router.matchRoutes("/angeles/app").at(-1)?.routeId).toBe("/angeles/app/");
    expect(router.matchRoutes("/angeles/app/enter").at(-1)?.routeId).toBe("/angeles/app/enter");
    expect(router.matchRoutes("/").at(-1)?.routeId).toBe("/");
    expect(router.matchRoutes("/app").at(-1)?.routeId).toBe("/app/");
  });
});
