import { ANGELES_CHECKOUT_IDS, ANGELES_PLAN_IDS } from "@/config/offer";

export const ANGELES_CHECKOUT_KINDS = ["vsl2", "brd"] as const;
export type AngelesCheckoutKind = (typeof ANGELES_CHECKOUT_KINDS)[number];

export const ANGELES_ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "fbclid",
  "fbc",
  "fbp",
  "src",
  "sck",
  "tracking_session_id",
  "event_source_url",
  "first_name",
  "sign",
  "birth_date",
  "email",
] as const;

export type AngelesAttributionKey = (typeof ANGELES_ATTRIBUTION_KEYS)[number];

const PLAN_BY_KIND: Record<AngelesCheckoutKind, string> = {
  vsl2: ANGELES_PLAN_IDS.front,
  brd: ANGELES_PLAN_IDS.back_redirect,
};

const STAGE_BY_KIND: Record<AngelesCheckoutKind, string> = {
  vsl2: "front",
  brd: "back_redirect",
};

const REDIRECT_BY_KIND: Record<AngelesCheckoutKind, string> = {
  vsl2: "https://michaelmysterio.space/angeles/app/enter",
  brd: "https://michaelmysterio.space/angeles/app/enter",
};

export function isAngelesCheckoutKind(value: unknown): value is AngelesCheckoutKind {
  return value === "vsl2" || value === "brd";
}

export function angelesPlanId(kind: AngelesCheckoutKind): string {
  return PLAN_BY_KIND[kind];
}

export function angelesRedirectUrl(kind: AngelesCheckoutKind): string {
  return REDIRECT_BY_KIND[kind];
}

export function angelesFallbackCheckoutId(kind: AngelesCheckoutKind): string {
  return kind === "brd" ? ANGELES_CHECKOUT_IDS.back_redirect : ANGELES_CHECKOUT_IDS.front;
}

function clip(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, 512);
}

export function buildAngelesCheckoutMetadata(
  kind: AngelesCheckoutKind,
  input: Record<string, unknown>,
  client: { ip?: string; userAgent?: string },
): Record<string, string> {
  const metadata: Record<string, string> = {
    lang: "es",
    stage: STAGE_BY_KIND[kind],
    funnel: "angeles",
  };
  for (const key of ANGELES_ATTRIBUTION_KEYS) {
    const value = clip(input[key]);
    if (value) metadata[key] = value;
  }
  const fbclid = metadata["fbclid"];
  if (fbclid && !metadata["fbc"]) {
    metadata["fbc"] = `fb.1.${Date.now()}.${fbclid}`.slice(0, 512);
  }
  const ip = clip(client.ip);
  const userAgent = clip(client.userAgent);
  if (ip) metadata["client_ip_address"] = ip;
  if (userAgent) metadata["client_user_agent"] = userAgent;
  return metadata;
}
