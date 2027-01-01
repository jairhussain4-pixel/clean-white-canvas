import type { AngelSign, JourneyEntry } from "@/lib/buyer-types";

function journeyKey(email: string): string {
  return `ga_journey_${email.trim().toLowerCase()}`;
}

function signsKey(email: string): string {
  return `ga_signs_${email.trim().toLowerCase()}`;
}

export function readLocalJourney(email: string): Record<string, JourneyEntry> {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    return JSON.parse(window.localStorage.getItem(journeyKey(email)) ?? "{}") as Record<
      string,
      JourneyEntry
    >;
  } catch {
    return {};
  }
}

export function writeLocalJourney(email: string, journey: Record<string, JourneyEntry>): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(journeyKey(email), JSON.stringify(journey));
}

export function readLocalSigns(email: string): AngelSign[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    return JSON.parse(window.localStorage.getItem(signsKey(email)) ?? "[]") as AngelSign[];
  } catch {
    return [];
  }
}

export function writeLocalSigns(email: string, signs: AngelSign[]): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(signsKey(email), JSON.stringify(signs.slice(0, 100)));
}
