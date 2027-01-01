import { describe, expect, it } from "vitest";

import { PLAN_IDS, PRODUCT_IDS, buildCheckoutUrl, isPlanConfigured } from "@/config/offer";
import { DELIVERABLES, deliverablesForTier } from "@/config/deliverables";
import { computeProfile } from "@/lib/angel/personalization";
import { askAngel, buildReading, dailyBlessing, monthlyReading } from "@/lib/angel";
import { resolveAccessTier } from "@/lib/server/whop";
import { parsePaymentEvent } from "@/lib/server/payment";
import { verifyWhopWebhook } from "@/lib/server/webhook";
import { hmacSha256Base64 } from "@/lib/server/crypto";

describe("personalization matches the PDF generator", () => {
  it("matches Maria / Pisces / 4 March 1978", () => {
    const profile = computeProfile({
      nome: "Maria",
      signo: 11,
      dia: 4,
      mes: 2,
      ano: 1978,
    });
    expect(profile.angel.name).toBe("Rochel");
    expect(profile.angel.id).toBe(69);
    expect(profile.expressionNumber).toBe(6);
    expect(profile.soulUrgeNumber).toBe(11);
    expect(profile.lifePathNumber).toBe(5);
    expect(profile.personalYear2027).toBe(9);
    expect(profile.angelSignNumber).toBe("444");
    expect(profile.synchronyDates.map((date) => date.formatted)).toEqual([
      "March 3, 2027",
      "October 18, 2027",
      "November 3, 2027",
    ]);
  });

  it("matches John and Linda samples", () => {
    const john = computeProfile({ nome: "John", signo: 4, dia: 10, mes: 7, ano: 1982 });
    expect(john.angel.name).toBe("Seheiah");
    expect(john.expressionNumber).toBe(2);
    expect(john.lifePathNumber).toBe(11);
    const linda = computeProfile({ nome: "Linda", signo: 9, dia: 29, mes: 11, ano: 1969 });
    expect(linda.angel.name).toBe("Poyel");
    expect(linda.expressionNumber).toBe(22);
  });

  it("builds a reading with the same synchrony dates", () => {
    const reading = buildReading({
      firstName: "Maria",
      sign: "Pisces",
      birthDate: "1978-03-04",
    });
    expect(reading.angel.name).toBe("Rochel");
    expect(reading.activationDates).toHaveLength(3);
    expect(dailyBlessing(reading, "2027-01-01").title).toContain("Maria");
    expect(askAngel(reading, "Should I rest?", "2027-01-01")).toBe(
      askAngel(reading, "Should I rest?", "2027-01-01"),
    );
    expect(monthlyReading(reading, 2027, 2)).toContain("Maria");
  });
});

describe("offer catalog and gating", () => {
  it("uses the live Whop plan IDs", () => {
    expect(PLAN_IDS).toEqual({
      t27: "plan_WFPkhGhEpMl34",
      t47: "plan_xbzsGCmZ3Kkq5",
      t77: "plan_qV05sVwUBFlmM",
      t100: "plan_HG0ulPrGJZezC",
    });
    expect(PRODUCT_IDS.t27).toBe("prod_KYsA6bwJ9rJ29");
    expect(isPlanConfigured(77)).toBe(true);
    expect(buildCheckoutUrl(77, { email: "a@b.com" })).toContain(
      "https://whop.com/checkout/ch_fTcsxcJHUwxXvTT/",
    );
    expect(buildCheckoutUrl(77, { email: "a@b.com" })).toContain("email=a%40b.com");
  });

  it("gives higher tiers every lower-tier item", () => {
    const starter = deliverablesForTier(27).map((item) => item.slug);
    const complete = deliverablesForTier(100).map((item) => item.slug);
    expect(starter.every((slug) => complete.includes(slug))).toBe(true);
    expect(DELIVERABLES.some((item) => item.slug === "monthly-readings")).toBe(true);
    expect(
      DELIVERABLES.some((item) => item.fileUrl === "/deliverables/prosperity-blessing.mp3"),
    ).toBe(true);
  });

  it("falls back to Starter when no paid tier is found", () => {
    expect(resolveAccessTier(null)).toBe(27);
    expect(resolveAccessTier(77)).toBe(77);
  });
});

describe("webhooks and payments", () => {
  it("recognizes a paid Starter plan", () => {
    const parsed = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_starter",
        customer_email: "buyer@example.com",
        status: "paid",
        variant_id: "plan_WFPkhGhEpMl34",
      },
    });
    expect(parsed?.tier).toBe(27);
  });

  it("ignores payments that are not one of the four plans", () => {
    const parsed = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_other",
        customer_email: "buyer@example.com",
        status: "paid",
        variant_id: "plan_other",
      },
    });
    expect(parsed?.tier).toBeNull();
  });

  it("verifies a Standard Webhooks signature", async () => {
    const rawKey = "ws_test_signing_key";
    const secret = rawKey;
    const body = '{"id":"msg_1","type":"payment.succeeded"}';
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = await hmacSha256Base64(rawKey, `msg_1.${timestamp}.${body}`);
    const headers = new Headers({
      "webhook-id": "msg_1",
      "webhook-timestamp": timestamp,
      "webhook-signature": `v1,${signature}`,
    });
    await expect(verifyWhopWebhook(body, headers, secret)).resolves.toBe(true);
  });
});
