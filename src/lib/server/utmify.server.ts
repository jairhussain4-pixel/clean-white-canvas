import { ANGELS_EN_PRODUCT_IDS } from "@/config/angels-en-offer";
import { ANGELES_PLAN_IDS, ANGELES_PRODUCT_IDS, PRODUCT_IDS, TIER_NAME, TIER_PLAN_KEY } from "@/config/offer";
import type { ParsedPayment } from "@/lib/server/payment";

function utc(date: string): string { return new Date(date).toISOString().slice(0, 19).replace("T", " "); }
export function buildUtmifyOrder(payment: ParsedPayment, metadata: Record<string, unknown>) {
  if (!payment.tier || payment.amountCents === null) throw new Error("Missing payment money or plan");
  const net = payment.netCents ?? payment.amountCents;
  const trackingParameters: Record<string, string | null> = {};
  const angelsEn = payment.funnel === "angels";
  const angeles = payment.funnel === "angeles";
  const trackingKeys = angeles || angelsEn
    ? ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"]
    : ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  for (const key of trackingKeys) {
    trackingParameters[key] = typeof metadata[key] === "string" ? String(metadata[key]) : null;
  }
  const angelesBack = payment.planId === ANGELES_PLAN_IDS.back_redirect;
  const productId = angelsEn
    ? ANGELS_EN_PRODUCT_IDS.front
    : angeles
      ? (angelesBack ? ANGELES_PRODUCT_IDS.back_redirect : ANGELES_PRODUCT_IDS.front)
      : PRODUCT_IDS[TIER_PLAN_KEY[payment.tier]];
  const productName = angelsEn
    ? "Guardian Angel Map"
    : angeles
      ? "Mapa del Ángel de la Guarda"
      : `Guardian Angel ${TIER_NAME[payment.tier]}`;
  const planName = angelsEn ? "Guardian Angel Map" : angeles ? "Mapa del Ángel de la Guarda" : TIER_NAME[payment.tier];
  return {
    orderId: payment.paymentId, platform: "Whop", status: "paid",
    paymentMethod: ["pix", "boleto", "paypal", "free_price"].includes(payment.paymentMethod) ? payment.paymentMethod : "credit_card",
    createdAt: utc(payment.createdAt), approvedDate: utc(payment.paidAt), refundedAt: null,
    customer: { name: payment.firstName ?? payment.email, email: payment.email, phone: null, document: null },
    products: [{ id: productId, name: productName,
      planId: payment.planId, planName, quantity: 1, priceInCents: payment.amountCents }],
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
