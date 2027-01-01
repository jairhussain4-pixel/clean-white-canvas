import { useEffect, useMemo, useState } from "react";

import {
  audioDeliverablesForTier,
  deliverablesForTier,
  lockedDeliverables,
} from "@/config/deliverables";
import {
  SUPPORT_EMAIL,
  TIER_NAME,
  TIER_PRICE,
  buildCheckoutUrl,
  isPlanConfigured,
  type TierId,
} from "@/config/offer";
import type { AngelSign, BuyerRecord, JourneyEntry } from "@/lib/buyer-types";
import { TUNING_JOURNEY, askAngel, buildReading, dailyBlessing, monthlyReading } from "@/lib/angel";
import {
  readLocalJourney,
  readLocalSigns,
  writeLocalJourney,
  writeLocalSigns,
} from "@/lib/local-progress";

const SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

async function loadSession(): Promise<BuyerRecord | null> {
  const response = await fetch("/api/app/session", { credentials: "include" });
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as { buyer?: BuyerRecord };
  return data.buyer ?? null;
}

export function MemberApp() {
  const [buyer, setBuyer] = useState<BuyerRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState("");
  const [sign, setSign] = useState("Aries");
  const [birthDate, setBirthDate] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [signText, setSignText] = useState("");
  const [activeDay, setActiveDay] = useState(1);

  useEffect(() => {
    void loadSession().then((record) => {
      if (!record) {
        window.location.href = "/app/enter";
        return;
      }
      setBuyer({
        ...record,
        journey: readLocalJourney(record.email),
        signs: readLocalSigns(record.email),
      });
      setFirstName(record.firstName);
      setSign(record.sign || "Aries");
      setBirthDate(record.birthDate);
      setLoading(false);
    });
  }, []);

  const reading = useMemo(() => {
    if (!buyer?.firstName) {
      return null;
    }
    return buildReading({
      firstName: buyer.firstName,
      sign: buyer.sign,
      ...(buyer.birthDate ? { birthDate: buyer.birthDate } : {}),
    });
  }, [buyer]);

  if (loading || !buyer) {
    return (
      <main className="angel-page">
        <div className="angel-wrap app-wrap">
          <p className="angel-contador">Opening your sanctuary…</p>
        </div>
      </main>
    );
  }

  const needsOnboarding = !buyer.firstName || !buyer.sign;
  const today = new Date().toISOString().slice(0, 10);
  const month = new Date().getUTCMonth() + 1;
  const year = new Date().getUTCFullYear();

  const saveProfile = async () => {
    const response = await fetch("/api/app/profile", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ firstName, sign, birthDate }),
    });
    const data = (await response.json()) as { buyer?: BuyerRecord };
    if (data.buyer) {
      setBuyer({
        ...data.buyer,
        journey: readLocalJourney(data.buyer.email),
        signs: readLocalSigns(data.buyer.email),
      });
    }
  };

  const saveJourney = async (day: number, entry: JourneyEntry) => {
    const journey = { ...buyer.journey, [String(day)]: entry };
    writeLocalJourney(buyer.email, journey);
    setBuyer({ ...buyer, journey });
  };

  const saveSign = async () => {
    const text = signText.trim();
    if (!text) {
      return;
    }
    const next: AngelSign = {
      id: `${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
    };
    const signs = [next, ...buyer.signs].slice(0, 100);
    writeLocalSigns(buyer.email, signs);
    setBuyer({ ...buyer, signs });
    setSignText("");
  };

  const upgrade = (tier: TierId) => {
    const url = buildCheckoutUrl(tier, { email: buyer.email, firstName: buyer.firstName });
    if (url) {
      window.location.href = url;
    }
  };

  return (
    <main className="angel-page">
      <div className="angel-wrap app-wrap">
        <p className="offer-kicker">Member sanctuary · {TIER_NAME[buyer.tier]}</p>
        <h1 className="angel-h1">Your Guardian Angel reading</h1>
        <p className="angel-sub">
          Personalized from your name, sign, and birth date. For spiritual reflection and
          entertainment.
        </p>

        {needsOnboarding ? (
          <section className="app-card" data-testid="onboarding">
            <h2>Confirm your details</h2>
            <input
              className="angel-inp"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="First name"
            />
            <select className="angel-inp" value={sign} onChange={(e) => setSign(e.target.value)}>
              {SIGNS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <input
              className="angel-inp"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
            <button type="button" className="angel-cta" onClick={() => void saveProfile()}>
              Save and reveal my reading
            </button>
          </section>
        ) : null}

        {reading ? (
          <>
            <section
              className={`app-card angel-reveal${revealed ? " open" : ""}`}
              data-testid="reading-screen"
            >
              <button type="button" className="angel-cta" onClick={() => setRevealed(true)}>
                Reveal my angel card
              </button>
              <div className="angel-card-face">
                <p className="offer-kicker">
                  {reading.angelSource === "birth-date" ? "From your birth date" : "From your sign"}
                </p>
                <h2>{reading.angel.name}</h2>
                <p>{reading.angel.attribute}</p>
                <p>{reading.angel.description}</p>
              </div>
              <h3>Name vibration {reading.expression}</h3>
              <p>
                {reading.expressionMeaning.title}. {reading.expressionMeaning.meaning}
              </p>
              {reading.lifePath ? (
                <p>
                  Life path {reading.lifePath}: {reading.lifePathMeaning?.meaning}
                </p>
              ) : null}
              <h3>Blocks and release</h3>
              <ul>
                {reading.blocks.map((block) => (
                  <li key={block}>{block}</li>
                ))}
              </ul>
              <ol>
                {reading.releaseSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <h3>2027 prayer and reflection days</h3>
              <ul>
                {reading.activationDates.map((date) => (
                  <li key={date.iso}>
                    {date.iso} — {date.note}
                  </li>
                ))}
              </ul>
              <h3>Personal numbers</h3>
              <p>{reading.luckyNumbers.numbers.join(" · ")}</p>
              <p className="offer-note">{reading.luckyNumbers.note}</p>
            </section>

            <section className="app-card" data-testid="daily-blessing">
              <h2>Daily Blessing</h2>
              <p>{dailyBlessing(reading, today).body}</p>
            </section>

            <section className="app-card" data-testid="journey-screen">
              <h2>7-day Tuning Journey</h2>
              <div className="journey-tabs">
                {TUNING_JOURNEY.map((day) => (
                  <button
                    key={day.day}
                    type="button"
                    className={activeDay === day.day ? "active" : ""}
                    onClick={() => setActiveDay(day.day)}
                  >
                    Day {day.day}
                  </button>
                ))}
              </div>
              {TUNING_JOURNEY.filter((day) => day.day === activeDay).map((day) => {
                const entry = buyer.journey[String(day.day)] ?? {
                  prayer: false,
                  affirmation: false,
                  journal: "",
                  done: false,
                };
                return (
                  <div key={day.day}>
                    <h3>{day.title}</h3>
                    <p>{day.prayer}</p>
                    <p>{day.affirmation}</p>
                    <label className="journey-check">
                      <input
                        type="checkbox"
                        checked={entry.prayer}
                        onChange={(e) =>
                          void saveJourney(day.day, { ...entry, prayer: e.target.checked })
                        }
                      />
                      Prayer done
                    </label>
                    <label className="journey-check">
                      <input
                        type="checkbox"
                        checked={entry.affirmation}
                        onChange={(e) =>
                          void saveJourney(day.day, { ...entry, affirmation: e.target.checked })
                        }
                      />
                      Affirmation done
                    </label>
                    <p>{day.prompt}</p>
                    <textarea
                      className="angel-inp"
                      value={entry.journal}
                      onChange={(e) =>
                        setBuyer({
                          ...buyer,
                          journey: {
                            ...buyer.journey,
                            [String(day.day)]: { ...entry, journal: e.target.value },
                          },
                        })
                      }
                      onBlur={(e) =>
                        void saveJourney(day.day, { ...entry, journal: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="angel-cta"
                      onClick={() => void saveJourney(day.day, { ...entry, done: true })}
                    >
                      Mark day complete
                    </button>
                  </div>
                );
              })}
            </section>

            <section className="app-card">
              <h2>Ask your angel</h2>
              <textarea
                className="angel-inp"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button
                type="button"
                className="angel-cta"
                onClick={() => setAnswer(askAngel(reading, question, today))}
              >
                Receive a reflection
              </button>
              {answer ? <p>{answer}</p> : null}
            </section>

            <section className="app-card">
              <h2>Angel Signs log</h2>
              <input
                className="angel-inp"
                value={signText}
                onChange={(e) => setSignText(e.target.value)}
                placeholder="A number, a dream, a coincidence…"
              />
              <button type="button" className="angel-cta" onClick={() => void saveSign()}>
                Save this sign
              </button>
              <ul>
                {buyer.signs.map((item) => (
                  <li key={item.id}>{item.text}</li>
                ))}
              </ul>
            </section>

            <section className="app-card">
              <h2>Audio</h2>
              {audioDeliverablesForTier(buyer.tier).map((item) => (
                <div key={item.slug} className="audio-row">
                  <p>{item.title}</p>
                  <audio controls src={item.fileUrl} preload="none" />
                </div>
              ))}
            </section>

            <section className="app-card">
              <h2>Downloads</h2>
              <ul>
                {deliverablesForTier(buyer.tier)
                  .filter((item) => item.kind !== "app")
                  .map((item) => (
                    <li key={item.slug}>
                      <a
                        href={
                          item.personalized
                            ? `/app/print/${buyer.printToken}?item=${encodeURIComponent(item.slug)}`
                            : item.fileUrl
                        }
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
              </ul>
            </section>

            {buyer.tier >= 100 ? (
              <section className="app-card">
                <h2>Monthly reading</h2>
                <p>{monthlyReading(reading, year, month)}</p>
              </section>
            ) : (
              <LockedCard title="Monthly readings" tier={100} onUpgrade={upgrade} />
            )}

            {lockedDeliverables(buyer.tier).map((item) => (
              <LockedCard key={item.slug} title={item.title} tier={item.tier} onUpgrade={upgrade} />
            ))}
          </>
        ) : null}

        <p className="angel-contador">Need help? {SUPPORT_EMAIL}</p>
      </div>
    </main>
  );
}

function LockedCard({
  title,
  tier,
  onUpgrade,
}: {
  title: string;
  tier: TierId;
  onUpgrade: (tier: TierId) => void;
}) {
  const configured = isPlanConfigured(tier);
  return (
    <section className="app-card locked" data-testid="locked-item">
      <h2>🔒 {title}</h2>
      <p>
        Included in {TIER_NAME[tier]} ({TIER_PRICE[tier]}).
      </p>
      <button
        type="button"
        className="angel-cta"
        disabled={!configured}
        onClick={() => onUpgrade(tier)}
      >
        {configured ? `Upgrade to ${TIER_NAME[tier]}` : "Coming soon"}
      </button>
    </section>
  );
}
