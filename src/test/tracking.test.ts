import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLAN_IDS, buildCheckoutUrl } from "@/config/offer";
import { captureTracking } from "@/lib/tracking";
import { initializePixel, trackBrowserEvent } from "@/lib/browser-tracking";
import { parsePaymentEvent } from "@/lib/server/payment";
import { buildUtmifyOrder, sendUtmifyOrder } from "@/lib/server/utmify.server";
import { sendPurchaseCapi } from "@/lib/server/capi";
import { verifyWhopWebhook } from "@/lib/server/webhook";

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock); fetchMock.mockReset();
  vi.stubEnv("META_CAPI_TOKEN", "test-token"); vi.stubEnv("UTMIFY_API_TOKEN", "test-token");
  localStorage.clear(); window.gaMetaInitialized = false; window.fbq = vi.fn();
  document.cookie = "_fbc=; Max-Age=0; Path=/"; document.cookie = "_fbp=; Max-Age=0; Path=/";
  window.history.replaceState({}, "", "/");
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });

function payment() {
  const parsed = parsePaymentEvent({ type: "payment.succeeded", data: {
    id: "pay_test", email: "buyer@example.com", plan_id: PLAN_IDS.t47, status: "paid",
    total: { amount: "53.21", currency: "eur" }, amount_after_fees: { amount: "50.11", currency: "eur" },
    created_at: "2027-01-01T00:00:00Z", paid_at: "2027-01-01T00:01:00Z",
    metadata: { utm_campaign: "campaign-123" },
  } });
  if (!parsed) throw new Error("Fixture invalid");
  return parsed;
}

describe("campaign and browser event rules", () => {
  it("keeps UTMs and a stable fbc through the checkout", () => {
    window.history.replaceState({}, "", "/?utm_campaign=campaign-123&fbclid=click-123&src=facebook&sck=ad-123");
    const first = captureTracking(); const second = captureTracking();
    expect(second.fbc).toBe(first.fbc); expect(first.fbc).toMatch(/^fb\.1\.\d+\.click-123$/);
    window.history.replaceState({}, "", "/");
    expect(captureTracking().utm_campaign).toBe("campaign-123");
    const url = new URL(buildCheckoutUrl(47, captureTracking()) ?? "");
    expect(url.searchParams.get("utm_campaign")).toBe("campaign-123");
    expect(url.searchParams.get("metadata[tracking_session_id]")).toBe(first.tracking_session_id);
    expect(url.searchParams.get("sck")).toBe("ad-123");
  });
  it("initializes the pixel only once and shares the exact event ID with CAPI", () => {
    fetchMock.mockResolvedValue(new Response('{"ok":true}'));
    initializePixel(); initializePixel();
    const id = trackBrowserEvent("Lead", { email: "buyer@example.com" });
    expect(window.fbq).toHaveBeenCalledWith("init", "2072815836722059");
    expect(vi.mocked(window.fbq!).mock.calls.filter((call) => call[0] === "init")).toHaveLength(1);
    expect(window.fbq).toHaveBeenCalledWith("track", "Lead", {}, { eventID: id });
    const event = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(event.eventId).toBe(id); expect(event.eventName).toBe("Lead");
  });
  it("retries a failed server send without replaying the browser pixel", async () => {
    vi.useFakeTimers(); fetchMock.mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValue(new Response('{"ok":true}'));
    trackBrowserEvent("InitiateCheckout", { value: 47 });
    await vi.runAllTimersAsync();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(fetchMock.mock.calls[1]?.[1]?.body);
    expect(vi.mocked(window.fbq!).mock.calls.filter((call) => call[0] === "track")).toHaveLength(1);
  });
});

describe("sale payload and retry rules", () => {
  it("uses the real currency, amount, net and UTMs rather than the plan list price", () => {
    const p = payment(); const order = buildUtmifyOrder(p, p.metadata);
    expect(p.tier).toBe(47); expect(order.orderId).toBe("pay_test");
    expect(order.commission).toEqual({ totalPriceInCents: 5321, gatewayFeeInCents: 310, userCommissionInCents: 5011, currency: "EUR" });
    expect(order.trackingParameters["utm_campaign"]).toBe("campaign-123");
    expect(order.approvedDate).toBe("2027-01-01 00:01:00");
  });
  it("does not turn an unknown event or unconfirmed payment into a paid sale", () => {
    expect(parsePaymentEvent({ data: { id: "pay_x", email: "buyer@example.com", status: "paid" } })?.paid).toBe(false);
    expect(parsePaymentEvent({ type: "payment.refunded", data: { id: "pay_x", email: "buyer@example.com", status: "paid" } })?.paid).toBe(false);
  });
  it("reports UTMify rejection instead of acknowledging the order", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 422 }));
    await expect(sendUtmifyOrder(payment(), {})).resolves.toBe(false);
  });
  it("uses the payment ID, original time and real value for Purchase and checks Meta acknowledgement", async () => {
    fetchMock.mockResolvedValue(new Response('{"events_received":0}'));
    const p = payment();
    await expect(sendPurchaseCapi({ paymentId: p.paymentId, email: p.email, amountCents: 5321,
      currency: p.currency, paidAt: p.paidAt })).resolves.toBe(false);
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body.data[0].event_id).toBe("pay_test");
    expect(body.data[0].event_time).toBe(Date.parse(p.paidAt) / 1000);
    expect(body.data[0].custom_data).toEqual({ value: 53.21, currency: "EUR" });
  });
  it("accepts the official Whop ws_ signature vector and rejects stale replay", async () => {
    const secret = "ws_0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    const body = '{"id":"msg_bQPHmO2eBnHYtWWuxAN9K3Xd","type":"payment.succeeded","api_version":"v1"}';
    const headers = new Headers({ "webhook-id": "msg_bQPHmO2eBnHYtWWuxAN9K3Xd", "webhook-timestamp": "1786381404",
      "webhook-signature": "v1,046B11XXOpx7zrQSTM+XYW8FwYZ+NqHCuvMDAF5Wr/A=" });
    await expect(verifyWhopWebhook(body, headers, secret, 1786381404)).resolves.toBe(true);
    await expect(verifyWhopWebhook(body, headers, secret, 1786381804)).resolves.toBe(false);
  });
  it("verifies Standard Webhooks using decoded base64 key bytes and rejects a modified body", async () => {
    const bytes = new TextEncoder().encode("test-signing-key");
    const secret = `whsec_${btoa(String.fromCharCode(...bytes))}`;
    const timestamp = Math.floor(Date.now() / 1000), body = '{"type":"payment.succeeded"}';
    const key = await crypto.subtle.importKey("raw", bytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signed = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`msg_test.${timestamp}.${body}`));
    const signature = btoa(String.fromCharCode(...new Uint8Array(signed)));
    const headers = new Headers({ "webhook-id": "msg_test", "webhook-timestamp": String(timestamp), "webhook-signature": `v1,${signature}` });
    await expect(verifyWhopWebhook(body, headers, secret, timestamp)).resolves.toBe(true);
    await expect(verifyWhopWebhook(body + " ", headers, secret, timestamp)).resolves.toBe(false);
  });
});
