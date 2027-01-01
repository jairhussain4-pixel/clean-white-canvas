export type AngelesDeliverableKind = "pdf" | "audio" | "print" | "guide";

export interface AngelesDeliverable {
  slug: string;
  title: string;
  description: string;
  promisedName: string;
  source: string;
  kind: AngelesDeliverableKind;
  fileUrl: string;
  personalized: boolean;
  paidOnly: boolean;
  englishMedia?: string;
}

/**
 * Catalog promised by the Spanish funnel (/brd "Lo Que Vas a Recibir Hoy").
 * English PDFs and spoken audios are reused as media and listed for later translation.
 */
export const ANGELES_DELIVERABLES: readonly AngelesDeliverable[] = [
  {
    slug: "mapa-angel",
    title: "Tu Mapa del Ángel de la Guarda",
    description:
      "Lectura personalizada con el nombre de tu ángel, tu señal maestra, el ritual secreto, el código de gratitud y las 3 lecciones de luz.",
    promisedName: "Tu Mapa del Ángel de la Guarda (+80 páginas)",
    source: "frequency-map-core, adapted and renamed",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: false,
  },
  {
    slug: "ritual-sintonizacion",
    title: "Ritual de Sintonización Angélica (24h)",
    description:
      "Guía de 24 horas de oración, silencio y atención a tu frecuencia. No es una intervención médica ni una promesa de resultados.",
    promisedName: "Ritual de Sintonización Angélica (24h)",
    source: "new Spanish guide; closest GA practice is the 7-day tuning journey",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: true,
  },
  {
    slug: "ritual-secreto",
    title: "El Ritual Secreto",
    description: "Secuencia breve de alineación para la mañana y la noche.",
    promisedName: "Ritual Secreto (dentro del Mapa)",
    source: "20-Word Sacred Alignment Script, translated",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: true,
  },
  {
    slug: "senal-maestra",
    title: "Tu Señal Maestra",
    description: "Número y signos de reflexión personales. No predicen resultados materiales.",
    promisedName: "Señal Maestra (dentro del Mapa)",
    source: "gift-4-lucky-numbers, translated and renamed",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: true,
  },
  {
    slug: "codigo-abundancia",
    title: "El Código de la Abundancia",
    description:
      "Práctica de gratitud, orden interior y mayordomía. No promete dinero, ingresos ni resultados financieros.",
    promisedName: "Código de la Abundancia (dentro del Mapa)",
    source: "prosperity-blessing-guide, rewritten without money promises",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: true,
  },
  {
    slug: "lecciones-luz",
    title: "Las 3 Lecciones de Luz",
    description: "Tres lecciones breves de escucha, protección y gratitud.",
    promisedName: "3 Lecciones de Luz (dentro del Mapa)",
    source: "new Spanish guide",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: true,
  },
  {
    slug: "codice-oraciones",
    title: "El Códice de las Oraciones Inquebrantables",
    description: "Colección de oraciones de paz, amparo del hogar y claridad espiritual.",
    promisedName: "El Códice de las Oraciones Inquebrantables",
    source: "sacred-protection-prayers, translated; English PDF/audio listed for later dubbing",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: false,
    paidOnly: true,
    englishMedia: "/deliverables/sacred-protection-prayers.pdf",
  },
  {
    slug: "audios-frecuencia",
    title: "Audios Frecuenciales de Resonancia Divina",
    description:
      "Audios de oración y quietud. El audio hablado sigue en inglés hasta que se grabe la versión en español.",
    promisedName: "Audios Frecuenciales de Resonancia Divina",
    source: "existing GA prayer audios, reused; English speech listed for dubbing",
    kind: "audio",
    fileUrl: "/deliverables/guided-angel-meditation.mp3",
    personalized: false,
    paidOnly: true,
    englishMedia: "/deliverables/guided-angel-meditation.mp3",
  },
  {
    slug: "angelologia-practica",
    title: "Guía Completa de Angelología Práctica",
    description: "Guía de los coros angelicales y de una práctica diaria sencilla con tu ángel.",
    promisedName: "Guía Completa de Angelología Práctica",
    source: "new Spanish guide; uses the 72-angel calendar already in the GA app",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: false,
    paidOnly: true,
  },
  {
    slug: "traductor-numeros",
    title: "El Traductor de Números Divinos",
    description: "Manual de reflexión para números repetidos como 11:11 y 777. Sin predicciones.",
    promisedName: "El Traductor de Números Divinos",
    source: "angel-numbers-signs-decoder, translated into an in-app Spanish guide",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: false,
    paidOnly: true,
    englishMedia: "/deliverables/angel-numbers-signs-decoder.pdf",
  },
  {
    slug: "tarot-angeles",
    title: "Guía del Tarot de los Ángeles",
    description:
      "Brújula de reflexión para decisiones importantes. No predice el futuro ni sustituye consejo profesional.",
    promisedName: "Guía del Tarot de los Ángeles",
    source: "new Spanish guide; no GA equivalent",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: false,
    paidOnly: true,
  },
];

export const ANGELES_AUDIO_TRACKS = [
  {
    title: "Meditación guiada del Ángel de la Guarda",
    fileUrl: "/deliverables/guided-angel-meditation.mp3",
    englishMedia: "guided-angel-meditation.mp3",
  },
  {
    title: "Oración de bendición y gratitud",
    fileUrl: "/deliverables/prosperity-blessing.mp3",
    englishMedia: "prosperity-blessing.mp3",
  },
  {
    title: "Oración de renovación y respiración",
    fileUrl: "/deliverables/daily-renewal-prayer-breathing.mp3",
    englishMedia: "daily-renewal-prayer-breathing.mp3",
  },
  {
    title: "Bendición de la mañana",
    fileUrl: "/deliverables/morning-blessing-ritual.mp3",
    englishMedia: "morning-blessing-ritual.mp3",
  },
  {
    title: "Oraciones de protección",
    fileUrl: "/deliverables/sacred-protection-prayers.mp3",
    englishMedia: "sacred-protection-prayers.mp3",
  },
] as const;

export const ANGELES_ENGLISH_MEDIA_FOR_LATER = [
  "public/deliverables/prosperity-blessing.mp3 — spoken English prayer",
  "public/deliverables/prosperity-blessing-guide.pdf — English text",
  "public/deliverables/daily-renewal-prayer-breathing.mp3 — spoken English prayer",
  "public/deliverables/daily-renewal-prayer-breathing.pdf — English text",
  "public/deliverables/morning-blessing-ritual.mp3 — spoken English prayer",
  "public/deliverables/morning-blessing-intention-ritual.pdf — English text",
  "public/deliverables/21-day-angel-prayer-journey.mp3 — spoken English journey",
  "public/deliverables/21-day-angel-prayer-journey.pdf — English text",
  "public/deliverables/angel-numbers-signs-decoder.pdf — English text",
  "public/deliverables/guided-angel-meditation.mp3 — spoken English meditation",
  "public/deliverables/guided-angel-meditation-script.pdf — English text",
  "public/deliverables/sacred-protection-prayers.mp3 — spoken English prayers",
  "public/deliverables/sacred-protection-prayers.pdf — English text",
  "public/deliverables/40-day-angel-synchronicity-journal.pdf — English text",
  "public/deliverables/night-watch-sleep-prayers-booklet.pdf — English text",
  "public/deliverables/night-watch-01-evening-unwind.mp3 — spoken English prayer",
  "public/deliverables/night-watch-02-under-angelic-wings.mp3 — spoken English prayer",
  "public/deliverables/night-watch-03-stillness-at-3am.mp3 — spoken English prayer",
] as const;

export function angelesDeliverablesForAccess(paid: boolean): AngelesDeliverable[] {
  return ANGELES_DELIVERABLES.filter((item) => paid || !item.paidOnly);
}

export function lockedAngelesDeliverables(paid: boolean): AngelesDeliverable[] {
  return paid ? [] : ANGELES_DELIVERABLES.filter((item) => item.paidOnly);
}

export function angelesDeliverableBySlug(slug: string): AngelesDeliverable | undefined {
  return ANGELES_DELIVERABLES.find((item) => item.slug === slug);
}

export function angelesPrintPath(token: string, slug: string): string {
  return `/angeles/app/print/${token}?item=${encodeURIComponent(slug)}`;
}
