import { APP_SESSION_COOKIE, type TierId } from "@/config/offer";
import type { BuyerRecord } from "@/lib/buyer-types";
import { hmacSha256Base64, sessionSecret, timingSafeEqual } from "@/lib/server/crypto";

export interface SessionPayload {
  v: 1;
  email: string;
  tier: TierId;
  paidTier: TierId | null;
  firstName: string;
  sign: string;
  birthDate: string;
}

const TIERS = new Set<number>([27, 47, 77, 100]);

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): string | null {
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function isTier(value: unknown): value is TierId {
  return typeof value === "number" && TIERS.has(value);
}

function parsePayload(raw: string): SessionPayload | null {
  try {
    const data = JSON.parse(raw) as Partial<SessionPayload>;
    if (data.v !== 1 || typeof data.email !== "string" || !data.email.includes("@")) {
      return null;
    }
    if (!isTier(data.tier)) {
      return null;
    }
    const paidTier = data.paidTier == null ? null : isTier(data.paidTier) ? data.paidTier : null;
    return {
      v: 1,
      email: data.email.trim().toLowerCase(),
      tier: data.tier,
      paidTier,
      firstName: typeof data.firstName === "string" ? data.firstName : "",
      sign: typeof data.sign === "string" ? data.sign : "",
      birthDate: typeof data.birthDate === "string" ? data.birthDate : "",
    };
  } catch {
    return null;
  }
}

export async function signPayload(payload: SessionPayload): Promise<string> {
  const body = toBase64Url(JSON.stringify(payload));
  const signature = await hmacSha256Base64(sessionSecret(), body);
  const signatureUrl = signature.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return `${body}.${signatureUrl}`;
}

export async function readSignedPayload(token: string): Promise<SessionPayload | null> {
  const split = token.lastIndexOf(".");
  if (split <= 0) {
    return null;
  }
  const body = token.slice(0, split);
  const signature = token.slice(split + 1);
  const expected = (await hmacSha256Base64(sessionSecret(), body))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  if (!timingSafeEqual(signature, expected)) {
    return null;
  }
  const raw = fromBase64Url(body);
  return raw ? parsePayload(raw) : null;
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return signPayload(payload);
}

export async function signPrintToken(payload: SessionPayload): Promise<string> {
  return signPayload(payload);
}

export async function readSession(cookieHeader: string | null): Promise<SessionPayload | null> {
  if (!cookieHeader) {
    return null;
  }
  const parts = cookieHeader.split(";").map((part) => part.trim());
  const match = parts.find((part) => part.startsWith(`${APP_SESSION_COOKIE}=`));
  if (!match) {
    return null;
  }
  const value = decodeURIComponent(match.slice(APP_SESSION_COOKIE.length + 1));
  return readSignedPayload(value);
}

export function sessionCookie(value: string): string {
  return `${APP_SESSION_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`;
}

export async function buyerFromSession(payload: SessionPayload): Promise<BuyerRecord> {
  return {
    email: payload.email,
    firstName: payload.firstName,
    sign: payload.sign,
    birthDate: payload.birthDate,
    tier: payload.tier,
    paidTier: payload.paidTier,
    printToken: await signPrintToken(payload),
    journey: {},
    signs: [],
    updatedAt: new Date().toISOString(),
  };
}

export function payloadFromBuyer(buyer: {
  email: string;
  tier: TierId;
  paidTier: TierId | null;
  firstName: string;
  sign: string;
  birthDate: string;
}): SessionPayload {
  return {
    v: 1,
    email: buyer.email.trim().toLowerCase(),
    tier: buyer.tier,
    paidTier: buyer.paidTier,
    firstName: buyer.firstName,
    sign: buyer.sign,
    birthDate: buyer.birthDate,
  };
}
