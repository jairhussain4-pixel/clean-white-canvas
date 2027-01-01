import { pickIndex } from "@/lib/angel/hash";
import type { PersonalReading } from "@/lib/angel/profile";

export const ANGELES_BLESSINGS: readonly string[] = [
  "La paz ya busca un lugar quieto en ti. Siéntate, respira y deja que el siguiente pensamiento amable sea suficiente.",
  "Tu ángel no te apura. Una oración honesta es una ofrenda completa.",
  "La protección a veces se parece a una pausa. Puedes esperar antes de responder.",
  "Bendice el trabajo de tus manos hoy, aunque el día parezca ordinario.",
  "Una puerta cerrada también puede ser una forma de cuidado.",
  "Di tu nombre con suavidad. La vibración de la bondad empieza por cómo te hablas.",
  "La gratitud es una lámpara. Enciéndela por una cosa pequeña antes de pedir más.",
  "No llegas tarde a tu propia bendición. Empieza donde están tus pies.",
  "Si aparece una señal, recíbela como invitación a orar, no como motivo de miedo.",
  "Que esta noche sea más ligera que la mañana. Suelta lo que no puedes llevar al sueño.",
];

export interface AngelesJourneyDay {
  day: number;
  title: string;
  prayer: string;
  affirmation: string;
  prompt: string;
}

export const ANGELES_JOURNEY: readonly AngelesJourneyDay[] = [
  {
    day: 1,
    title: "Abrir el canal",
    prayer: "Ángel de la guarda, ayúdame a aquietarme lo bastante para escuchar.",
    affirmation: "Puedo empezar con una respiración honesta.",
    prompt: "¿Qué ruido quieres dejar hoy?",
  },
  {
    day: 2,
    title: "Decir el nombre",
    prayer: "Bendice la vibración de mi nombre y la vida que lleva.",
    affirmation: "Mi nombre merece ternura.",
    prompt: "¿Cómo te hablas normalmente, y cómo podría suavizarse?",
  },
  {
    day: 3,
    title: "Soltar un bloqueo",
    prayer: "Muéstrame un bloqueo y dame valor para aflojarlo.",
    affirmation: "Puedo soltar lo que ya no me protege.",
    prompt: "¿Qué hábito antiguo está listo para ser bendecido y dejado?",
  },
  {
    day: 4,
    title: "Pedir protección",
    prayer: "Quédate en la puerta de este día y sostén mi corazón.",
    affirmation: "Puedo sentirme a salvo mientras crezco.",
    prompt: "¿Dónde deseas más protección: casa, trabajo o descanso?",
  },
  {
    day: 5,
    title: "Practicar la gratitud",
    prayer: "Gracias por los dones que ya están en mis manos.",
    affirmation: "Suficiente puede ser una palabra santa.",
    prompt: "Nombra tres bendiciones ordinarias de esta semana.",
  },
  {
    day: 6,
    title: "Bendecir a otra persona",
    prayer: "Que mi oración se vuelva una bondad que otra persona pueda sentir.",
    affirmation: "Mi paz puede convertirse en un regalo.",
    prompt: "¿A quién bendecirás hoy, con palabras o con un acto quieto?",
  },
  {
    day: 7,
    title: "Sellar la semana",
    prayer: "Sella esta semana con paz y mantén el canal abierto.",
    affirmation: "Puedo volver a esta práctica cuando la necesite.",
    prompt: "¿Qué te llevarás de estos siete días?",
  },
];

export function angelesDailyBlessing(reading: PersonalReading, isoDate: string): { title: string; body: string } {
  const seed = `${isoDate}|${reading.firstName}|${reading.angel.name}|${reading.expression}`;
  const line = ANGELES_BLESSINGS[pickIndex(seed, ANGELES_BLESSINGS.length)] ?? ANGELES_BLESSINGS[0]!;
  return {
    title: `Bendición para ${reading.firstName}`,
    body: `${reading.firstName}, ${line.charAt(0).toLowerCase()}${line.slice(1)} ${reading.angel.name} camina contigo con la cualidad de ${reading.angel.attribute.toLowerCase()}. Esta tarjeta es para reflexión y oración.`,
  };
}

export function angelesAsk(reading: PersonalReading, question: string, isoDate: string): string {
  const cleaned = question.trim() || "¿Qué debo recordar hoy?";
  const seed = `${cleaned.toLowerCase()}|${isoDate}|${reading.firstName}|${reading.angel.name}`;
  const message = ANGELES_BLESSINGS[pickIndex(seed, ANGELES_BLESSINGS.length)] ?? ANGELES_BLESSINGS[0]!;
  return `${reading.angel.name} responde a ${reading.firstName}: ${message}`;
}

export const ANGELES_GUIDES: Record<string, { title: string; sections: Array<{ heading: string; body: string }> }> = {
  "ritual-sintonizacion": {
    title: "Ritual de Sintonización Angélica (24h)",
    sections: [
      {
        heading: "Propósito",
        body: "Este ritual es una práctica de 24 horas de atención, oración y silencio. No es un tratamiento médico, no promete sanar el cuerpo y no garantiza resultados materiales.",
      },
      {
        heading: "Mañana",
        body: "Al despertar, siéntate un minuto, di el nombre de tu ángel y lee en voz baja el ritual secreto. Elige una intención de paz para el día.",
      },
      {
        heading: "Mediodía",
        body: "Haz una pausa de tres respiraciones. Pregunta: ¿qué ruido puedo soltar ahora? Anota una señal o un pensamiento amable si aparece.",
      },
      {
        heading: "Noche",
        body: "Antes de dormir, agradece una cosa concreta del día y pide protección para el descanso. Deja el teléfono fuera de la cama si puedes.",
      },
    ],
  },
  "lecciones-luz": {
    title: "Las 3 Lecciones de Luz",
    sections: [
      {
        heading: "1. Escuchar",
        body: "La primera lección es hacer silencio. Tu ángel no compite con el ruido. Un minuto de quietud ya es una forma de sintonía.",
      },
      {
        heading: "2. Proteger la paz",
        body: "La segunda lección es cuidar lo que entra en tu atención. La protección empieza por elegir palabras, descanso y compañía que no te dispersen.",
      },
      {
        heading: "3. Agradecer",
        body: "La tercera lección es nombrar lo que ya está dado. La gratitud no niega las dificultades; ordena el corazón para ver con más claridad.",
      },
    ],
  },
  "codigo-abundancia": {
    title: "El Código de la Abundancia",
    sections: [
      {
        heading: "Qué es este código",
        body: "Aquí abundancia significa gratitud, orden interior y cuidado de lo que ya tienes. Este texto no promete dinero, ingresos, deudas resueltas ni ningún resultado financiero.",
      },
      {
        heading: "Práctica",
        body: "Cada mañana, nombra tres cosas suficientes: un techo, un vínculo, una capacidad. Luego haz una acción pequeña y ordenada, como responder un mensaje pendiente o preparar un espacio de oración.",
      },
      {
        heading: "Cierre",
        body: "Di: recibo con gratitud lo que ya está en mis manos, y pido sabiduría para cuidarlo. La paz no depende de una cifra.",
      },
    ],
  },
  "codice-oraciones": {
    title: "El Códice de las Oraciones Inquebrantables",
    sections: [
      {
        heading: "Oración de la mañana",
        body: "Ángel de la guarda, acompaña mis pasos de hoy. Dame claridad para elegir con paz y valor para hacer lo que es justo.",
      },
      {
        heading: "Oración del hogar",
        body: "Que esta casa sea un lugar de descanso. Guarda las puertas, suaviza las palabras y sostén a quienes viven aquí.",
      },
      {
        heading: "Oración de la noche",
        body: "Suelto lo que no pude resolver hoy. Cubre mi sueño y ayúdame a despertar con el corazón más ligero.",
      },
      {
        heading: "Oración en la dificultad",
        body: "Cuando no vea el camino, recuérdame que no camino solo. Dame paciencia y una señal quieta de esperanza.",
      },
    ],
  },
  "angelologia-practica": {
    title: "Guía Completa de Angelología Práctica",
    sections: [
      {
        heading: "Los coros",
        body: "La tradición presenta nueve coros: serafines, querubines, tronos, dominaciones, potestades, virtudes, principados, arcángeles y ángeles. Tu ángel de la guarda pertenece a uno de ellos según el calendario de los 72 nombres.",
      },
      {
        heading: "Cómo practicar",
        body: "Aprende el nombre de tu ángel, su virtud y una oración breve. Repítela al empezar y al cerrar el día. Observa coincidencias como invitaciones a reflexionar, no como órdenes.",
      },
      {
        heading: "Límite",
        body: "Esta guía es espiritual y simbólica. No sustituye acompañamiento profesional ni promete milagros materiales.",
      },
    ],
  },
  "traductor-numeros": {
    title: "El Traductor de Números Divinos",
    sections: [
      {
        heading: "Cómo usar esta guía",
        body: "Si ves un número repetido, detente y pregunta qué necesita tu atención. El número no predice el futuro ni garantiza un resultado.",
      },
      { heading: "11:11", body: "Invitación a alinear pensamiento y oración. Haz una pausa y nombra una intención limpia." },
      { heading: "222", body: "Invitación a la paciencia y a cuidar un vínculo con más escucha." },
      { heading: "333", body: "Invitación a pedir guía y a hablar con más verdad y amabilidad." },
      { heading: "444", body: "Invitación a volver a lo básico: descanso, orden y un paso fiel." },
      { heading: "555", body: "Invitación a aceptar un cambio sin prisa y sin miedo." },
      { heading: "777", body: "Invitación a agradecer y a estudiar con más profundidad lo que ya sabes." },
      { heading: "888", body: "Invitación a cuidar tus recursos con sabiduría, sin ansiedad ni promesas de ganancia." },
      { heading: "999", body: "Invitación a cerrar un ciclo con perdón y a preparar un comienzo más claro." },
    ],
  },
  "tarot-angeles": {
    title: "Guía del Tarot de los Ángeles",
    sections: [
      {
        heading: "Para qué sirve",
        body: "Esta guía usa símbolos angelicales como espejo de reflexión ante una decisión. No predice el futuro, no diagnostica y no sustituye consejo profesional.",
      },
      {
        heading: "Tirada de tres luces",
        body: "Escribe tu pregunta. Luego contempla tres palabras: lo que ya sabes, lo que necesitas soltar y el siguiente paso amable. Deja que el nombre de tu ángel acompañe cada palabra.",
      },
      {
        heading: "Cartas de virtud",
        body: "Elige en silencio una virtud: claridad, paciencia, valor, gratitud o protección. Pregunta cómo se vería esa virtud en la decisión de hoy.",
      },
      {
        heading: "Cierre",
        body: "Agradece, anota una acción pequeña y deja la pregunta en oración. Si la decisión afecta salud, dinero o asuntos legales, busca también consejo cualificado.",
      },
    ],
  },
};
