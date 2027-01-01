import { QUIZ_STORAGE_KEY, TRACKING_STORAGE_KEY, type CheckoutMetadata } from "@/config/offer";

export interface StoredQuiz {
  firstName?: string | undefined;
  sign?: string | undefined;
  birthDate?: string | undefined;
  email?: string | undefined;
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") {
    return undefined;
  }
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : undefined;
}

export function captureTracking(): CheckoutMetadata {
  if (typeof window === "undefined") {
    return {};
  }
  const params = new URLSearchParams(window.location.search);
  const stored = readStoredTracking();
  const next: CheckoutMetadata = { ...stored, tracking_session_id: stored.tracking_session_id ?? crypto.randomUUID() };
  const assign = (key: keyof CheckoutMetadata, value: string | null | undefined) => {
    if (value) {
      next[key] = value;
    }
  };
  assign("src", params.get("src") ?? stored.src);
  assign("sck", params.get("sck") ?? stored.sck);
  assign("utm_source", params.get("utm_source") ?? stored.utm_source);
  assign("utm_medium", params.get("utm_medium") ?? stored.utm_medium);
  assign("utm_campaign", params.get("utm_campaign") ?? stored.utm_campaign);
  assign("utm_term", params.get("utm_term") ?? stored.utm_term);
  assign("utm_content", params.get("utm_content") ?? stored.utm_content);
  const fbp = readCookie("_fbp") ?? stored.fbp ?? `fb.1.${Date.now()}.${crypto.getRandomValues(new Uint32Array(1))[0]}`;
  assign("fbp", fbp);
  document.cookie = `_fbp=${encodeURIComponent(fbp)}; Path=/; Max-Age=7776000; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
  // Meta expects _fbc in the form fb.1.<timestamp>.<fbclid> when the visitor arrives
  // with a fbclid but the cookie has not been written yet.
  const fbclid = params.get("fbclid");
  const existingFbc = readCookie("_fbc") ?? stored.fbc;
  const fbc = fbclid
    ? (existingFbc?.endsWith(`.${fbclid}`) ? existingFbc : `fb.1.${Date.now()}.${fbclid}`)
    : existingFbc;
  assign("fbc", fbc);
  if (fbc) document.cookie = `_fbc=${encodeURIComponent(fbc)}; Path=/; Max-Age=7776000; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
  try { window.localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(next)); } catch { /* Tracking must not block the funnel. */ }
  return next;
}

export function readStoredTracking(): CheckoutMetadata {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    return JSON.parse(
      window.localStorage.getItem(TRACKING_STORAGE_KEY) ?? "{}",
    ) as CheckoutMetadata;
  } catch {
    return {};
  }
}

export function saveQuizProfile(profile: StoredQuiz): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(profile));
}

export function readQuizProfile(): StoredQuiz {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    return JSON.parse(window.localStorage.getItem(QUIZ_STORAGE_KEY) ?? "{}") as StoredQuiz;
  } catch {
    return {};
  }
}
