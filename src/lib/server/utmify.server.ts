import { PRODUCT_IDS, TIER_NAME, TIER_PLAN_KEY } from "@/config/offer";
import type { ParsedPayment } from "@/lib/server/payment";

function utc(date: string): string { return new Date(date).toISOString().slice(0, 19).replace("T", " "); }
export function buildUtmifyOrder(payment: ParsedPayment, metadata: Record<string, unknown>) {
  if (!payment.tier || payment.amountCents === null) throw new Error("Missing payment money or plan");
  const net = payment.netCents ?? payment.amountCents;
  const trackingParameters: Record<string, string | null> = {};
  for (const key of ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    trackingParameters[key] = typeof metadata[key] === "string" ? String(metadata[key]) : null;
  }
  return {
    orderId: payment.paymentId, platform: "Whop", status: "paid",
    paymentMethod: ["pix", "boleto", "paypal", "free_price"].includes(payment.paymentMethod) ? payment.paymentMethod : "credit_card",
    createdAt: utc(payment.createdAt), approvedDate: utc(payment.paidAt), refundedAt: null,
    customer: { name: payment.firstName ?? payment.email, email: payment.email, phone: null, document: null },
    products: [{ id: PRODUCT_IDS[TIER_PLAN_KEY[payment.tier]], name: `Guardian Angel ${TIER_NAME[payment.tier]}`,
      planId: payment.planId, planName: TIER_NAME[payment.tier], quantity: 1, priceInCents: payment.amountCents }],
    trackingParameters,
    commission: { totalPriceInCents: payment.amountCents, gatewayFeeInCents: Math.max(0, payment.amountCents - net),
      userCommissionInCents: net, currency: payment.currency }, isTest: payment.test,
  };
}

export async function sendUtmifyOrder(payment: ParsedPayment, metadata: Record<string, unknown>): Promise<boolean> {
  const token = process.env["UTMIFY_API_TOKEN"]?.trim();
  if (!token) return false;
  try {
    const response = await fetch("https://api.utmify.com.br/api-credentials/orders", {
      method: "POST", headers: { "content-type": "application/json", "x-api-token": token },
      body: JSON.stringify(buildUtmifyOrder(payment, metadata)), signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      console.error(`UTMify rejected order: HTTP ${response.status}`);
      return false;
    }
    const result = await response.json() as { error?: unknown; ok?: boolean; success?: boolean };
    return !result.error && result.ok !== false && result.success !== false;
  } catch {
    console.error("UTMify order unavailable");
    return false;
  }
}
