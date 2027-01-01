import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildAngelesCheckoutMetadata } from "@/lib/angeles-checkout";
import { parsePaymentEvent } from "@/lib/server/payment";
import { createAngelesCheckout } from "@/lib/server/angeles-checkout.server";
import { buildUtmifyOrder } from "@/lib/server/utmify.server";
import { processPaidSale } from "@/lib/server/sale.server";
import { sendPurchaseCapi } from "@/lib/server/capi";
import { sendUtmifyOrder } from "@/lib/server/utmify.server";
import { deliveryAlreadySent } from "@/lib/server/idempotency";

const publicDir = path.resolve(__dirname, "../../public/angeles");

function loadScript(name: string) {
  const source = readFileSync(path.join(publicDir, name), "utf8");
  window.eval(source);
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
  localStorage.clear();
  window.history.replaceState({}, "", "/angeles/");
  document.cookie = "_fbc=; Max-Age=0; Path=/";
  document.cookie = "_fbp=; Max-Age=0; Path=/";
  vi.stubEnv("WHOP_API_KEY", "test-whop-key");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("angeles landing attribution", () => {
  it("stores UTMs, fbclid, fbc and fbp and keeps them after the query string is gone", () => {
    window.history.replaceState(
      {},
      "",
      "/angeles/?utm_source=FB&utm_campaign=CampanhaTesteUtms%7C00000000000000001&utm_medium=adsetTesteUtms%7C00000000000000002&utm_content=adTeste&utm_id=utm-1&fbclid=fbclidTest123",
    );
    loadScript("config.js");
    loadScript("angeles-tracking.js");
    const stored = JSON.parse(localStorage.getItem("ga_tracking") || "{}") as Record<
      string,
      string
    >;
    expect(stored["utm_source"]).toBe("FB");
    expect(stored["utm_campaign"]).toBe("CampanhaTesteUtms|00000000000000001");
    expect(stored["utm_id"]).toBe("utm-1");
    expect(stored["fbclid"]).toBe("fbclidTest123");
    expect(stored["fbc"]).toMatch(/^fb\.1\.\d+\.fbclidTest123$/);
    expect(stored["fbp"]).toMatch(/^fb\.1\./);
    expect(stored["event_source_url"]).toContain("utm_source=FB");

    window.history.replaceState({}, "", "/angeles/quiz");
    const again = window.AngelesTrack.captureTracking();
    expect(again["utm_campaign"]).toBe("CampanhaTesteUtms|00000000000000001");
    expect(again["fbclid"]).toBe("fbclidTest123");
    expect(again["fbc"]).toBe(stored["fbc"]);
    expect(again["event_source_url"]).toBe(stored["event_source_url"]);

    const payload = window.angelesCheckoutPayload("vsl2");
    expect(payload["utm_source"]).toBe("FB");
    expect(payload["fbclid"]).toBe("fbclidTest123");
    expect(payload["fbc"]).toBe(stored["fbc"]);
    expect(payload["fbp"]).toBe(stored["fbp"]);
    expect(payload["event_source_url"]).toBe(stored["event_source_url"]);
  });

  it("does not block the Angeles checkout request when competitor UTMify hosts are blocked", () => {
    loadScript("angeles-hooks.js");
    expect(
      window.fetch("https://cdn.utmify.com.br/scripts/utms/latest.js").then(() => true),
    ).resolves.toBe(true);
    return window
      .fetch("/api/angeles/checkout", { method: "POST", body: "{}" })
      .then((response) => {
        expect(fetchMock).toHaveBeenCalled();
        expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("/api/angeles/checkout");
        expect(response.status).toBe(200);
      });
  });
});

describe("angeles checkout metadata", () => {
  it("copies campaign fields and client data onto the Whop checkout metadata", () => {
    const metadata = buildAngelesCheckoutMetadata(
      "vsl2",
      {
        utm_source: "FB",
        utm_campaign: "CampanhaTesteUtms|00000000000000001",
        utm_medium: "adsetTesteUtms|00000000000000002",
        utm_content: "adTeste",
        utm_id: "utm-1",
        fbclid: "fbclidTest123",
        fbc: "fb.1.1.fbclidTest123",
        fbp: "fb.1.1.2",
        event_source_url: "https://michaelmysterio.space/angeles/?utm_source=FB",
      },
      { ip: "203.0.113.8", userAgent: "TestAgent" },
    );
    expect(metadata).toMatchObject({
      lang: "es",
      stage: "front",
      funnel: "angeles",
      utm_source: "FB",
      utm_id: "utm-1",
      fbclid: "fbclidTest123",
      fbc: "fb.1.1.fbclidTest123",
      fbp: "fb.1.1.2",
      client_ip_address: "203.0.113.8",
      client_user_agent: "TestAgent",
    });
  });

  it("creates a Whop checkout whose metadata carries the landing UTMs", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ purchase_url: "https://whop.com/checkout/ch_newAngeles/" }), {
        status: 200,
      }),
    );
    const request = new Request("https://michaelmysterio.space/api/angeles/checkout", {
      method: "POST",
      headers: { "cf-connecting-ip": "203.0.113.8", "user-agent": "TestAgent" },
    });
    await expect(
      createAngelesCheckout(
        "vsl2",
        {
          utm_source: "FB",
          utm_campaign: "CampanhaTesteUtms",
          fbclid: "click-1",
          event_source_url: "https://michaelmysterio.space/angeles/?utm_source=FB",
        },
        request,
      ),
    ).resolves.toBe("https://whop.com/checkout/ch_newAngeles/");
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body.variant_id).toBe("plan_N6RYcR6Aw7XQr");
    expect(body.metadata.funnel).toBe("angeles");
    expect(body.metadata.utm_source).toBe("FB");
    expect(body.metadata.fbclid).toBe("click-1");
    expect(body.metadata.fbc).toMatch(/^fb\.1\.\d+\.click-1$/);
    expect(body.metadata.client_ip_address).toBe("203.0.113.8");
    expect(body.metadata.client_user_agent).toBe("TestAgent");
  });
});

describe("angeles paid sale destinations", () => {
  it("sends Angeles UTMs and the Angeles product to UTMify", () => {
    const payment = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_angeles_utm",
        email: "buyer@example.com",
        plan_id: "plan_N6RYcR6Aw7XQr",
        status: "paid",
        total: { amount: "27.00", currency: "usd" },
        metadata: {
          funnel: "angeles",
          utm_source: "FB",
          utm_campaign: "CampanhaTesteUtms|00000000000000001",
          utm_id: "utm-1",
        },
      },
    });
    if (!payment) throw new Error("Fixture invalid");
    const order = buildUtmifyOrder(payment, payment.metadata);
    expect(order.products[0]?.id).toBe("prod_Vn7Qa91ZRWHH1");
    expect(order.products[0]?.name).toBe("Mapa del Ángel de la Guarda");
    expect(order.trackingParameters["utm_source"]).toBe("FB");
    expect(order.trackingParameters["utm_campaign"]).toBe("CampanhaTesteUtms|00000000000000001");
    expect(order.trackingParameters["utm_id"]).toBe("utm-1");
  });
});

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => {
      const query = {
        select: () => query,
        eq: () => query,
        gte: () => query,
        lte: () => query,
        order: () => query,
        maybeSingle: async () => ({ data: null, error: null }),
        limit: async () => ({ data: [], error: null }),
        upsert: async () => ({ error: null }),
        update: () => ({ eq: async () => ({ error: null }) }),
      };
      return query;
    },
  },
}));
vi.mock("@/lib/server/capi", () => ({ sendPurchaseCapi: vi.fn() }));
vi.mock("@/lib/server/utmify.server", async () => {
  const actual = await vi.importActual<typeof import("@/lib/server/utmify.server")>(
    "@/lib/server/utmify.server",
  );
  return { ...actual, sendUtmifyOrder: vi.fn() };
});
vi.mock("@/lib/server/email", () => ({ sendDeliveryEmail: vi.fn() }));
vi.mock("@/lib/server/idempotency", () => ({ deliveryAlreadySent: vi.fn() }));
vi.mock("@/lib/server/session", () => ({
  payloadFromBuyer: (value: unknown) => value,
  buyerFromSession: async (value: unknown) => value,
}));

describe("angeles purchase CAPI", () => {
  it("sends one Purchase with event id purchase_<payment id>", async () => {
    vi.mocked(sendPurchaseCapi).mockResolvedValue(true);
    vi.mocked(sendUtmifyOrder).mockResolvedValue(true);
    vi.mocked(deliveryAlreadySent).mockResolvedValue(true);
    const payment = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_angeles_capi",
        email: "buyer@example.com",
        plan_id: "plan_N6RYcR6Aw7XQr",
        status: "paid",
        amount: "27.00",
        currency: "usd",
        paid_at: "2027-01-01T00:00:00Z",
        metadata: {
          funnel: "angeles",
          fbp: "fb.1.1.2",
          fbc: "fb.1.1.click",
          event_source_url: "https://michaelmysterio.space/angeles/?utm_source=FB",
          client_ip_address: "203.0.113.8",
          client_user_agent: "TestAgent",
        },
      },
    });
    if (!payment) throw new Error("Fixture invalid");
    await expect(processPaidSale(payment, {}, "https://michaelmysterio.space")).resolves.toBe(true);
    expect(sendPurchaseCapi).toHaveBeenCalledTimes(1);
    expect(sendPurchaseCapi).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentId: "pay_angeles_capi",
        eventId: "purchase_pay_angeles_capi",
        fbp: "fb.1.1.2",
        fbc: "fb.1.1.click",
        ip: "203.0.113.8",
        userAgent: "TestAgent",
        sourceUrl: "https://michaelmysterio.space/angeles/?utm_source=FB",
      }),
    );
    expect(sendUtmifyOrder).toHaveBeenCalledTimes(1);
  });
});

declare global {
  interface Window {
    AngelesTrack: { captureTracking: () => Record<string, string> };
    angelesCheckoutPayload: (kind: string) => Record<string, string>;
  }
}
