import {
  angelesPlanId,
  angelesRedirectUrl,
  buildAngelesCheckoutMetadata,
  type AngelesCheckoutKind,
} from "@/lib/angeles-checkout";

function clientIp(request: Request): string | undefined {
  const forwarded =
    request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "";
  const first = forwarded.split(",")[0]?.trim();
  return first || undefined;
}

export async function createAngelesCheckout(
  kind: AngelesCheckoutKind,
  input: Record<string, unknown>,
  request: Request,
): Promise<string | null> {
  const apiKey = process.env["WHOP_API_KEY"]?.trim();
  if (!apiKey) return null;
  const ip = clientIp(request);
  const userAgent = request.headers.get("user-agent");
  const metadata = buildAngelesCheckoutMetadata(kind, input, {
    ...(ip ? { ip } : {}),
    ...(userAgent ? { userAgent } : {}),
  });
  const response = await fetch("https://api.whop.com/api/v1/checkout_configurations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
      "Api-Version-Date": "2026-12-30",
    },
    body: JSON.stringify({
      variant_id: angelesPlanId(kind),
      redirect_url: angelesRedirectUrl(kind),
      metadata,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    console.error(`Angeles checkout create failed: HTTP ${response.status}`);
    return null;
  }
  const body = (await response.json()) as { purchase_url?: unknown };
  return typeof body.purchase_url === "string" &&
    body.purchase_url.startsWith("https://whop.com/checkout/")
    ? body.purchase_url
    : null;
}
