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
 * Exact items promised by the Spanish VSL 2 offer.
 * Titles stay identical to the spoken/on-page promise.
 */
export const ANGELES_PROMISED_NAMES = [
  "Ritual de Activación del Decodificador Divino",
  "Mapa del Ángel de la Guarda",
  "Código de las Oraciones Inquebrantables",
  "Audios Frecuenciales de Resonancia Divina",
  "Guía Completa de Angelología",
  "Guía Completa de Números Divinos",
  "Guía Completa del Tarot de los Ángeles",
  "Ritual Matutino de Sincronía",
  "Regalo Sorpresa de Aceleración Vibracional",
] as const;

export const ANGELES_DELIVERABLES: readonly AngelesDeliverable[] = [
  {
    slug: "ritual-activacion",
    title: "Ritual de Activación del Decodificador Divino",
    description:
      "Ritual guiado de calibración vibracional y de reactivación de tu resonancia directa. Página y audio para practicar en quietud.",
    promisedName: "Ritual de Activación del Decodificador Divino",
    source: "new Spanish guided ritual; audio reuses the GA guided meditation until a Spanish recording exists",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: true,
    englishMedia: "/deliverables/guided-angel-meditation.mp3",
  },
  {
    slug: "mapa-angel",
    title: "Mapa del Ángel de la Guarda",
    description:
      "Mapa personalizado con tus datos de nacimiento, de más de 80 páginas: Mapa de Resonancia, identificación de la entidad protectora, Decodificador de Señales Celestiales y tres etapas de reprogramación vibracional.",
    promisedName: "Mapa del Ángel de la Guarda",
    source: "GA personalised map/print generator, translated and expanded into a long-form Spanish PDF",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: false,
  },
  {
    slug: "codigo-oraciones",
    title: "Código de las Oraciones Inquebrantables",
    description: "Colección de oraciones de paz, amparo del hogar y claridad espiritual.",
    promisedName: "Código de las Oraciones Inquebrantables",
    source: "sacred-protection-prayers, translated and expanded in Spanish",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: false,
    paidOnly: true,
    englishMedia: "/deliverables/sacred-protection-prayers.pdf",
  },
  {
    slug: "audios-frecuencia",
    title: "Audios Frecuenciales de Resonancia Divina",
    description: "Audios de frecuencia en Hz. Solo pulsa reproducir y escucha en quietud.",
    promisedName: "Audios Frecuenciales de Resonancia Divina",
    source: "new Hz listening tones generated for the Spanish app",
    kind: "audio",
    fileUrl: "/angeles/audio/frecuencia-528.mp3",
    personalized: false,
    paidOnly: true,
  },
  {
    slug: "guia-angelologia",
    title: "Guía Completa de Angelología",
    description: "Guía de los coros angelicales y de una práctica diaria sencilla con tu ángel.",
    promisedName: "Guía Completa de Angelología",
    source: "new Spanish guide using the 72-angel calendar already in the GA app",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: false,
    paidOnly: true,
  },
  {
    slug: "guia-numeros",
    title: "Guía Completa de Números Divinos",
    description: "Manual de reflexión para números repetidos como 11:11 y 777. Sin predicciones.",
    promisedName: "Guía Completa de Números Divinos",
    source: "angel-numbers-signs-decoder, translated into a Spanish guide",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: false,
    paidOnly: true,
    englishMedia: "/deliverables/angel-numbers-signs-decoder.pdf",
  },
  {
    slug: "guia-tarot",
    title: "Guía Completa del Tarot de los Ángeles",
    description:
      "Brújula de reflexión para decisiones importantes. No predice el futuro ni sustituye consejo profesional.",
    promisedName: "Guía Completa del Tarot de los Ángeles",
    source: "new Spanish guide; no GA equivalent",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: false,
    paidOnly: true,
  },
  {
    slug: "ritual-matutino",
    title: "Ritual Matutino de Sincronía",
    description: "Secuencia breve de la mañana: silencio, nombre del ángel, gratitud e intención.",
    promisedName: "Ritual Matutino de Sincronía",
    source: "morning-blessing-intention-ritual, translated into a Spanish ritual page",
    kind: "guide",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: true,
    englishMedia: "/deliverables/morning-blessing-ritual.mp3",
  },
  {
    slug: "regalo-sorpresa",
    title: "Regalo Sorpresa de Aceleración Vibracional",
    description:
      "Carta personal de tu ángel y una práctica de 7 días de atención, oración y gratitud. No promete resultados materiales.",
    promisedName: "Regalo Sorpresa de Aceleración Vibracional",
    source: "personal-angel-letter plus a new 7-day Spanish practice",
    kind: "print",
    fileUrl: "/angeles/app/print",
    personalized: true,
    paidOnly: true,
  },
];

export const ANGELES_AUDIO_TRACKS = [
  { title: "Frecuencia 396 Hz", fileUrl: "/angeles/audio/frecuencia-396.mp3", hz: 396 },
  { title: "Frecuencia 417 Hz", fileUrl: "/angeles/audio/frecuencia-417.mp3", hz: 417 },
  { title: "Frecuencia 528 Hz", fileUrl: "/angeles/audio/frecuencia-528.mp3", hz: 528 },
  { title: "Frecuencia 639 Hz", fileUrl: "/angeles/audio/frecuencia-639.mp3", hz: 639 },
  { title: "Frecuencia 741 Hz", fileUrl: "/angeles/audio/frecuencia-741.mp3", hz: 741 },
  { title: "Frecuencia 852 Hz", fileUrl: "/angeles/audio/frecuencia-852.mp3", hz: 852 },
] as const;

export const ANGELES_ENGLISH_MEDIA_FOR_LATER = [
  "public/deliverables/guided-angel-meditation.mp3 — spoken English meditation used under the activation ritual until a Spanish recording exists",
  "public/deliverables/morning-blessing-ritual.mp3 — spoken English morning prayer",
  "public/deliverables/sacred-protection-prayers.pdf — English text",
  "public/deliverables/angel-numbers-signs-decoder.pdf — English text",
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
