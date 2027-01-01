/**
 * Remembers, in this browser, that the visitor already watched the second video
 * up to the offer, so the buy button is shown straight away on a later visit.
 */
export const OFFER_SEEN_KEY = "ga_offer_seen";

export function hasSeenOffer(): boolean {
  try {
    return window.localStorage.getItem(OFFER_SEEN_KEY) === "1";
  } catch {
    // Storage can be blocked (private mode): behave as a first visit.
    return false;
  }
}

export function markOfferSeen(): void {
  try {
    window.localStorage.setItem(OFFER_SEEN_KEY, "1");
  } catch {
    // Nothing to do: the offer still shows for this visit.
  }
}

/** Delay before the buy button appears: none for a visitor who already reached the offer. */
export function offerDelayMs(alreadySeen: boolean, ctaSeconds: number): number {
  return alreadySeen ? 0 : Math.max(0, ctaSeconds) * 1000;
}
