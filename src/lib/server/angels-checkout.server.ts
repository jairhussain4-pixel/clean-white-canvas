import { ANGELS_EN_PLAN_IDS, ANGELS_EN_REDIRECT_URL } from "@/config/angels-en-offer";
import { ANGELES_ATTRIBUTION_KEYS } from "@/lib/angeles-checkout";

function clip(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 512) : undefined;
}

function clientIp(request: Request): string | undefined {
  const forwarded =
    request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "";
  const first = forwarded.split(",")[0]?.trim();
  return first || undefined;
}

export async function createAngelsEnCheckout(
  input: Record<string, unknown>,
  request: Request,
): Promise<string | null> {
  const apiKey = process.env["WHOP_API_KEY"]?.trim();
  if (!apiKey) return null;
  const metadata: Record<string, string> = {
    lang: "en",
    stage: "front",
    funnel: "angels",
  };
  for (const key of ANGELES_ATTRIBUTION_KEYS) {
    const val = clip(input[key]);
    if (val) metadata[key] = val;
  }
  const fbclid = metadata["fbclid"];
  if (fbclid && !metadata["fbc"]) {
    metadata["fbc"] = `fb.1.${Date.now()}.${fbclid}`.slice(0, 512);
  }
  const ip = clip(clientIp(request));
  const ua = clip(request.headers.get("user-agent"));
  if (ip) metadata["client_ip_address"] = ip;
  if (ua) metadata["client_user_agent"] = ua;

  const response = await fetch("https://api.whop.com/api/v1/checkout_configurations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
      "Api-Version-Date": "2026-12-30",
    },
    body: JSON.stringify({
      variant_id: ANGELS_EN_PLAN_IDS.front,
      redirect_url: ANGELS_EN_REDIRECT_URL,
      metadata,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    console.error(`Angels EN checkout create failed: HTTP ${response.status}`);
    return null;
  }
  const body = (await response.json()) as { purchase_url?: unknown };
  return typeof body.purchase_url === "string" &&
    body.purchase_url.startsWith("https://whop.com/checkout/")
    ? body.purchase_url
    : null;
}
