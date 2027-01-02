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

const TABS = [
  { id: "reading", label: "Reading" },
  { id: "journey", label: "Journey" },
  { id: "blessing", label: "Blessing" },
  { id: "ask", label: "Ask" },
  { id: "audio", label: "Audios" },
  { id: "downloads", label: "Downloads" },
  { id: "upgrades", label: "Upgrades" },
] as const;

type TabId = (typeof TABS)[number]["id"];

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
  const [tab, setTab] = useState<TabId>("reading");

  useEffect(() => {
    void loadSession().then((record) => {
      if (!record) {
        window.location.href = window.location.pathname.startsWith("/angels")
          ? "/angels/app/enter"
          : "/app/enter";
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
      <main className="sanctuary-app">
        <div className="sanctuary-shell">
          <p className="sanctuary-muted">Opening your sanctuary…</p>
        </div>
      </main>
    );
  }

  const needsOnboarding = !buyer.firstName || !buyer.sign;
  const today = new Date().toISOString().slice(0, 10);
  const month = new Date().getUTCMonth() + 1;
  const year = new Date().getUTCFullYear();
  const locked = lockedDeliverables(buyer.tier);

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

  const openTab = (next: TabId) => {
    setTab(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <main className="sanctuary-app">
      <header className="sanctuary-header">
        <div className="sanctuary-shell sanctuary-header-row">
          <div>
            <p className="sanctuary-brand">Guardian Angel</p>
            <p className="sanctuary-tier">{TIER_NAME[buyer.tier]}</p>
          </div>
          <span className="sanctuary-email">{buyer.email}</span>
        </div>
      </header>

      <div className="sanctuary-shell sanctuary-main">
        <section className="sanctuary-welcome">
          <p className="sanctuary-kicker">Welcome back</p>
          <h1>{buyer.firstName ? buyer.firstName : "Your sanctuary"}</h1>
          <div className="sanctuary-chips">
            {buyer.sign ? <span>{buyer.sign}</span> : null}
            {reading ? <span>{reading.angel.name}</span> : null}
            <span>{TIER_NAME[buyer.tier]}</span>
          </div>
          <p className="sanctuary-muted">
            Your reading is personalized from your name, sign, and birth date. For spiritual
            reflection and entertainment.
          </p>
        </section>

        {needsOnboarding ? (
          <section className="sanctuary-card" data-testid="onboarding">
            <p className="sanctuary-kicker">First visit</p>
            <h2>Confirm your details</h2>
            <label className="sanctuary-label">
              First name
              <input
                className="sanctuary-input"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
              />
            </label>
            <label className="sanctuary-label">
              Sign
              <select
                className="sanctuary-input"
                value={sign}
                onChange={(e) => setSign(e.target.value)}
              >
                {SIGNS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="sanctuary-label">
              Birth date
              <input
                className="sanctuary-input"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </label>
            <button type="button" className="sanctuary-cta" onClick={() => void saveProfile()}>
              Save and reveal my reading
            </button>
          </section>
        ) : null}

        {reading ? (
          <>
            <nav className="sanctuary-tabs" aria-label="Sanctuary sections">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={tab === item.id ? "active" : ""}
                  aria-current={tab === item.id ? "page" : undefined}
                  onClick={() => openTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div hidden={tab !== "reading"}>
              <section
                className={`sanctuary-card sanctuary-reveal${revealed ? " open" : ""}`}
                data-testid="reading-screen"
              >
                <p className="sanctuary-kicker">My Reading</p>
                <h2>Your angel card</h2>
                {revealed ? null : (
                  <button type="button" className="sanctuary-cta" onClick={() => setRevealed(true)}>
                    Reveal my angel card
                  </button>
                )}
                <div className="sanctuary-angel">
                  <p className="sanctuary-kicker">
                    {reading.angelSource === "birth-date"
                      ? "From your birth date"
                      : "From your sign"}
                  </p>
                  <h3>{reading.angel.name}</h3>
                  <p className="sanctuary-gold">{reading.angel.attribute}</p>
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
                <p className="sanctuary-numbers">{reading.luckyNumbers.numbers.join(" · ")}</p>
                <p className="sanctuary-muted">{reading.luckyNumbers.note}</p>
              </section>
              {buyer.tier >= 100 ? (
                <section className="sanctuary-card">
                  <p className="sanctuary-kicker">Complete</p>
                  <h2>Monthly reading</h2>
                  <p>{monthlyReading(reading, year, month)}</p>
                </section>
              ) : null}
            </div>

            <div hidden={tab !== "journey"}>
              <section className="sanctuary-card" data-testid="journey-screen">
                <p className="sanctuary-kicker">7-Day Journey</p>
                <h2>Tuning Journey</h2>
                <p className="sanctuary-muted">
                  One day at a time. Prayer, affirmation, and a short journal.
                </p>
                <div className="sanctuary-days">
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
                    <div key={day.day} className="sanctuary-day">
                      <h3>
                        Day {day.day}: {day.title}
                      </h3>
                      <p>{day.prayer}</p>
                      <p className="sanctuary-gold">{day.affirmation}</p>
                      <label className="sanctuary-check">
                        <input
                          type="checkbox"
                          checked={entry.prayer}
                          onChange={(e) =>
                            void saveJourney(day.day, { ...entry, prayer: e.target.checked })
                          }
                        />
                        Prayer done
                      </label>
                      <label className="sanctuary-check">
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
                        className="sanctuary-input"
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
                        className="sanctuary-cta"
                        onClick={() => void saveJourney(day.day, { ...entry, done: true })}
                      >
                        {entry.done ? "Day complete" : "Mark day complete"}
                      </button>
                    </div>
                  );
                })}
              </section>
            </div>

            <div hidden={tab !== "blessing"}>
              <section className="sanctuary-card sanctuary-blessing" data-testid="daily-blessing">
                <p className="sanctuary-kicker">Daily Blessing</p>
                <h2>Today with {reading.angel.name}</h2>
                <p>{dailyBlessing(reading, today).body}</p>
              </section>
            </div>

            <div hidden={tab !== "ask"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Ask Your Angel</p>
                <h2>A reflection for today</h2>
                <textarea
                  className="sanctuary-input"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="What is on your heart?"
                />
                <button
                  type="button"
                  className="sanctuary-cta"
                  onClick={() => setAnswer(askAngel(reading, question, today))}
                >
                  Receive a reflection
                </button>
                {answer ? <p className="sanctuary-answer">{answer}</p> : null}
              </section>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Angel Signs</p>
                <h2>Signs you noticed</h2>
                <input
                  className="sanctuary-input"
                  value={signText}
                  onChange={(e) => setSignText(e.target.value)}
                  placeholder="A number, a dream, a coincidence…"
                />
                <button type="button" className="sanctuary-cta" onClick={() => void saveSign()}>
                  Save this sign
                </button>
                <ul className="sanctuary-list">
                  {buyer.signs.map((item) => (
                    <li key={item.id}>{item.text}</li>
                  ))}
                </ul>
              </section>
            </div>

            <div hidden={tab !== "audio"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Audios</p>
                <h2>Listen when you are still</h2>
                {audioDeliverablesForTier(buyer.tier).length === 0 ? (
                  <p className="sanctuary-muted">No audios are included in this tier yet.</p>
                ) : (
                  audioDeliverablesForTier(buyer.tier).map((item) => (
                    <div key={item.slug} className="sanctuary-audio">
                      <p>{item.title}</p>
                      <audio controls src={item.fileUrl} preload="none" />
                    </div>
                  ))
                )}
              </section>
            </div>

            <div hidden={tab !== "downloads"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Downloads</p>
                <h2>Your keepsakes</h2>
                <ul className="sanctuary-downloads">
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
                          <span>{item.title}</span>
                          <span>{item.personalized ? "Open" : "Download"}</span>
                        </a>
                      </li>
                    ))}
                </ul>
              </section>
            </div>

            <div hidden={tab !== "upgrades"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Upgrades</p>
                <h2>What your tier includes</h2>
                <p className="sanctuary-muted">
                  You are on {TIER_NAME[buyer.tier]}. Locked gifts name the tier that opens them.
                </p>
              </section>
              {buyer.tier >= 100 ? (
                <section className="sanctuary-card">
                  <h2>Complete is open</h2>
                  <p>Monthly readings and every keepsake in this sanctuary are unlocked.</p>
                </section>
              ) : (
                <LockedCard title="Monthly readings" tier={100} onUpgrade={upgrade} />
              )}
              {locked.map((item) => (
                <LockedCard
                  key={item.slug}
                  title={item.title}
                  tier={item.tier}
                  onUpgrade={upgrade}
                />
              ))}
            </div>
          </>
        ) : null}

        <p className="sanctuary-foot">Need help? {SUPPORT_EMAIL}</p>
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
    <section className="sanctuary-card locked" data-testid="locked-item">
      <p className="sanctuary-lock">Locked · {TIER_NAME[tier]}</p>
      <h2>{title}</h2>
      <p>
        Included in {TIER_NAME[tier]} ({TIER_PRICE[tier]}).
      </p>
      <button
        type="button"
        className="sanctuary-cta"
        disabled={!configured}
        onClick={() => onUpgrade(tier)}
      >
        {configured ? `Upgrade to ${TIER_NAME[tier]}` : "Coming soon"}
      </button>
    </section>
  );
}
