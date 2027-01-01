import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ANGELES_AUDIO_TRACKS, angelesDeliverableBySlug } from "@/config/angeles-deliverables";
import { ANGELES_DISCLAIMER } from "@/config/angeles-offer";
import { ANGELES_GUIDES } from "@/lib/angeles/content";
import { buildAngelesMapPages } from "@/lib/angeles/map-pages";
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
  const mapPages = slug === "mapa-angel" ? buildAngelesMapPages(reading) : [];

  return (
    <main className="print-page">
      <div className="print-toolbar">
        <button type="button" className="angel-cta" onClick={() => window.print()}>
          Descargar PDF
        </button>
      </div>
      {slug === "mapa-angel" ? (
        <>
          <p className="print-page-count">{mapPages.length} páginas</p>
          {mapPages.map((entry, index) => (
            <article key={`${entry.title}-${index}`} className="print-sheet">
              <p className="offer-kicker">{entry.kicker}</p>
              <h1>{entry.title}</h1>
              {entry.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p className="print-folio">{index + 1}</p>
            </article>
          ))}
        </>
      ) : slug === "audios-frecuencia" ? (
        <>
          <h1>Audios Frecuenciales de Resonancia Divina</h1>
          <p>Solo pulsa reproducir. Escucha en quietud. Estas frecuencias son tonos de acompañamiento, no un tratamiento.</p>
          {ANGELES_AUDIO_TRACKS.map((track) => (
            <section key={track.fileUrl}>
              <h2>{track.title}</h2>
              <audio controls src={track.fileUrl} preload="none" />
            </section>
          ))}
        </>
      ) : slug === "ritual-activacion" && guide ? (
        <>
          <h1>{guide.title}</h1>
          <p>Preparado para {reading.firstName}</p>
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}
          <audio controls src="/deliverables/guided-angel-meditation.mp3" preload="none" />
        </>
      ) : slug === "ritual-matutino" && guide ? (
        <>
          <h1>{guide.title}</h1>
          <p>Preparado para {reading.firstName}</p>
          <p>{ANGELES_TWENTY_WORDS}</p>
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}
          <audio controls src="/deliverables/morning-blessing-ritual.mp3" preload="none" />
        </>
      ) : slug === "regalo-sorpresa" ? (
        <>
          <h1>Regalo Sorpresa de Aceleración Vibracional</h1>
          <p>Carta para {reading.firstName}</p>
          <p>
            {reading.firstName}, no caminas sin compañía. {reading.angel.name}, del coro de {reading.angel.choir},
            te recuerda la virtud de {reading.angel.virtue.toLowerCase()}.
          </p>
          <p>
            Cuando el día se vuelva ruidoso, di tus palabras de paz y vuelve a una sola práctica breve.
            Este regalo no promete acelerar resultados materiales.
          </p>
          <h2>Práctica de 7 días</h2>
          <ol>
            <li>Día 1: un minuto de silencio al despertar.</li>
            <li>Día 2: di el nombre de tu ángel antes de la primera tarea.</li>
            <li>Día 3: anota una señal sin convertirla en predicción.</li>
            <li>Día 4: practica una virtud en una conversación.</li>
            <li>Día 5: escucha una frecuencia sin hacer otra cosa.</li>
            <li>Día 6: bendice a alguien con un gesto quieto.</li>
            <li>Día 7: agradece y vuelve a empezar cuando lo necesites.</li>
          </ol>
          <p>{ANGELES_TWENTY_WORDS}</p>
        </>
      ) : guide ? (
        <>
          <h1>{guide.title}</h1>
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </>
      ) : (
        <p>Este material no está disponible.</p>
      )}
      <p className="print-disclaimer">{ANGELES_DISCLAIMER}</p>
    </main>
  );
}
