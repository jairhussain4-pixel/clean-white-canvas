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

const ANCHOR_PRICE: Record<TierId, string> = {
  27: "$57",
  47: "$97",
  77: "$147",
  100: "$197",
};

const TIER_LINES: Record<TierId, { emoji: string; text: string }[]> = {
  27: [
    { emoji: "✨", text: "Personalized Frequency Map of your name" },
    { emoji: "🎁", text: "4 gifts: blessing, renewal, morning ritual, lucky numbers" },
    { emoji: "🎧", text: "Prayer guides with companion audio" },
    { emoji: "📱", text: "Member app with Starter access" },
  ],
  47: [
    { emoji: "✨", text: "Everything in Starter, plus" },
    { emoji: "📜", text: "Extended guide with your 2027 overview" },
    { emoji: "🙏", text: "21-Day Angel Prayer & Alignment Journey" },
    { emoji: "🔢", text: "Angel Numbers & Repeating Signs Decoder" },
    { emoji: "🎧", text: "Guided Guardian Angel meditation" },
  ],
  77: [
    { emoji: "✨", text: "Everything in Plus, plus" },
    { emoji: "📖", text: "Full 2027 month-by-month personal edition" },
    { emoji: "📅", text: "Personalized 2027 Angel Calendar" },
    { emoji: "🙏", text: "Sacred Protection Prayers Collection" },
    { emoji: "📜", text: "40-Day Synchronicity & Gratitude Journal" },
  ],
  100: [
    { emoji: "✨", text: "Everything in Sanctuary, plus" },
    { emoji: "📜", text: "Complete Premium Keepsake Edition" },
    { emoji: "💌", text: "A personal letter from your Guardian Angel" },
    { emoji: "🎧", text: "Night Watch sleep prayer series" },
    { emoji: "🔒", text: "Lifetime monthly readings in the app" },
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
            <header className="offer-card-head">
              <h4>{TIER_NAME[tier]}</h4>
              <p className="offer-price">
                <s>{ANCHOR_PRICE[tier]}</s>
                <strong>{TIER_PRICE[tier]}</strong>
                <span>one-time</span>
              </p>
            </header>
            <ul className="offer-includes">
              {TIER_LINES[tier].map((line) => (
                <li key={line.text}>
                  <span aria-hidden="true">{line.emoji}</span>
                  <span>{line.text}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="angel-cta offer-cta"
              disabled={!configured}
              onClick={() =>
                onCheckout(tier, buildCheckoutUrl(tier, { ...metadata, ...captureTracking() }))
              }
            >
              {configured ? `Get ${TIER_NAME[tier]} — ${TIER_PRICE[tier]}` : "Coming soon"}
            </button>
            <p className="offer-guarantee">30-day money-back guarantee</p>
          </article>
        );
      })}
    </div>
  );
}
