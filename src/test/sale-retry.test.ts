import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLAN_IDS } from "@/config/offer";
import { parsePaymentEvent } from "@/lib/server/payment";
import { processPaidSale } from "@/lib/server/sale.server";
import { sendPurchaseCapi } from "@/lib/server/capi";
import { sendUtmifyOrder } from "@/lib/server/utmify.server";
import { sendDeliveryEmail } from "@/lib/server/email";
import { deliveryAlreadySent } from "@/lib/server/idempotency";

const state = vi.hoisted(() => ({
  previous: null as null | { paid_at: string; meta_sent_at: string | null; utmify_sent_at: string | null },
  claim: null as null | { session_id: string }, sessions: [] as Record<string, unknown>[],
  updates: [] as Record<string, unknown>[], upserts: [] as Record<string, unknown>[],
}));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  from: (table: string) => {
    const query = {
      select: () => query, eq: () => query, gte: () => query, lte: () => query, order: () => query,
      maybeSingle: async () => ({ data: table === "checkout_claims" ? state.claim : state.previous, error: null }),
      // Only a direct lookup by session ID (limit 1) finds the session; the e-mail fallback (limit 2) finds none.
      limit: async (count: number) => ({ data: count === 1 ? state.sessions : [], error: null }),
      upsert: async (value: Record<string, unknown>) => { state.upserts.push(value); return { error: null }; },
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
  state.previous = null; state.claim = null; state.sessions = []; state.updates = []; state.upserts = []; vi.clearAllMocks();
  vi.mocked(sendPurchaseCapi).mockResolvedValue(true); vi.mocked(sendUtmifyOrder).mockResolvedValue(true);
  vi.mocked(deliveryAlreadySent).mockResolvedValue(true); vi.mocked(sendDeliveryEmail).mockResolvedValue(true);
});
afterEach(() => vi.restoreAllMocks());

function fixture(paidAt = "2027-01-01T00:00:00Z") {
  const raw = { type: "payment.succeeded", data: { id: "pay_retry", plan_id: PLAN_IDS.t47,
    email: "buyer@example.com", amount: "47.00", currency: "usd", paid_at: paidAt } };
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

describe("campaign attribution when Whop returns no campaign data", () => {
  const session = { id: "aea72b67-1221-4e74-8e38-7b75e8563db7", email: "other@example.com",
    utm_source: "FB", utm_campaign: "CampanhaTesteUtms|00000000000000001" };
  it("uses the session that returned from checkout even when the payer's e-mail differs", async () => {
    state.claim = { session_id: session.id }; state.sessions = [session];
    const { payment, raw } = fixture(new Date().toISOString());
    await expect(processPaidSale(payment, raw, "https://michaelmysterio.space")).resolves.toBe(true);
    expect(state.upserts[0]).toMatchObject({ session_id: session.id, matched_by: "return" });
    expect(vi.mocked(sendUtmifyOrder).mock.calls[0]?.[1]).toMatchObject({
      utm_source: "FB", utm_campaign: "CampanhaTesteUtms|00000000000000001" });
  });
  it("delivers the e-mail but holds Meta and UTMify for Whop's retry while a new sale has no campaign", async () => {
    vi.mocked(deliveryAlreadySent).mockResolvedValue(false);
    const { payment, raw } = fixture(new Date().toISOString());
    await expect(processPaidSale(payment, raw, "https://michaelmysterio.space")).resolves.toBe(false);
    expect(sendDeliveryEmail).toHaveBeenCalledTimes(1);
    expect(sendUtmifyOrder).not.toHaveBeenCalled(); expect(sendPurchaseCapi).not.toHaveBeenCalled();
  });
  it("sends the sale on the retry even if the buyer never returned", async () => {
    state.previous = { paid_at: new Date().toISOString(), meta_sent_at: null, utmify_sent_at: null };
    const { payment, raw } = fixture(new Date().toISOString());
    await expect(processPaidSale(payment, raw, "https://michaelmysterio.space")).resolves.toBe(true);
    expect(sendUtmifyOrder).toHaveBeenCalledTimes(1); expect(sendPurchaseCapi).toHaveBeenCalledTimes(1);
  });
});
