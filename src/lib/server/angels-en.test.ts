import { describe, expect, it } from "vitest";
import { parsePaymentEvent } from "@/lib/server/payment";
import { buildUtmifyOrder } from "@/lib/server/utmify.server";
import { PLAN_IDS } from "@/config/offer";

describe("angels english funnel isolation", () => {
  it("routes plan_5cku0spCw58zp to funnel=angels with amountCents=2900", () => {
    const parsed = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_en_test_123",
        status: "paid",
        total: 29,
        currency: "usd",
        plan: { id: "plan_5cku0spCw58zp" },
        user: { email: "buyer@example.com", name: "Jane Doe" },
        metadata: { funnel: "angels", lang: "en", stage: "front" },
      },
    });
    expect(parsed).not.toBeNull();
    expect(parsed?.funnel).toBe("angels");
    expect(parsed?.amountCents).toBe(2900);
    expect(parsed?.paymentId).toBe("pay_en_test_123");
  });

  it("keeps Spanish /angeles funnel untouched", () => {
    const parsed = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_es_test_456",
        status: "paid",
        total: 27,
        currency: "usd",
        plan: { id: "plan_N6RYcR6Aw7XQr" },
        user: { email: "comprador@example.com", name: "Maria" },
        metadata: { funnel: "angeles", lang: "es" },
      },
    });
    expect(parsed).not.toBeNull();
    expect(parsed?.funnel).toBe("angeles");
  });

  it("keeps Guardian Angel plan matching unchanged", () => {
    const parsed = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_ga_test_789",
        status: "paid",
        total: 27.9,
        currency: "usd",
        plan: { id: PLAN_IDS.t27 },
        user: { email: "buyer@example.com", name: "Jane Doe" },
        metadata: { funnel: "angels" },
      },
    });
    expect(parsed?.funnel).toBe("guardian-angel");
    expect(parsed?.tier).toBe(27);
  });

  it("sends the English product to UTMify and leaves Spanish and Guardian Angel orders unchanged", () => {
    const english = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_en_utm",
        email: "buyer@example.com",
        plan_id: "plan_5cku0spCw58zp",
        status: "paid",
        total: 29,
        currency: "usd",
        metadata: { funnel: "angels", utm_source: "FB", utm_id: "utm-en" },
      },
    });
    const spanish = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_es_utm",
        email: "buyer@example.com",
        plan_id: "plan_N6RYcR6Aw7XQr",
        status: "paid",
        total: 27,
        currency: "usd",
        metadata: { funnel: "angeles", utm_source: "FB", utm_id: "utm-es" },
      },
    });
    const guardian = parsePaymentEvent({
      type: "payment.succeeded",
      data: {
        id: "pay_ga_utm",
        email: "buyer@example.com",
        plan_id: PLAN_IDS.t27,
        status: "paid",
        total: 27.9,
        currency: "usd",
        metadata: { utm_source: "FB", utm_id: "utm-ga" },
      },
    });
    if (!english || !spanish || !guardian) throw new Error("Fixture invalid");
    const englishOrder = buildUtmifyOrder(english, english.metadata);
    const spanishOrder = buildUtmifyOrder(spanish, spanish.metadata);
    const guardianOrder = buildUtmifyOrder(guardian, guardian.metadata);
    expect(englishOrder.products[0]?.id).toBe("prod_iwjCTKCjltpCz");
    expect(englishOrder.products[0]?.name).toBe("Guardian Angel Map");
    expect(englishOrder.trackingParameters["utm_id"]).toBe("utm-en");
    expect(spanishOrder.products[0]?.id).toBe("prod_Vn7Qa91ZRWHH1");
    expect(spanishOrder.products[0]?.name).toBe("Mapa del Ángel de la Guarda");
    expect(guardianOrder.products[0]?.id).toBe("prod_KYsA6bwJ9rJ29");
    expect(guardianOrder.trackingParameters["utm_id"]).toBeUndefined();
  });
});
