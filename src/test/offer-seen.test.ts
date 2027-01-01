import { beforeEach, describe, expect, it } from "vitest";
import { hasSeenOffer, markOfferSeen, offerDelayMs } from "@/lib/offer-seen";

describe("offer already seen", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("waits for the pitch on a first visit", () => {
    expect(hasSeenOffer()).toBe(false);
    expect(offerDelayMs(hasSeenOffer(), 1500)).toBe(1_500_000);
  });

  it("shows the buy button immediately once the visitor reached the offer", () => {
    markOfferSeen();
    expect(hasSeenOffer()).toBe(true);
    expect(offerDelayMs(hasSeenOffer(), 1500)).toBe(0);
  });
});
