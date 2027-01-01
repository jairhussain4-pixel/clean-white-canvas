import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PLAN_IDS, type TierId } from "@/config/offer";
import type { BuyerRecord } from "@/lib/buyer-types";
import { sendDeliveryEmail } from "@/lib/server/email";
import { deliveryAlreadySent } from "@/lib/server/idempotency";
import { parsePaymentEvent } from "@/lib/server/payment";

const fetchMock = vi.fn<typeof fetch>();

function buyer(tier: TierId): BuyerRecord {
  return {
    email: "buyer@example.com",
    firstName: "Maria",
    sign: "Pisces",
    birthDate: "1978-03-04",
    tier,
    paidTier: tier,
    printToken: "signed-token",
    journey: {},
    signs: [],
    updatedAt: "2027-01-01T00:00:00Z",
  };
}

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

describe("delivery follows the purchased plan, not the charged amount", () => {
  it.each([
    [PLAN_IDS.t27, 27],
    [PLAN_IDS.t47, 47],
    [PLAN_IDS.t77, 77],
    [PLAN_IDS.t100, 100],
  ] as const)("identifies %s with converted currency, fees or discounts", (plan, tier) => {
    for (const amount of [19.5, 53.21, 108, 4700]) {
      expect(
        parsePaymentEvent({
          type: "payment.succeeded",
          data: {
            id: "pay_test",
            user: { email: "buyer@example.com" },
            plan: { id: plan },
            amount,
            currency: "eur",
          },
        })?.tier,
      ).toBe(tier);
    }
  });

  it("never guesses a plan from an amount without a recognized plan ID", () => {
    expect(
      parsePaymentEvent({
        type: "payment.succeeded",
        data: {
          id: "pay_unknown",
          email: "buyer@example.com",
          amount: 47,
        },
      })?.tier,
    ).toBeNull();
  });

  it.each([
    [27, 8],
    [47, 14],
    [77, 18],
    [100, 24],
  ] as const)("sends tier %i with its own and lower-tier deliverables", async (tier, count) => {
    fetchMock.mockResolvedValue(new Response('{"messageId":"test"}', { status: 201 }));
    await expect(
      sendDeliveryEmail(buyer(tier), "https://michaelmysterio.space", "pay_test"),
    ).resolves.toBe(true);
    const call = fetchMock.mock.calls[0];
    expect(call?.[0]).toBe("https://connector-gateway.lovable.dev/brevo/smtp/email");
    const init = call?.[1];
    expect(init?.headers).toMatchObject({
      Authorization: "Bearer test-lovable-key",
      "X-Connection-Api-Key": "test-connection-key",
    });
    const body = JSON.parse(String(init?.body)) as {
      htmlContent: string; textContent: string; tags: string[];
      replyTo: { email: string };
    };
    expect(body.tags).toEqual(["ga-pay-pay_test"]);
    expect(body.replyTo.email).toBe("support@timetoprosperity.com");
    // Both formats must grant access to exactly the same resources.
    const links = [...body.htmlContent.matchAll(/href="([^"]+)"/g)]
      .map((match) => match[1]?.replaceAll("&amp;", "&"));
    for (const link of links) {
      expect(link).toBeDefined();
      expect(body.textContent).toContain(link);
    }
    expect(body.htmlContent.match(/<li>/g)).toHaveLength(count);
    const items = [
      [27, "prosperity-blessing-guide.pdf"],
      [47, "21-day-angel-prayer-journey.pdf"],
      [77, "40-day-angel-synchronicity-journal.pdf"],
      [100, "night-watch-sleep-prayers-booklet.pdf"],
    ] as const;
    for (const [required, file] of items) {
      if (tier >= required) {
        expect(body.htmlContent).toContain(file);
      } else {
        expect(body.htmlContent).not.toContain(file);
      }
    }
    if (tier === 100) {
      expect(body.htmlContent).toContain('href="https://michaelmysterio.space/app"');
      expect(body.htmlContent).not.toContain("item=monthly-readings");
    }
  });
});

describe("Brevo delivery safeguards", () => {
  it("checks the payment tag through the linked connection before resending", async () => {
    fetchMock.mockResolvedValue(new Response('{"events":[{"tag":"ga-pay-pay_test"}]}'));
    await expect(deliveryAlreadySent("buyer@example.com", "pay_test")).resolves.toBe(true);
    const call = fetchMock.mock.calls[0];
    const url = new URL(String(call?.[0]));
    expect(url.origin).toBe("https://connector-gateway.lovable.dev");
    expect(url.pathname).toBe("/brevo/smtp/statistics/events");
    expect(url.searchParams.get("tags")).toBe(JSON.stringify(["ga-pay-pay_test"]));
  });

  it("blocks delivery when credentials or the delivery lookup are unavailable", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "");
    await expect(deliveryAlreadySent("buyer@example.com", "pay_test")).resolves.toBeNull();
    await expect(
      sendDeliveryEmail(buyer(27), "https://michaelmysterio.space", "pay_test"),
    ).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports a failed lookup without permitting a duplicate delivery", async () => {
    fetchMock.mockResolvedValue(new Response('{"code":"unavailable"}', { status: 503 }));
    await expect(deliveryAlreadySent("buyer@example.com", "pay_test")).resolves.toBeNull();
  });

  it("returns delivery failure on a network error so the webhook can retry", async () => {
    fetchMock.mockRejectedValue(new Error("network failure"));
    await expect(
      sendDeliveryEmail(buyer(27), "https://michaelmysterio.space", "pay_test"),
    ).resolves.toBe(false);
  });
});
