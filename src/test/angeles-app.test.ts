import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { ANGELES_DELIVERABLES, ANGELES_PROMISED_NAMES } from "@/config/angeles-deliverables";
import { ANGELES_PLAN_IDS, tierFromAngelesPlanId, tierFromPlanId, PLAN_IDS } from "@/config/offer";
import { buildAngelesMapPages } from "@/lib/angeles/map-pages";
import { buildAngelesReading } from "@/lib/angeles/reading";
import { parsePaymentEvent } from "@/lib/server/payment";
import { sendDeliveryEmail } from "@/lib/server/email";
import type { BuyerRecord } from "@/lib/buyer-types";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("BREVO_API_KEY", "test-connection-key");
  vi.stubEnv("LOVABLE_API_KEY", "test-lovable-key");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("angeles one-time plans", () => {
  it("keeps Guardian Angel plan matching unchanged", () => {
    expect(tierFromPlanId(PLAN_IDS.t47)).toBe(47);
    expect(tierFromAngelesPlanId(PLAN_IDS.t47)).toBeNull();
    expect(tierFromAngelesPlanId("")).toBeNull();
    expect(ANGELES_PLAN_IDS.front).toBe("plan_N6RYcR6Aw7XQr");
    expect(ANGELES_PLAN_IDS.back_redirect).toBe("plan_hh0bFwdwEemZ6");
    expect(tierFromAngelesPlanId(ANGELES_PLAN_IDS.front)).toBe(27);
    expect(tierFromAngelesPlanId(ANGELES_PLAN_IDS.back_redirect)).toBe(27);
  });

  it("marks metadata funnel angeles as a one-time tier 27 sale", () => {
    const parsed = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_angeles",
        email: "buyer@example.com",
        plan_id: "plan_N6RYcR6Aw7XQr",
        amount: 27,
        currency: "usd",
        metadata: { funnel: "angeles" },
      },
    });
    expect(parsed?.funnel).toBe("angeles");
    expect(parsed?.tier).toBe(27);
    expect(parsed?.paid).toBe(true);
  });

  it("marks the back-redirect plan as the same one-time Angeles access", () => {
    const parsed = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_angeles_brd",
        email: "buyer@example.com",
        plan_id: "plan_hh0bFwdwEemZ6",
        amount: 19,
        currency: "usd",
      },
    });
    expect(parsed?.funnel).toBe("angeles");
    expect(parsed?.tier).toBe(27);
    expect(parsed?.paid).toBe(true);
  });

  it("does not treat a Guardian Angel sale as angeles", () => {
    const parsed = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_ga",
        email: "buyer@example.com",
        plan_id: PLAN_IDS.t27,
        metadata: { funnel: "angeles" },
      },
    });
    expect(parsed?.funnel).toBe("guardian-angel");
    expect(parsed?.tier).toBe(27);
  });

  it("sends the Spanish delivery email to /angeles/app", async () => {
    fetchMock.mockResolvedValue(new Response('{"messageId":"test"}', { status: 201 }));
    const buyer: BuyerRecord = {
      email: "buyer@example.com",
      firstName: "Elena",
      sign: "Piscis",
      birthDate: "1978-03-04",
      tier: 27,
      paidTier: 27,
      printToken: "signed-token",
      journey: {},
      signs: [],
      updatedAt: "2027-01-01T00:00:00Z",
    };
    await expect(sendDeliveryEmail(buyer, "https://michaelmysterio.space", "pay_angeles", "angeles")).resolves.toBe(true);
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)) as { htmlContent: string; subject: string };
    expect(body.subject).toContain("Mapa del Ángel");
    expect(body.htmlContent).toContain("/angeles/app/enter");
    expect(body.htmlContent).not.toMatch(/mensual|suscrip|cada mes/i);
    expect(body.htmlContent).toContain("Mapa del Ángel de la Guarda");
    for (const name of ANGELES_PROMISED_NAMES) {
      expect(body.htmlContent).toContain(name);
    }
  });

  it("delivers exactly the VSL 2 promised names", () => {
    expect(ANGELES_DELIVERABLES.map((item) => item.title)).toEqual([...ANGELES_PROMISED_NAMES]);
  });

  it("builds a personalised map longer than 80 pages", () => {
    const reading = buildAngelesReading({
      firstName: "Elena",
      sign: "Piscis",
      birthDate: "1978-03-04",
    });
    expect(buildAngelesMapPages(reading).length).toBeGreaterThan(80);
  });
});
