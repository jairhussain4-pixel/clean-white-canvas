export const ANGELS_EN_PLAN_IDS = {
  front: "plan_5cku0spCw58zp",
} as const;

export const ANGELS_EN_PRODUCT_IDS = {
  front: "prod_iwjCTKCjltpCz",
} as const;

export const ANGELS_EN_CHECKOUT_IDS = {
  front: "ch_3e3OCjYJ5jx0wEk",
} as const;

export const ANGELS_EN_PRICES = {
  front: 29,
} as const;

export const ANGELS_EN_SUPPORT_EMAIL = "support@timetoprosperity.com";
export const ANGELS_EN_EMAIL_SENDER_NAME = "Guardian Angel Map";
export const ANGELS_EN_REDIRECT_URL = "https://michaelmysterio.space/angels/app/enter";
export const ANGELS_EN_DISCLAIMER =
  "For spiritual, inspirational, and entertainment purposes only. Results are not guaranteed. This material does not replace medical, legal, or financial advice.";

export function isAngelsEnPlanId(planId: string | null | undefined): boolean {
  return typeof planId === "string" && planId.trim() === ANGELS_EN_PLAN_IDS.front;
}

export function isAngelsEnFunnelMetadata(metadata: Record<string, unknown> | null | undefined): boolean {
  if (!metadata) return false;
  const funnel = metadata["funnel"] ?? metadata["Funnel"];
  return typeof funnel === "string" && funnel.trim().toLowerCase() === "angels";
}
