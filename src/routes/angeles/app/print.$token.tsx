import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { angelesDeliverableBySlug } from "@/config/angeles-deliverables";
import { ANGELES_DISCLAIMER } from "@/config/angeles-offer";
import { ANGELES_GUIDES } from "@/lib/angeles/content";
import { ANGELES_TWENTY_WORDS, buildAngelesReading } from "@/lib/angeles/reading";
import type { BuyerRecord } from "@/lib/buyer-types";

export const Route = createFileRoute("/angeles/app/print/$token")({
  component: AngelesPrintPage,
});

function AngelesPrintPage() {
  const { token } = Route.useParams();
  const [buyer, setBuyer] = useState<BuyerRecord | null>(null);
  const [missing, setMissing] = useState(false);
  const [slug, setSlug] = useState("mapa-angel");

  useEffect(() => {
    setSlug(new URLSearchParams(window.location.search).get("item") ?? "mapa-angel");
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
    return <main className="print-page"><p>Esta página imprimible no está disponible.</p></main>;
  }
  if (!buyer) {
    return <main className="print-page"><p>Preparando tu lectura imprimible…</p></main>;
  }

  const item = angelesDeliverableBySlug(slug);
  const paid = buyer.paidTier !== null;
  if (item?.paidOnly && !paid) {
    return (
      <main className="print-page">
        <h1>Este regalo se abre con la compra del Mapa</h1>
        <p>Entra de nuevo con el correo de tu compra.</p>
      </main>
    );
  }

  const reading = buildAngelesReading({
    firstName: buyer.firstName || "Buscador",
    sign: buyer.sign,
    ...(buyer.birthDate ? { birthDate: buyer.birthDate } : {}),
  });
  const guide = ANGELES_GUIDES[slug];

  return (
    <main className="print-page">
      <div className="print-toolbar">
        <button type="button" className="angel-cta" onClick={() => window.print()}>
          Descargar PDF
        </button>
      </div>
      {guide ? (
        <>
          <h1>{guide.title}</h1>
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </>
      ) : slug === "ritual-secreto" ? (
        <>
          <h1>El Ritual Secreto</h1>
          <p>Preparado para {reading.firstName}</p>
          <p>{ANGELES_TWENTY_WORDS}</p>
          <p>Dilo despacio, una vez por la mañana y otra antes de descansar.</p>
        </>
      ) : slug === "senal-maestra" ? (
        <>
          <h1>Tu Señal Maestra</h1>
          <p>Calculada para {reading.firstName}. Solo reflexión simbólica.</p>
          <p className="sanctuary-numbers">{reading.luckyNumbers.numbers.join(" · ")}</p>
          <p>{reading.luckyNumbers.note}</p>
        </>
      ) : (
        <>
          <p className="offer-kicker">Mapa del Ángel de la Guarda</p>
          <h1>Guía de tu nombre y de tu ángel</h1>
          <p>Preparada para {reading.firstName}</p>
          <h2>{reading.angel.name} · {reading.angel.choir}</h2>
          <p>{reading.angel.description}</p>
          <h3>Vibración del nombre {reading.expression}: {reading.expressionMeaning.title}</h3>
          <p>{reading.expressionMeaning.meaning}</p>
          <h3>Ritual secreto</h3>
          <p>{ANGELES_TWENTY_WORDS}</p>
          <h3>Señal maestra</h3>
          <p>{reading.luckyNumbers.numbers.join(" · ")}</p>
        </>
      )}
      <p className="print-disclaimer">{ANGELES_DISCLAIMER}</p>
    </main>
  );
}
