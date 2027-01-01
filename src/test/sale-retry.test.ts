import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLAN_IDS } from "@/config/offer";
import { parsePaymentEvent } from "@/lib/server/payment";
import { processPaidSale } from "@/lib/server/sale.server";
import { sendPurchaseCapi } from "@/lib/server/capi";
import { sendUtmifyOrder } from "@/lib/server/utmify.server";
import { sendDeliveryEmail } from "@/lib/server/email";
import { deliveryAlreadySent } from "@/lib/server/idempotency";

const state = vi.hoisted(() => ({ previous: null as null | { paid_at: string; meta_sent_at: string | null; utmify_sent_at: string | null }, updates: [] as Record<string, unknown>[] }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  from: (table: string) => {
    const query = {
      select: () => query, eq: () => query, gte: () => query, lte: () => query, order: () => query,
      maybeSingle: async () => ({ data: state.previous, error: null }),
      limit: async () => ({ data: [], error: null }),
      upsert: async () => ({ error: null }),
      update: (value: Record<string, unknown>) => { state.updates.push(value); return { eq: async () => ({ error: null }) }; },
    };
    return query;
  },
} }));
vi.mock("@/lib/server/capi", () => ({ sendPurchaseCapi: vi.fn() }));
vi.mock("@/lib/server/utmify.server", () => ({ sendUtmifyOrder: vi.fn() }));
vi.mock("@/lib/server/email", () => ({ sendDeliveryEmail: vi.fn() }));
vi.mock("@/lib/server/idempotency", () => ({ deliveryAlreadySent: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ payloadFromBuyer: (value: unknown) => value, buyerFromSession: async (value: unknown) => value }));

beforeEach(() => {
  state.previous = null; state.updates = []; vi.clearAllMocks();
  vi.mocked(sendPurchaseCapi).mockResolvedValue(true); vi.mocked(sendUtmifyOrder).mockResolvedValue(true);
  vi.mocked(deliveryAlreadySent).mockResolvedValue(true); vi.mocked(sendDeliveryEmail).mockResolvedValue(true);
});
afterEach(() => vi.restoreAllMocks());

function fixture() {
  const raw = { type: "payment.succeeded", data: { id: "pay_retry", plan_id: PLAN_IDS.t47,
    email: "buyer@example.com", amount: "47.00", currency: "usd", paid_at: "2027-01-01T00:00:00Z" } };
  const payment = parsePaymentEvent(raw); if (!payment) throw new Error("Fixture invalid");
  return { raw, payment };
}

describe("independent paid sale destination confirmations", () => {
  it("fails for retry when Meta rejects, but still sends and confirms UTMify", async () => {
    vi.mocked(sendPurchaseCapi).mockResolvedValue(false);
    const { payment, raw } = fixture();
    await expect(processPaidSale(payment, raw, "https://michaelmysterio.space")).resolves.toBe(false);
    expect(sendUtmifyOrder).toHaveBeenCalledTimes(1);
    expect(state.updates.some((update) => update["utmify_sent_at"])).toBe(true);
  });
  it("retries only UTMify when Meta and delivery were already confirmed", async () => {
    state.previous = { paid_at: "2027-01-01T00:00:00Z", meta_sent_at: "2027-01-01T00:01:00Z", utmify_sent_at: null };
    const { payment, raw } = fixture();
    await expect(processPaidSale(payment, raw, "https://michaelmysterio.space")).resolves.toBe(true);
    expect(sendPurchaseCapi).not.toHaveBeenCalled(); expect(sendDeliveryEmail).not.toHaveBeenCalled();
    expect(sendUtmifyOrder).toHaveBeenCalledTimes(1);
  });
  it("does not acknowledge a failed delivery or replay confirmed tracking", async () => {
    state.previous = { paid_at: "2027-01-01T00:00:00Z", meta_sent_at: "2027-01-01T00:01:00Z", utmify_sent_at: "2027-01-01T00:01:00Z" };
    vi.mocked(deliveryAlreadySent).mockResolvedValue(false); vi.mocked(sendDeliveryEmail).mockResolvedValue(false);
    const { payment, raw } = fixture();
    await expect(processPaidSale(payment, raw, "https://michaelmysterio.space")).resolves.toBe(false);
    expect(sendUtmifyOrder).not.toHaveBeenCalled(); expect(sendPurchaseCapi).not.toHaveBeenCalled();
  });
});
