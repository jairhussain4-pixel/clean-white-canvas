import { hmacSha256Base64, timingSafeEqual } from "@/lib/server/crypto";

export async function verifyWhopWebhook(
  rawBody: string,
  headers: Headers,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signatureHeader = headers.get("webhook-signature");
  if (!id || !timestamp || !signatureHeader || !secret) {
    return false;
  }
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(nowSeconds - ts) > 300) {
    return false;
  }
  const expected = await hmacSha256Base64(secret, `${id}.${timestamp}.${rawBody}`);
  const candidates = signatureHeader.split(" ").flatMap((part) => {
    const trimmed = part.trim();
    if (trimmed.startsWith("v1,")) {
      return [trimmed.slice(3)];
    }
    return [];
  });
  return candidates.some((candidate) => timingSafeEqual(candidate, expected));
}
