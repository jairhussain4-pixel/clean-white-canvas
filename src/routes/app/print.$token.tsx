import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { deliverableBySlug } from "@/config/deliverables";
import { DISCLAIMER } from "@/config/offer";
import type { BuyerRecord } from "@/lib/buyer-types";
import { computeProfile, quizFromBuyer } from "@/lib/angel/personalization";

export const Route = createFileRoute("/app/print/$token")({
  component: PrintPage,
});

function PrintPage() {
  const { token } = Route.useParams();
  const [buyer, setBuyer] = useState<BuyerRecord | null>(null);
  const [missing, setMissing] = useState(false);
  const [slug, setSlug] = useState("frequency-map-core");

  useEffect(() => {
    setSlug(new URLSearchParams(window.location.search).get("item") ?? "frequency-map-core");
    void fetch(`/api/app/print?token=${encodeURIComponent(token)}`)
      .then(async (response) => {
        if (!response.ok) {
          setMissing(true);
          return;
        }
        const data = (await response.json()) as { buyer?: BuyerRecord };
        setBuyer(data.buyer ?? null);
      })
      .catch(() => setMissing(true));
  }, [token]);

  if (missing) {
    return (
      <main className="angel-page">
        <div className="angel-wrap">
          <p>This printable page is not available.</p>
        </div>
      </main>
    );
  }
  if (!buyer) {
    return (
      <main className="angel-page">
        <div className="angel-wrap">
          <p>Preparing your printable reading…</p>
        </div>
      </main>
    );
  }

  const item = deliverableBySlug(slug);
  if (item && item.tier > buyer.tier) {
    return (
      <main className="print-page">
        <h1>This keepsake is part of a higher tier</h1>
        <p>Open the member app to upgrade.</p>
      </main>
    );
  }

  const profile = computeProfile(
    quizFromBuyer({
      firstName: buyer.firstName || "Beloved Seeker",
      sign: buyer.sign,
      ...(buyer.birthDate ? { birthDate: buyer.birthDate } : {}),
    }),
  );

  return (
    <main className="print-page">
      <div className="print-toolbar">
        <button type="button" className="angel-cta" onClick={() => window.print()}>
          Download PDF
        </button>
      </div>
      {slug === "gift-4-lucky-numbers" ? (
        <LuckyPrint profile={profile} />
      ) : slug === "calendar-2027-personal" ? (
        <CalendarPrint profile={profile} />
      ) : slug === "personal-angel-letter" ? (
        <LetterPrint profile={profile} />
      ) : (
        <GuidePrint
          profile={profile}
          extended={buyer.tier >= 47 || slug === "guide-upgrade-plus"}
        />
      )}
      <p className="print-disclaimer">{DISCLAIMER}</p>
    </main>
  );
}

function GuidePrint({
  profile,
  extended,
}: {
  profile: ReturnType<typeof computeProfile>;
  extended: boolean;
}) {
  return (
    <>
      <p className="offer-kicker">Guardian Angel Frequency Map</p>
      <h1>Vibrational Guide of Your Name</h1>
      <p>
        Prepared for {profile.firstName} · {profile.birthDateFormatted}
      </p>
      <h2>
        {profile.angel.name} · {profile.angel.choir}
      </h2>
      <p>
        {profile.angel.meaning}. {profile.angel.virtue}. {profile.angel.theme}
      </p>
      <h3>
        Name frequency {profile.expressionNumber}: {profile.expressionMeaning.archetype}
      </h3>
      <p>{profile.expressionMeaning.coreGift}</p>
      <p>
        <b>Block:</b> {profile.expressionMeaning.vibrationalBlock}
      </p>
      <p>
        <b>Release:</b> {profile.expressionMeaning.releasePractice}
      </p>
      <h3>Life path {profile.lifePathNumber}</h3>
      <p>{profile.lifePathMeaning.coreGift}</p>
      <h3>{profile.twentyWordScript.title}</h3>
      <p>{profile.twentyWordScript.fullText}</p>
      <h3>2027 synchrony dates</h3>
      <ul>
        {profile.synchronyDates.map((date) => (
          <li key={date.iso}>
            {date.formatted} — {date.label}. {date.guidance}
          </li>
        ))}
      </ul>
      {extended ? (
        <>
          <h3>Extended synthesis</h3>
          <p>
            Soul Urge {profile.soulUrgeNumber} ({profile.soulUrgeMeaning.frequencyTitle}) meets
            Expression {profile.expressionNumber} and Life Path {profile.lifePathNumber}. Personal
            Year 2027 is {profile.personalYear2027}: {profile.personalYearMeaning.personalYear2027}
          </p>
          <ul>
            {profile.personalMonths2027.map((month) => (
              <li key={month.month}>
                {month.monthName}: Personal Month {month.personalMonthNumber} — {month.theme}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );
}

function LuckyPrint({ profile }: { profile: ReturnType<typeof computeProfile> }) {
  return (
    <>
      <h1>The Lucky Numbers Booklet</h1>
      <p>
        Computed personally for {profile.firstName}. Symbolic reflection only — no gambling claims.
      </p>
      <ul>
        {profile.luckyNumbers.map((item) => (
          <li key={item.label}>
            <b>
              {item.label}: {item.number}
            </b>{" "}
            — {item.meaning}
          </li>
        ))}
      </ul>
      <p>Repeating angel sign: {profile.angelSignNumber}</p>
    </>
  );
}

function CalendarPrint({ profile }: { profile: ReturnType<typeof computeProfile> }) {
  return (
    <>
      <h1>Your 2027 Angel Calendar</h1>
      <p>
        {profile.firstName} · Personal Year {profile.personalYear2027} · {profile.angel.name}
      </p>
      {profile.personalMonths2027.map((month) => (
        <section key={month.month}>
          <h2>{month.monthName} 2027</h2>
          <p>
            Personal Month {month.personalMonthNumber}: {month.archetype}. {month.theme}
          </p>
          {month.isAngelRegencyMonth ? (
            <p>
              Angel {profile.angel.name} regency window: {profile.angel.dateRange}
            </p>
          ) : null}
          {month.synchronyPeaks.map((peak) => (
            <p key={peak.iso}>
              Synchrony peak: {peak.formatted} ({peak.label})
            </p>
          ))}
          <p>{month.practice}</p>
        </section>
      ))}
    </>
  );
}

function LetterPrint({ profile }: { profile: ReturnType<typeof computeProfile> }) {
  return (
    <>
      <h1>A Personal Letter from Your Guardian Angel</h1>
      <p>Dearest {profile.firstName},</p>
      <p>
        You were never walking unseen. Since {profile.birthDateFormatted}, your spirit has carried
        the light of {profile.zodiac.name} and the rhythm of your name, a frequency of{" "}
        {profile.expressionMeaning.frequencyTitle.toLowerCase()}.
      </p>
      <p>
        Whenever the world feels loud in 2027, remember your virtue of {profile.angel.virtue},
        whisper your twenty words of peace, and notice the quiet sign of {profile.angelSignNumber}.
      </p>
      <p>
        Ever watching in peace,
        <br />
        <b>
          {profile.angel.name} · {profile.angel.choir}
        </b>
      </p>
    </>
  );
}
