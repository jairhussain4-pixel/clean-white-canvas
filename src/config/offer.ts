export const PLAN_IDS = {
  t27: "plan_WFPkhGhEpMl34",
  t47: "plan_xbzsGCmZ3Kkq5",
  t77: "plan_qV05sVwUBFlmM",
  t100: "plan_HG0ulPrGJZezC",
} as const;

export const PRODUCT_IDS = {
  t27: "prod_KYsA6bwJ9rJ29",
  t47: "prod_a6uO1c2DwafOP",
  t77: "prod_uBJqpqs7yReGr",
  t100: "prod_51f0Os4yeX1ru",
} as const;

export const CHECKOUT_IDS = {
  t27: "ch_LPUJP9CNSyF3on5",
  t47: "ch_91ba8TcXvaSIGVw",
  t77: "ch_fTcsxcJHUwxXvTT",
  t100: "ch_hGyPfc5rcO3osyF",
} as const;

export type PlanKey = keyof typeof PLAN_IDS;
export type TierId = 27 | 47 | 77 | 100;

export const TIER_ORDER: readonly TierId[] = [27, 47, 77, 100];

export const TIER_PLAN_KEY: Record<TierId, PlanKey> = {
  27: "t27",
  47: "t47",
  77: "t77",
  100: "t100",
};

export const TIER_PRICE: Record<TierId, string> = {
  27: "$27.90",
  47: "$47",
  77: "$77",
  100: "$100",
};

export const TIER_AMOUNT: Record<TierId, number> = {
  27: 27.9,
  47: 47,
  77: 77,
  100: 100,
};

export const TIER_NAME: Record<TierId, string> = {
  27: "Starter",
  47: "Plus",
  77: "Sanctuary",
  100: "Complete",
};

export const SUPPORT_EMAIL = "support@timetoprosperity.com";
export const EMAIL_SENDER_NAME = "Guardian Angel Reading";
export const EMAIL_SENDER_ADDRESS = "support@timetoprosperity.com";
export const DISCLAIMER =
  "For spiritual, inspirational, and entertainment purposes only. Results are not guaranteed and this material does not replace medical, legal, or financial advice.";

/** Leave empty until the owner adds the real IDs. Tracking stays off while empty. */
export const META_PIXEL_ID = "2072815836722059";
export const UTMIFY_PIXEL_ID = "";

export const APP_SESSION_COOKIE = "ga_session";
export const QUIZ_STORAGE_KEY = "ga_quiz_profile";
export const TRACKING_STORAGE_KEY = "ga_tracking";

export function planIdForTier(tier: TierId): string {
  return PLAN_IDS[TIER_PLAN_KEY[tier]].trim();
}

export function checkoutIdForTier(tier: TierId): string {
  return CHECKOUT_IDS[TIER_PLAN_KEY[tier]].trim();
}

export function isPlanConfigured(tier: TierId): boolean {
  return planIdForTier(tier).length > 0;
}

/** One-time Angeles plans. Both grant the same /angeles/app access. */
export const ANGELES_PLAN_IDS = {
  front: "plan_N6RYcR6Aw7XQr",
  back_redirect: "plan_hh0bFwdwEemZ6",
} as const;

export const ANGELES_PRODUCT_IDS = {
  front: "prod_Vn7Qa91ZRWHH1",
  back_redirect: "prod_QbZt4DtCPieEl",
} as const;

export const ANGELES_CHECKOUT_IDS = {
  front: "ch_oFiymEWTConf67z",
  back_redirect: "ch_HKtKMHKYvXvture",
} as const;

/** One-time USD prices: front offer 27, back-redirect offer 19. */
export const ANGELES_PRICES = {
  front: 27,
  back_redirect: 19,
} as const;

export function tierFromAngelesPlanId(planId: string | null | undefined): TierId | null {
  if (!planId) {
    return null;
  }
  const needle = planId.trim();
  if (!needle) {
    return null;
  }
  for (const id of Object.values(ANGELES_PLAN_IDS)) {
    if (id.trim() && id.trim() === needle) {
      return 27;
    }
  }
  return null;
}

export function tierFromPlanId(planId: string | null | undefined): TierId | null {
  if (!planId) {
    return null;
  }
  const needle = planId.trim();
  if (!needle) {
    return null;
  }
  for (const tier of TIER_ORDER) {
    if (PLAN_IDS[TIER_PLAN_KEY[tier]].trim() === needle) {
      return tier;
    }
  }
  return null;
}

export function configuredPlanIds(): string[] {
  return TIER_ORDER.map((tier) => planIdForTier(tier)).filter((id) => id.length > 0);
}

export function highestTier(tiers: readonly TierId[]): TierId | null {
  if (tiers.length === 0) {
    return null;
  }
  return tiers.reduce((best, tier) => (tier > best ? tier : best));
}

export function tierAtLeast(owned: TierId, required: TierId): boolean {
  return owned >= required;
}

export interface CheckoutMetadata {
  firstName?: string | undefined;
  sign?: string | undefined;
  birthDate?: string | undefined;
  email?: string | undefined;
  utm_source?: string | undefined;
  utm_medium?: string | undefined;
  utm_campaign?: string | undefined;
  utm_term?: string | undefined;
  utm_content?: string | undefined;
  fbp?: string | undefined;
  fbc?: string | undefined;
  src?: string | undefined;
  sck?: string | undefined;
  tracking_session_id?: string | undefined;
}

export function buildCheckoutUrl(tier: TierId, metadata: CheckoutMetadata): string | null {
  const checkoutId = checkoutIdForTier(tier);
  if (!checkoutId) {
    return null;
  }
  const url = new URL(`https://whop.com/checkout/${checkoutId}/`);
  if (metadata.email) {
    url.searchParams.set("email", metadata.email);
  }
  const entries: Array<[string, string | undefined]> = [
    ["first_name", metadata.firstName],
    ["sign", metadata.sign],
    ["birth_date", metadata.birthDate],
    ["email", metadata.email],
    ["utm_source", metadata.utm_source],
    ["utm_medium", metadata.utm_medium],
    ["utm_campaign", metadata.utm_campaign],
    ["utm_term", metadata.utm_term],
    ["utm_content", metadata.utm_content],
    ["fbp", metadata.fbp],
    ["fbc", metadata.fbc],
    ["src", metadata.src],
    ["sck", metadata.sck],
    ["tracking_session_id", metadata.tracking_session_id],
  ];
  for (const [key, value] of entries) {
    if (value) {
      url.searchParams.set(`metadata[${key}]`, value);
    }
  }
  for (const key of [
    "src",
    "sck",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
  ] as const) {
    const value = metadata[key];
    if (value) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}
