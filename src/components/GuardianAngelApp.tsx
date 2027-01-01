import { useEffect, useRef, useState } from "react";
import { hasSeenOffer, markOfferSeen, offerDelayMs } from "@/lib/offer-seen";

import { HlsVideoPlayer } from "@/components/HlsVideoPlayer";
import { OfferCatalog } from "@/components/offer/OfferCatalog";
import { birthDateFromQuiz } from "@/lib/angel/profile";
import {
  DAYS_IN_MONTH,
  DECADES,
  DEFAULT_LANG,
  QUIZ_COPY,
  VSL_TIMINGS,
  ZODIAC_GLYPHS,
  ZODIAC_RANGES,
  type QuizAnswers,
} from "@/lib/angel-quiz-data";
import { trackBrowserEvent } from "@/lib/browser-tracking";
import { TIER_AMOUNT, type TierId } from "@/config/offer";
import { captureTracking, saveQuizProfile } from "@/lib/tracking";

type Screen = "quiz" | "loading" | "vsl1" | "vsl2";

export function GuardianAngelApp() {
  const copy = QUIZ_COPY[DEFAULT_LANG];
  const timings = VSL_TIMINGS[DEFAULT_LANG];

  const [screen, setScreen] = useState<Screen>("quiz");
  const [step, setStep] = useState(1);
  const [history, setHistory] = useState<number[]>([]);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [nameInput, setNameInput] = useState("");
  const [nameInvalid, setNameInvalid] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [showEmailWall, setShowEmailWall] = useState(false);
  const [showOffer, setShowOffer] = useState(false);
  const [showRetention, setShowRetention] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  useEffect(() => {
    captureTracking();
    if (!import.meta.env.DEV) {
      return;
    }
    const preview = new URLSearchParams(window.location.search).get("preview");
    if (preview === "vsl2") {
      setAnswers({
        nome: "Elena",
        email: "elena@example.com",
        signo: 0,
        dia: 21,
        mes: 2,
        ano: 1990,
      });
      setScreen("vsl2");
      setShowOffer(true);
    }
  }, []);

  const retentionShownRef = useRef(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const emailWallRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, screen]);

  useEffect(() => {
    if (screen !== "loading") {
      return;
    }
    const timer = window.setTimeout(() => {
      setScreen("vsl1");
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [screen]);

  useEffect(() => {
    if (screen !== "vsl1") {
      return;
    }
    const timer = window.setTimeout(() => {
      setShowEmailWall(true);
    }, timings.muroSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [screen, timings.muroSeconds]);

  useEffect(() => {
    if (showEmailWall) {
      emailWallRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [showEmailWall]);

  useEffect(() => {
    if (screen !== "vsl2") {
      return;
    }
    const previewOffer =
      import.meta.env.DEV && new URLSearchParams(window.location.search).get("offer") === "1";
    // A visitor who already reached the offer on an earlier visit sees the buy button at once.
    const offerTimer = window.setTimeout(
      () => {
        setShowOffer(true);
        if (!previewOffer) {
          markOfferSeen();
        }
      },
      previewOffer ? 0 : offerDelayMs(hasSeenOffer(), timings.ctaSeconds),
    );

    const openRetention = () => {
      if (!retentionShownRef.current) {
        retentionShownRef.current = true;
        setShowRetention(true);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) {
        openRetention();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        openRetention();
      }
    };

    document.addEventListener("mouseout", handleMouseOut);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearTimeout(offerTimer);
      document.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [screen, timings.ctaSeconds]);

  const advance = (nextAnswers: QuizAnswers) => {
    setAnswers(nextAnswers);
    setHistory((prev) => [...prev, step]);
    if (step === 8) {
      setScreen("loading");
      return;
    }
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setHistory((prev) => {
      const previousStep = prev.at(-1);
      if (previousStep !== undefined) {
        setStep(previousStep);
        return prev.slice(0, -1);
      }
      return prev;
    });
  };

  const handleNameSubmit = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameInvalid(true);
      nameInputRef.current?.focus();
      return;
    }
    setNameInvalid(false);
    advance({ ...answers, nome: trimmed });
  };

  const handleEmailSubmit = () => {
    const trimmed = emailInput.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      setEmailInvalid(true);
      emailInputRef.current?.focus();
      return;
    }
    setEmailInvalid(false);
    const updated: QuizAnswers = { ...answers, email: trimmed };
    setAnswers(updated);
    const signName = updated.signo !== undefined ? (copy.signos[updated.signo] ?? "") : "";
    const birthDate = birthDateFromQuiz(updated);
    saveQuizProfile({
      ...(updated.nome ? { firstName: updated.nome } : {}),
      ...(signName ? { sign: signName } : {}),
      ...(birthDate ? { birthDate } : {}),
      email: trimmed,
    });
    trackBrowserEvent("Lead", { email: trimmed, ...(updated.nome ? { firstName: updated.nome } : {}) });
    void fetch("/api/checkout/prepare", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: trimmed,
        firstName: updated.nome,
        sign: signName,
        birthDate,
        ...captureTracking(),
      }),
    });
    setScreen("vsl2");
  };

  const handleOfferClick = (tier: TierId, url: string | null) => {
    if (!url) {
      setCheckoutNotice(true);
      return;
    }
    trackBrowserEvent("InitiateCheckout", { value: TIER_AMOUNT[tier] });
    window.location.href = url;
  };

  const displayName = answers.nome ?? "";

  const renderQuizOptions = () => {
    if (step === 1) {
      return (
        <div className="angel-grid">
          {copy.signos.map((sign, index) => (
            <button
              key={sign}
              type="button"
              className="angel-op"
              onClick={() => advance({ ...answers, signo: index })}
            >
              <span className="sg">{ZODIAC_GLYPHS[index] ?? ""}</span>
              <span>{sign}</span>
            </button>
          ))}
        </div>
      );
    }

    if (step === 2) {
      const signIndex = answers.signo ?? 0;
      const range = ZODIAC_RANGES[signIndex] ?? [2, 21, 3, 19];
      const [startMonth, startDay, endMonth, endDay] = range;
      const firstMonthDays = DAYS_IN_MONTH[startMonth] ?? 31;
      const blocks: Array<{ month: number; from: number; to: number }> = [
        { month: startMonth, from: startDay, to: firstMonthDays },
        { month: endMonth, from: 1, to: endDay },
      ];

      return (
        <div className="angel-grid c4">
          {blocks.map((block) => {
            const days: number[] = [];
            for (let d = block.from; d <= block.to; d++) {
              days.push(d);
            }
            return (
              <div key={block.month} style={{ display: "contents" }}>
                <div className="angel-mes">{copy.meses[block.month] ?? ""}</div>
                {days.map((day) => (
                  <button
                    key={`${block.month}-${day}`}
                    type="button"
                    className="angel-op sm"
                    onClick={() => advance({ ...answers, dia: day, mes: block.month })}
                  >
                    <span>{day}</span>
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      );
    }

    if (step === 3) {
      return (
        <div className="angel-grid">
          {DECADES.map((decade) => (
            <button
              key={decade}
              type="button"
              className="angel-op sm"
              onClick={() => advance({ ...answers, decada: decade })}
            >
              <span>{decade}</span>
            </button>
          ))}
        </div>
      );
    }

    if (step === 4) {
      const startYear = answers.decada ?? 1980;
      const years: number[] = [];
      for (let y = startYear; y < startYear + 10; y++) {
        years.push(y);
      }
      return (
        <div className="angel-grid">
          {years.map((year) => (
            <button
              key={year}
              type="button"
              className="angel-op sm"
              onClick={() => advance({ ...answers, ano: year })}
            >
              <span>{year}</span>
            </button>
          ))}
        </div>
      );
    }

    if (step === 5) {
      return (
        <div className="angel-grid c2">
          {copy.civil.map((item) => (
            <button
              key={item}
              type="button"
              className="angel-op sm"
              onClick={() => advance({ ...answers, civil: item })}
            >
              <span>{item}</span>
            </button>
          ))}
        </div>
      );
    }

    if (step === 6) {
      return (
        <div className="angel-grid c2">
          {copy.desafio.map((item, index) => (
            <button
              key={item}
              type="button"
              className="angel-op sm"
              onClick={() => advance({ ...answers, desafio: item, desafio_i: index })}
            >
              <span>{item}</span>
            </button>
          ))}
        </div>
      );
    }

    if (step === 7) {
      return (
        <div className="angel-grid c2">
          {copy.sexo.map((item, index) => (
            <button
              key={item}
              type="button"
              className="angel-op sm"
              onClick={() => advance({ ...answers, sexo: item, sexo_i: index })}
            >
              <span>{item}</span>
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className="angel-grid c1">
        <input
          ref={nameInputRef}
          className={`angel-inp${nameInvalid ? " invalid" : ""}`}
          type="text"
          value={nameInput}
          placeholder={copy.placeholder}
          autoComplete="given-name"
          onChange={(e) => {
            setNameInput(e.target.value);
            if (nameInvalid) {
              setNameInvalid(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleNameSubmit();
            }
          }}
        />
        <button type="button" className="angel-cta" onClick={handleNameSubmit}>
          {copy.cta}
        </button>
      </div>
    );
  };

  const currentQuestion = (() => {
    switch (step) {
      case 1:
        return copy.q1;
      case 2:
        return copy.q2;
      case 3:
        return copy.q3;
      case 4:
        return copy.q4;
      case 5:
        return copy.q5;
      case 6:
        return copy.q6;
      case 7:
        return copy.q7;
      default:
        return copy.q8;
    }
  })();

  return (
    <main className="angel-page">
      <div className="angel-wrap">
        <div className="angel-alerta">
          <span>⚠️</span>
          <span>{copy.alerta}</span>
          <span>⚠️</span>
        </div>

        <h1 className="angel-h1">{copy.h1}</h1>
        <p className="angel-sub">{copy.sub}</p>

        {screen === "quiz" ? (
          <section aria-label="Guardian Angel Quiz">
            <div className="angel-passo">{copy.passo(step)}</div>
            <div className="angel-barra">
              <i style={{ width: `${step * 12.5}%` }} />
            </div>
            <h2 className="angel-h2">{currentQuestion}</h2>
            {renderQuizOptions()}
            {step > 1 ? (
              <button type="button" className="angel-volver" onClick={handleBack}>
                {copy.volver}
              </button>
            ) : null}
          </section>
        ) : null}

        {screen === "loading" ? (
          <section className="angel-carga" aria-live="polite">
            <div className="angel-spin" />
            <p style={{ fontSize: 18, color: "#dbeaf6", lineHeight: 1.4 }}>{copy.carga}</p>
          </section>
        ) : null}

        {screen === "vsl1" ? (
          <section>
            <h2 className="angel-h2" style={{ marginBottom: 18 }}>
              {copy.vsl_h2.replace("{nome}", displayName)}
            </h2>
            <HlsVideoPlayer
              key="vsl1"
              src="/v/1/m.m3u8"
              poster="/vsl1.jpg"
              estimatedDuration={timings.muroSeconds}
              unmuteLabel={copy.ouvir}
            />
            <p className="angel-contador">{copy.vsl_pie}</p>

            {showEmailWall ? (
              <div ref={emailWallRef} className="angel-muro">
                <p>
                  {copy.muro_p_prefix}
                  <b>{copy.muro_p_b1}</b>
                  {copy.muro_p_mid}
                  <b>{copy.muro_p_b2}</b>
                  {copy.muro_p_suffix}
                </p>
                <h3>{copy.muro_h3}</h3>
                <input
                  ref={emailInputRef}
                  className={`angel-inp${emailInvalid ? " invalid" : ""}`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder={copy.muro_ph}
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (emailInvalid) {
                      setEmailInvalid(false);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleEmailSubmit();
                    }
                  }}
                />
                <button type="button" className="angel-cta" onClick={handleEmailSubmit}>
                  {copy.muro_cta}
                </button>
              </div>
            ) : null}
          </section>
        ) : null}

        {screen === "vsl2" ? (
          <section>
            <h2 className="angel-h2" style={{ marginBottom: 18 }}>
              {copy.vsl2_h2.replace("{nome}", displayName)}
            </h2>
            <HlsVideoPlayer
              key="vsl2"
              src="/v/2/m.m3u8"
              poster="/vsl2.jpg"
              estimatedDuration={timings.ctaSeconds * 2}
              unmuteLabel={copy.ouvir}
            />
            <p className="angel-contador">{copy.vsl2_pie}</p>

            {showOffer ? (
              <div style={{ marginTop: 22 }}>
                <OfferCatalog
                  metadata={{
                    ...(answers.nome ? { firstName: answers.nome } : {}),
                    ...(answers.signo !== undefined ? { sign: copy.signos[answers.signo] } : {}),
                    ...(birthDateFromQuiz(answers)
                      ? { birthDate: birthDateFromQuiz(answers) }
                      : {}),
                    ...(answers.email ? { email: answers.email } : {}),

                  }}
                  onCheckout={(tier, url) => handleOfferClick(tier, url)}
                />
                <p className="angel-contador" style={{ marginTop: 12 }}>
                  {copy.oferta_pie}
                </p>
                {checkoutNotice ? (
                  <p
                    className="angel-contador"
                    style={{ marginTop: 10, color: "#ffd700", fontWeight: 600 }}
                  >
                    {copy.checkout_not_configured}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {showRetention ? (
          <div className="angel-reten" role="dialog" aria-modal="true">
            <div className="angel-reten-caja">
              <h4>{copy.reten_h4.replace("{nome}", displayName)}</h4>
              <p>{copy.reten_p}</p>
              <button type="button" className="angel-cta" onClick={() => setShowRetention(false)}>
                {copy.reten_cta}
              </button>
            </div>
          </div>
        ) : null}

        {screen === "quiz" ? (
          <div className="angel-pie">
            <div className="angel-priv">
              <span>🔒</span>
              <span>
                <b>{copy.priv_b}</b> {copy.priv}
              </span>
            </div>
            <div className="angel-contador">{copy.contador}</div>
          </div>
        ) : null}
      </div>

      <footer className="angel-footer">{copy.footer_disclaimer}</footer>
    </main>
  );
}
