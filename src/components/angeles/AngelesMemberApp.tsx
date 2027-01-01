import { useEffect, useMemo, useState } from "react";

import {
  ANGELES_AUDIO_TRACKS,
  angelesDeliverablesForAccess,
  lockedAngelesDeliverables,
} from "@/config/angeles-deliverables";
import { ANGELES_SUPPORT_EMAIL } from "@/config/angeles-offer";
import type { AngelSign, BuyerRecord, JourneyEntry } from "@/lib/buyer-types";
import {
  ANGELES_JOURNEY,
  angelesAsk,
  angelesDailyBlessing,
} from "@/lib/angeles/content";
import { ANGELES_SIGNS, buildAngelesReading, spanishSign } from "@/lib/angeles/reading";

const TABS = [
  { id: "reading", label: "Lectura" },
  { id: "journey", label: "Camino" },
  { id: "blessing", label: "Bendición" },
  { id: "ask", label: "Preguntar" },
  { id: "audio", label: "Audios" },
  { id: "downloads", label: "Descargas" },
  { id: "upgrades", label: "Regalos" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function journeyKey(email: string): string {
  return `angeles_journey_${email.trim().toLowerCase()}`;
}
function signsKey(email: string): string {
  return `angeles_signs_${email.trim().toLowerCase()}`;
}

async function loadSession(): Promise<BuyerRecord | null> {
  try {
    const response = await fetch("/api/app/session", { credentials: "include" });
    if (!response.ok) return null;
    const data = (await response.json()) as { buyer?: BuyerRecord };
    return data.buyer ?? null;
  } catch {
    return null;
  }
}

export function AngelesMemberApp() {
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
        window.location.href = "/angeles/app/enter";
        return;
      }
      let journey: Record<string, JourneyEntry> = {};
      let signs: AngelSign[] = [];
      try {
        journey = JSON.parse(localStorage.getItem(journeyKey(record.email)) ?? "{}") as Record<string, JourneyEntry>;
        signs = JSON.parse(localStorage.getItem(signsKey(record.email)) ?? "[]") as AngelSign[];
      } catch {
        /* Local progress must not block the sanctuary. */
      }
      setBuyer({ ...record, journey, signs });
      setFirstName(record.firstName);
      setSign(spanishSign(record.sign || "Aries"));
      setBirthDate(record.birthDate);
      setLoading(false);
    });
  }, []);

  const reading = useMemo(() => {
    if (!buyer?.firstName) return null;
    return buildAngelesReading({
      firstName: buyer.firstName,
      sign: buyer.sign,
      ...(buyer.birthDate ? { birthDate: buyer.birthDate } : {}),
    });
  }, [buyer]);

  if (loading || !buyer) {
    return (
      <main className="sanctuary-app">
        <div className="sanctuary-shell">
          <p className="sanctuary-muted">Abriendo tu santuario…</p>
        </div>
      </main>
    );
  }

  const paid = buyer.paidTier !== null;
  const needsOnboarding = !buyer.firstName || !buyer.sign;
  const today = new Date().toISOString().slice(0, 10);
  const locked = lockedAngelesDeliverables(paid);

  const saveProfile = async () => {
    const response = await fetch("/api/app/profile", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ firstName, sign, birthDate }),
    });
    const data = (await response.json()) as { buyer?: BuyerRecord };
    if (data.buyer) setBuyer({ ...data.buyer, journey: buyer.journey, signs: buyer.signs });
  };

  const saveJourney = (day: number, entry: JourneyEntry) => {
    const journey = { ...buyer.journey, [String(day)]: entry };
    localStorage.setItem(journeyKey(buyer.email), JSON.stringify(journey));
    setBuyer({ ...buyer, journey });
  };

  const saveSign = () => {
    const text = signText.trim();
    if (!text) return;
    const signs = [{ id: `${Date.now()}`, text, createdAt: new Date().toISOString() }, ...buyer.signs].slice(0, 100);
    localStorage.setItem(signsKey(buyer.email), JSON.stringify(signs));
    setBuyer({ ...buyer, signs });
    setSignText("");
  };

  return (
    <main className="sanctuary-app">
      <header className="sanctuary-header">
        <div className="sanctuary-shell sanctuary-header-row">
          <div>
            <p className="sanctuary-brand">Ángel de la Guarda</p>
            <p className="sanctuary-tier">{paid ? "Mapa completo" : "Vista previa"}</p>
          </div>
          <span className="sanctuary-email">{buyer.email}</span>
        </div>
      </header>
      <div className="sanctuary-shell sanctuary-main">
        <section className="sanctuary-welcome">
          <p className="sanctuary-kicker">Bienvenido de nuevo</p>
          <h1>{buyer.firstName || "Tu santuario"}</h1>
          <div className="sanctuary-chips">
            {buyer.sign ? <span>{spanishSign(buyer.sign)}</span> : null}
            {reading ? <span>{reading.angel.name}</span> : null}
            <span>{paid ? "Mapa completo" : "Vista previa"}</span>
          </div>
          <p className="sanctuary-muted">
            Tu lectura se personaliza con tu nombre, signo y fecha de nacimiento. Es para reflexión
            espiritual y entretenimiento. El acceso al Mapa es un pago único.
          </p>
        </section>

        {needsOnboarding ? (
          <section className="sanctuary-card" data-testid="angeles-onboarding">
            <p className="sanctuary-kicker">Primera visita</p>
            <h2>Confirma tus datos</h2>
            <label className="sanctuary-label">
              Nombre
              <input className="sanctuary-input" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Nombre" />
            </label>
            <label className="sanctuary-label">
              Signo
              <select className="sanctuary-input" value={sign} onChange={(e) => setSign(e.target.value)}>
                {ANGELES_SIGNS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="sanctuary-label">
              Fecha de nacimiento
              <input className="sanctuary-input" type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
            </label>
            <button type="button" className="sanctuary-cta" onClick={() => void saveProfile()}>
              Guardar y revelar mi lectura
            </button>
          </section>
        ) : null}

        {reading ? (
          <>
            <nav className="sanctuary-tabs" aria-label="Secciones del santuario">
              {TABS.map((item) => (
                <button key={item.id} type="button" className={tab === item.id ? "active" : ""} onClick={() => { setTab(item.id); window.scrollTo({ top: 0 }); }}>
                  {item.label}
                </button>
              ))}
            </nav>

            <div hidden={tab !== "reading"}>
              <section className={`sanctuary-card sanctuary-reveal${revealed ? " open" : ""}`}>
                <p className="sanctuary-kicker">Mi lectura</p>
                <h2>La carta de tu ángel</h2>
                {revealed ? null : (
                  <button type="button" className="sanctuary-cta" onClick={() => setRevealed(true)}>
                    Revelar la carta de mi ángel
                  </button>
                )}
                <div className="sanctuary-angel">
                  <p className="sanctuary-kicker">{reading.angelSource === "birth-date" ? "Según tu fecha de nacimiento" : "Según tu signo"}</p>
                  <h3>{reading.angel.name}</h3>
                  <p className="sanctuary-gold">{reading.angel.attribute}</p>
                  <p>{reading.angel.description}</p>
                </div>
                <h3>Vibración del nombre {reading.expression}</h3>
                <p>{reading.expressionMeaning.title}. {reading.expressionMeaning.meaning}</p>
                <h3>Bloqueos y liberación</h3>
                <ul>{reading.blocks.map((block) => <li key={block}>{block}</li>)}</ul>
                <ol>{reading.releaseSteps.map((step) => <li key={step}>{step}</li>)}</ol>
                <h3>Números personales</h3>
                <p className="sanctuary-numbers">{reading.luckyNumbers.numbers.join(" · ")}</p>
                <p className="sanctuary-muted">{reading.luckyNumbers.note}</p>
              </section>
            </div>

            <div hidden={tab !== "journey"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Camino de 7 días</p>
                <h2>Ritual Matutino de Sincronía</h2>
                <div className="sanctuary-days">
                  {ANGELES_JOURNEY.map((day) => (
                    <button key={day.day} type="button" className={activeDay === day.day ? "active" : ""} onClick={() => setActiveDay(day.day)}>
                      Día {day.day}
                    </button>
                  ))}
                </div>
                {ANGELES_JOURNEY.filter((day) => day.day === activeDay).map((day) => {
                  const entry = buyer.journey[String(day.day)] ?? { prayer: false, affirmation: false, journal: "", done: false };
                  return (
                    <div key={day.day} className="sanctuary-day">
                      <h3>Día {day.day}: {day.title}</h3>
                      <p>{day.prayer}</p>
                      <p className="sanctuary-gold">{day.affirmation}</p>
                      <label className="sanctuary-check">
                        <input type="checkbox" checked={entry.prayer} onChange={(e) => saveJourney(day.day, { ...entry, prayer: e.target.checked })} />
                        Oración hecha
                      </label>
                      <label className="sanctuary-check">
                        <input type="checkbox" checked={entry.affirmation} onChange={(e) => saveJourney(day.day, { ...entry, affirmation: e.target.checked })} />
                        Afirmación hecha
                      </label>
                      <p>{day.prompt}</p>
                      <textarea className="sanctuary-input" value={entry.journal} onChange={(e) => setBuyer({ ...buyer, journey: { ...buyer.journey, [String(day.day)]: { ...entry, journal: e.target.value } } })} onBlur={(e) => saveJourney(day.day, { ...entry, journal: e.target.value })} />
                      <button type="button" className="sanctuary-cta" onClick={() => saveJourney(day.day, { ...entry, done: true })}>
                        {entry.done ? "Día completo" : "Marcar día completo"}
                      </button>
                    </div>
                  );
                })}
              </section>
            </div>

            <div hidden={tab !== "blessing"}>
              <section className="sanctuary-card sanctuary-blessing">
                <p className="sanctuary-kicker">Bendición diaria</p>
                <h2>Hoy con {reading.angel.name}</h2>
                <p>{angelesDailyBlessing(reading, today).body}</p>
              </section>
            </div>

            <div hidden={tab !== "ask"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Pregunta a tu ángel</p>
                <h2>Una reflexión para hoy</h2>
                <textarea className="sanctuary-input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="¿Qué hay en tu corazón?" />
                <button type="button" className="sanctuary-cta" onClick={() => setAnswer(angelesAsk(reading, question, today))}>
                  Recibir una reflexión
                </button>
                {answer ? <p className="sanctuary-answer">{answer}</p> : null}
              </section>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Señales</p>
                <h2>Señales que notaste</h2>
                <input className="sanctuary-input" value={signText} onChange={(e) => setSignText(e.target.value)} placeholder="Un número, un sueño, una coincidencia…" />
                <button type="button" className="sanctuary-cta" onClick={saveSign}>Guardar esta señal</button>
                <ul className="sanctuary-list">{buyer.signs.map((item) => <li key={item.id}>{item.text}</li>)}</ul>
              </section>
            </div>

            <div hidden={tab !== "audio"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Audios</p>
                <h2>Audios Frecuenciales de Resonancia Divina</h2>
                <p className="sanctuary-muted">Solo pulsa reproducir. Son tonos de escucha en quietud, no un tratamiento.</p>
                {paid ? ANGELES_AUDIO_TRACKS.map((item) => (
                  <div key={item.fileUrl} className="sanctuary-audio">
                    <p>{item.title}</p>
                    <audio controls src={item.fileUrl} preload="none" />
                  </div>
                )) : <p className="sanctuary-muted">Los audios se abren con la compra del Mapa.</p>}
              </section>
            </div>

            <div hidden={tab !== "downloads"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Descargas</p>
                <h2>{paid ? "Lo que incluye tu compra" : "Vista previa del Mapa"}</h2>
                <ul className="sanctuary-downloads">
                  {angelesDeliverablesForAccess(paid).map((item) => (
                    <li key={item.slug}>
                      <a href={`/angeles/app/print/${buyer.printToken}?item=${encodeURIComponent(item.slug)}`}>
                        <span>{item.title}</span>
                        <span>Abrir</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div hidden={tab !== "upgrades"}>
              <section className="sanctuary-card">
                <p className="sanctuary-kicker">Regalos</p>
                <h2>Lo que incluye tu Mapa</h2>
                <p className="sanctuary-muted">
                  {paid
                    ? "Tu compra de pago único ya abrió el Mapa del Ángel de la Guarda y los materiales prometidos."
                    : "La vista previa muestra tu lectura. El Mapa completo y los demás materiales se abren con la compra de pago único."}
                </p>
              </section>
              {locked.map((item) => (
                <section key={item.slug} className="sanctuary-card locked">
                  <p className="sanctuary-lock">Bloqueado · Mapa</p>
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                </section>
              ))}
            </div>
          </>
        ) : null}
        <p className="sanctuary-foot">¿Necesitas ayuda? {ANGELES_SUPPORT_EMAIL}</p>
      </div>
    </main>
  );
}
