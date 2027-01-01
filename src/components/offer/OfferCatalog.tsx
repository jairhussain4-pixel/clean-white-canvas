import { captureTracking } from "@/lib/tracking";
import {
  TIER_NAME,
  TIER_PRICE,
  TIER_ORDER,
  buildCheckoutUrl,
  isPlanConfigured,
  type CheckoutMetadata,
  type TierId,
} from "@/config/offer";

const TIER_LINES: Record<TierId, string[]> = {
  27: [
    "Your Guardian Angel Frequency Map — Vibrational Guide of Your Name, personalized from your first name, angel, and birth details.",
    "Gift 1: The Prosperity Blessing (PDF + audio)",
    "Gift 2: Daily Renewal Prayer & Guided Breathing (PDF + audio)",
    "Gift 3: The Morning Blessing & Intention Ritual (PDF + audio)",
    "Gift 4: The Lucky Numbers Booklet (personalized)",
    "Interactive Member App — Starter Access",
  ],
  47: [
    "Everything in Starter",
    "Extended Vibrational Guide Upgrade: deep name × birth-date synthesis and a 2027 overview.",
    "The 21-Day Angel Prayer & Alignment Journey (PDF + audio)",
    "The Angel Numbers & Repeating Signs Decoder (000–999)",
    "Guided Guardian Angel Meditation (audio + script)",
  ],
  77: [
    "Everything in Plus",
    "Full 2027 Month-by-Month Personal Edition of the guide.",
    "Your Personalized 2027 Month-by-Month Angel Calendar",
    "The Sacred Protection Prayers Collection (PDF + audio)",
    "The 40-Day Angel Synchronicity & Gratitude Journal",
  ],
  100: [
    "Everything in Sanctuary",
    "Complete Premium Keepsake Edition of the guide.",
    "A Personal Letter from Your Guardian Angel",
    "The Night Watch & Deep Sleep Prayer Audio Series (3 tracks + booklet)",
    "Lifetime access to personalized monthly angel readings in the app",
  ],
};

export function OfferCatalog({
  metadata,
  onCheckout,
}: {
  metadata: CheckoutMetadata;
  onCheckout: (tier: TierId, url: string | null) => void;
}) {
  return (
    <div className="offer-catalog" data-testid="offer-catalog">
      <p className="offer-kicker">One-time payment · choose your sanctuary</p>
      <h3 className="offer-title">Guardian Angel Frequency Map</h3>
      <p className="offer-note">
        For spiritual reflection and entertainment. No health or money results are promised.
        Unconditional 30-day guarantee.
      </p>
      {TIER_ORDER.map((tier) => {
        const configured = isPlanConfigured(tier);
        return (
          <article
            key={tier}
            className={`offer-card${tier === 77 ? " featured" : ""}`}
            data-testid={`offer-card-${tier}`}
          >
            {tier === 77 ? <div className="offer-badge">MOST CHOSEN</div> : null}
            <header>
              <h4>
                {TIER_NAME[tier]} · {TIER_PRICE[tier]}
              </h4>
              <p>One-time payment</p>
            </header>
            <ul>
              {TIER_LINES[tier].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <button
              type="button"
              className="angel-cta"
              disabled={!configured}
              onClick={() => onCheckout(tier, buildCheckoutUrl(tier, { ...metadata, ...captureTracking() }))}
            >
              {configured ? `Get ${TIER_NAME[tier]}` : "Coming soon"}
            </button>
          </article>
        );
      })}
    </div>
  );
}
