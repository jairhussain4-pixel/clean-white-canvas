import { APP_SESSION_COOKIE } from "@/config/offer";
import { hmacSha256Base64, sessionSecret, timingSafeEqual } from "@/lib/server/crypto";

export async function signSession(email: string): Promise<string> {
  const payload = email.trim().toLowerCase();
  const signature = await hmacSha256Base64(sessionSecret(), payload);
  return `${payload}.${signature}`;
}

export async function readSession(cookieHeader: string | null): Promise<string | null> {
  if (!cookieHeader) {
    return null;
  }
  const parts = cookieHeader.split(";").map((part) => part.trim());
  const match = parts.find((part) => part.startsWith(`${APP_SESSION_COOKIE}=`));
  if (!match) {
    return null;
  }
  const value = decodeURIComponent(match.slice(APP_SESSION_COOKIE.length + 1));
  const split = value.lastIndexOf(".");
  if (split <= 0) {
    return null;
  }
  const email = value.slice(0, split);
  const signature = value.slice(split + 1);
  const expected = await hmacSha256Base64(sessionSecret(), email);
  if (!timingSafeEqual(signature, expected)) {
    return null;
  }
  return email;
}

export function sessionCookie(value: string): string {
  return `${APP_SESSION_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`;
}
