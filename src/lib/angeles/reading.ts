import { ANGELES_ANGEL_ES } from "@/lib/angeles/angels-es";
import { buildReading, type PersonInput } from "@/lib/angel/profile";
import type { PersonalReading } from "@/lib/angel/profile";

const SIGN_ES: Record<string, string> = {
  Aries: "Aries",
  Taurus: "Tauro",
  Gemini: "Géminis",
  Cancer: "Cáncer",
  Leo: "Leo",
  Virgo: "Virgo",
  Libra: "Libra",
  Scorpio: "Escorpio",
  Sagittarius: "Sagitario",
  Capricorn: "Capricornio",
  Aquarius: "Acuario",
  Pisces: "Piscis",
};

const NUMBER_ES: Record<number, { title: string; meaning: string; block: string; release: string }> = {
  1: {
    title: "El pionero de la luz",
    meaning: "Tu nombre lleva una frecuencia clara y hacia adelante. Cuando está alineada, tu presencia aporta iniciativa y una guía serena.",
    block: "Cargar demasiado en soledad, o dudar cuando temes dar el primer paso.",
    release: "Pide guía antes de actuar, da un paso fiel hoy y suelta la necesidad de controlarlo todo.",
  },
  2: {
    title: "Quien hace paz y escucha",
    meaning: "Tu nombre vibra con inteligencia emocional, diplomacia e intuición sutil.",
    block: "Dar de más para sostener la paz, o dudar de tu propia voz interior.",
    release: "Protege diez minutos de silencio al día y honra tus necesidades con amabilidad.",
  },
  3: {
    title: "El mensajero radiante",
    meaning: "Tu nombre lleva calidez, optimismo y luz expresiva.",
    block: "Dispersar el foco, o dejar que la autocrítica silencie tu creatividad.",
    release: "Di en voz alta una oración breve de gratitud cada mañana.",
  },
  4: {
    title: "El constructor fiel",
    meaning: "Irradias constancia, paciencia y una fuerza quieta.",
    block: "Sentirte abrumado por el deber, o resistir un cambio suave cuando la etapa ya pide moverse.",
    release: "Suelta el perfeccionismo en la oración y celebra el avance pequeño de cada día.",
  },
  5: {
    title: "El espíritu libre de la renovación",
    meaning: "Tu frecuencia está viva de curiosidad y valor en los cambios.",
    block: "Inquietud, o sentirte atrapado cuando la rutina se vuelve rígida.",
    release: "Ancla el día con un momento breve de quietud por la mañana.",
  },
  6: {
    title: "El guardián del santuario",
    meaning: "Tu nombre vibra con calor, cuidado y el don de volver pacíficos los espacios cotidianos.",
    block: "Cargar las preocupaciones de todos y olvidar tu propio descanso.",
    release: "Por la noche, entrega a quienes amas al cuidado de tu ángel y permítete descansar.",
  },
  7: {
    title: "El buscador quieto",
    meaning: "Llevas una frecuencia contemplativa, atenta al sentido y a la verdad serena.",
    block: "Pensar de más, o analizar las señales en lugar de descansar en la confianza.",
    release: "Cambia cinco minutos de análisis por cinco minutos de respiración lenta y oración sencilla.",
  },
  8: {
    title: "El mayordomo sabio",
    meaning: "Tu nombre resuena con autoridad quieta, resiliencia y capacidad de ordenar lo que tienes para el bien.",
    block: "Atar tu valor a los logros, o guardar el corazón con demasiada dureza.",
    release: "Practica la gratitud y separa tu paz de los resultados externos.",
  },
  9: {
    title: "La luz compasiva",
    meaning: "Llevas una frecuencia madura, marcada por la empatía y el perdón.",
    block: "Aferrarte a capítulos cerrados, o agotarte por intentar arreglarlo todo solo.",
    release: "Bendice y suelta lo que pertenece al pasado.",
  },
  11: {
    title: "El iluminador maestro",
    meaning: "El número maestro 11 lleva una frecuencia sensible y luminosa.",
    block: "Tensión, o dudar de la claridad quieta que recibes.",
    release: "Aterriza cada día con respiración lenta, rutinas simples y el ritual de alineación.",
  },
  22: {
    title: "El arquitecto maestro de la paz",
    meaning: "El número maestro 22 une inspiración y constancia práctica.",
    block: "Sentirte intimidado por el tamaño de tus anhelos, o agotarte por perfeccionismo.",
    release: "Divide los sueños grandes en fidelidad diaria y deja que la paciencia haga su trabajo.",
  },
  33: {
    title: "El consolador maestro",
    meaning: "El número maestro 33 vibra con calidez y una presencia que ayuda a otros a sentirse vistos.",
    block: "Fatiga de la compasión: dar a todos y olvidar recibir gracia.",
    release: "Cada mañana, recibe antes de dar: siéntate en gratitud y déjate consolar primero.",
  },
};

export const ANGELES_SIGNS = [
  "Aries",
  "Tauro",
  "Géminis",
  "Cáncer",
  "Leo",
  "Virgo",
  "Libra",
  "Escorpio",
  "Sagitario",
  "Capricornio",
  "Acuario",
  "Piscis",
] as const;

export function spanishSign(sign: string): string {
  return SIGN_ES[sign] ?? sign;
}

export function englishSign(sign: string): string {
  const found = Object.entries(SIGN_ES).find(([, es]) => es === sign);
  return found?.[0] ?? sign;
}

export function buildAngelesReading(input: PersonInput): PersonalReading {
  const reading = buildReading({
    ...input,
    ...(input.sign ? { sign: englishSign(input.sign) } : {}),
  });
  const angel = ANGELES_ANGEL_ES[reading.angel.id];
  const number = NUMBER_ES[reading.expression] ?? NUMBER_ES[1]!;
  const life = reading.lifePath ? NUMBER_ES[reading.lifePath] : null;
  return {
    ...reading,
    sign: spanishSign(reading.sign),
    angel: {
      ...reading.angel,
      attribute: angel?.virtue ?? reading.angel.attribute,
      description: angel ? `${angel.meaning}. ${angel.theme}` : reading.angel.description,
      choir: angel?.choir ?? reading.angel.choir,
      virtue: angel?.virtue ?? reading.angel.virtue,
    },
    expressionMeaning: { title: number.title, meaning: number.meaning },
    lifePathMeaning: life ? { title: life.title, meaning: life.meaning } : reading.lifePathMeaning,
    blocks: [number.block, "El ruido del día a día puede tapar las señales quietas."],
    releaseSteps: [
      number.release,
      "Haz una pausa breve, respira y nombra una cosa por la que puedes dar gracias.",
      "Suelto todo ruido y temor. Recibo paz quieta, guía divina, gratitud y protección angelical en mi vida.",
    ],
    luckyNumbers: {
      ...reading.luckyNumbers,
      note: "Son números de reflexión personal. No predicen ni garantizan juegos de azar, lotería ni resultados económicos.",
    },
  };
}

export const ANGELES_TWENTY_WORDS =
  "Suelto todo ruido y temor. Recibo paz quieta, guía divina, gratitud y protección angelical en mi vida.";
