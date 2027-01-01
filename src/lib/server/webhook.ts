import { timingSafeEqual } from "@/lib/server/crypto";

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
  // Whop ws_ secrets are raw UTF-8, including the prefix. Only whsec_ uses base64.
  let keyBytes: Uint8Array<ArrayBuffer>;
  try { keyBytes = secret.startsWith("whsec_")
    ? Uint8Array.from(atob(secret.slice(6)), (char) => char.charCodeAt(0))
    : new TextEncoder().encode(secret); }
  catch { return false; }
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signed = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${timestamp}.${rawBody}`));
  const expected = btoa(String.fromCharCode(...new Uint8Array(signed)));
  const candidates = signatureHeader.split(" ").flatMap((part) => {
    const trimmed = part.trim();
    if (trimmed.startsWith("v1,")) {
      return [trimmed.slice(3)];
    }
    return [];
  });
  return candidates.some((candidate) => timingSafeEqual(candidate, expected));
}
