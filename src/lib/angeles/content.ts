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
  "ritual-activacion": {
    title: "Ritual de Activación del Decodificador Divino",
    sections: [
      {
        heading: "Para qué es este ritual",
        body: "Es una práctica guiada de calibración vibracional y de reactivación de tu resonancia directa. Calibrar, aquí, significa aquietar la atención. Reactivar significa volver a escuchar con intención. No es un tratamiento médico y no promete resultados materiales.",
      },
      {
        heading: "Preparación",
        body: "Siéntate con la espalda cómoda. Baja la luz si puedes. Di tu nombre una vez, despacio. Luego di el nombre de tu ángel. Deja el teléfono fuera de la mano.",
      },
      {
        heading: "Calibración",
        body: "Respira cuatro tiempos al entrar y seis al salir, durante dos minutos. Si la mente se va, vuelve al aire sin corregirte con dureza. Esta es la calibración: menos ruido, más escucha.",
      },
      {
        heading: "Reactivación",
        body: "Di: suelto el ruido y vuelvo a mi resonancia directa. Luego permanece un minuto en silencio. Si aparece una imagen o una palabra amable, anótala. No la conviertas en una orden.",
      },
      {
        heading: "Audio",
        body: "Pulsa reproducir en el audio de esta página y no hagas otra cosa mientras suena. El audio hablado sigue en inglés hasta que exista la grabación en español. El texto de arriba es la guía en español.",
      },
      {
        heading: "Cierre",
        body: "Agradece, bebe agua y vuelve al día con un solo paso concreto. Puedes repetir el ritual cuando lo necesites.",
      },
    ],
  },
  "codigo-oraciones": {
    title: "Código de las Oraciones Inquebrantables",
    sections: [
      {
        heading: "Cómo usar este código",
        body: "Elige una oración y dila despacio. La constancia importa más que la emoción del momento. Estas oraciones piden paz, claridad y amparo. No prometen sanar ni resolver dinero.",
      },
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
      {
        heading: "Oración de gratitud",
        body: "Gracias por lo que ya sostiene mi vida. Enséñame a cuidar lo recibido y a no despreciar lo pequeño.",
      },
      {
        heading: "Oración de perdón",
        body: "Donde haya dureza, dame un corazón más limpio. Ayúdame a pedir perdón y a soltar lo que ya no puedo cambiar.",
      },
      {
        heading: "Oración de claridad",
        body: "Ordena mis pensamientos. Que yo pueda ver el siguiente paso amable y dejar el resto en oración.",
      },
    ],
  },
  "guia-angelologia": {
    title: "Guía Completa de Angelología",
    sections: [
      {
        heading: "Qué estudia esta guía",
        body: "La angelología, en esta app, es el estudio simbólico de los ángeles como compañía espiritual. No es una ciencia médica ni una promesa de intervención material.",
      },
      {
        heading: "Los nueve coros",
        body: "La tradición presenta serafines, querubines, tronos, dominaciones, potestades, virtudes, principados, arcángeles y ángeles. Tu ángel de la guarda pertenece a uno de ellos según el calendario de los 72 nombres.",
      },
      {
        heading: "Los 72 nombres",
        body: "Cada nombre se asocia a un tramo del año y a una virtud. El mapa identifica el tuyo con la fecha de nacimiento cuando esa fecha está disponible.",
      },
      {
        heading: "Virtud y práctica",
        body: "Aprende el nombre, la virtud y una oración breve. Repítela al empezar y al cerrar el día. La virtud se practica en una acción pequeña, no solo se recita.",
      },
      {
        heading: "Señales",
        body: "Una coincidencia puede invitarte a reflexionar. No la trates como una orden ni como una predicción.",
      },
      {
        heading: "Límite",
        body: "Esta guía es espiritual y simbólica. No sustituye acompañamiento profesional ni promete milagros.",
      },
    ],
  },
  "guia-numeros": {
    title: "Guía Completa de Números Divinos",
    sections: [
      {
        heading: "Cómo usar esta guía",
        body: "Si ves un número repetido, detente y pregunta qué necesita tu atención. El número no predice el futuro ni garantiza un resultado.",
      },
      { heading: "11:11", body: "Invitación a alinear pensamiento y oración. Haz una pausa y nombra una intención limpia." },
      { heading: "12:12", body: "Invitación a ordenar el día y a bajar la prisa." },
      { heading: "222", body: "Invitación a la paciencia y a cuidar un vínculo con más escucha." },
      { heading: "333", body: "Invitación a pedir guía y a hablar con más verdad y amabilidad." },
      { heading: "444", body: "Invitación a volver a lo básico: descanso, orden y un paso fiel." },
      { heading: "555", body: "Invitación a aceptar un cambio sin prisa y sin miedo." },
      { heading: "777", body: "Invitación a agradecer y a estudiar con más profundidad lo que ya sabes." },
      { heading: "888", body: "Invitación a cuidar tus recursos con sabiduría, sin ansiedad ni promesas de ganancia." },
      { heading: "999", body: "Invitación a cerrar un ciclo con perdón y a preparar un comienzo más claro." },
      { heading: "000", body: "Invitación a volver al silencio antes de decidir." },
      {
        heading: "Acontecimientos",
        body: "Un sueño, un retraso o un nombre repetido también pueden leerse así: anota el hecho, nombra la emoción y elige una oración. No busques en ello una garantía.",
      },
    ],
  },
  "guia-tarot": {
    title: "Guía Completa del Tarot de los Ángeles",
    sections: [
      {
        heading: "Para qué sirve",
        body: "Esta guía usa símbolos angelicales como espejo de reflexión ante una decisión. No predice el futuro, no diagnostica y no sustituye consejo profesional.",
      },
      {
        heading: "Preparar la pregunta",
        body: "Escribe una pregunta concreta y amable. Evita preguntas que pidan una sentencia sobre salud, dinero o el destino de otra persona.",
      },
      {
        heading: "Tirada de tres luces",
        body: "Contempla tres palabras: lo que ya sabes, lo que necesitas soltar y el siguiente paso amable. Deja que el nombre de tu ángel acompañe cada palabra.",
      },
      {
        heading: "Cartas de virtud",
        body: "Elige en silencio una virtud: claridad, paciencia, valor, gratitud o protección. Pregunta cómo se vería esa virtud en la decisión de hoy.",
      },
      {
        heading: "Tirada del día",
        body: "Por la mañana, elige una virtud. Por la noche, escribe si la practicaste en un gesto pequeño. Eso basta.",
      },
      {
        heading: "Cierre",
        body: "Agradece, anota una acción pequeña y deja la pregunta en oración. Si la decisión afecta salud, dinero o asuntos legales, busca también consejo cualificado.",
      },
    ],
  },
  "ritual-matutino": {
    title: "Ritual Matutino de Sincronía",
    sections: [
      {
        heading: "Duración",
        body: "Cinco minutos. Hazlo antes de mirar mensajes si puedes. La sincronía aquí significa empezar el día alineado con una intención de paz.",
      },
      {
        heading: "1. Silencio",
        body: "Siéntate y respira tres veces. No pidas nada todavía.",
      },
      {
        heading: "2. Nombre",
        body: "Di el nombre de tu ángel y tu propio nombre con suavidad.",
      },
      {
        heading: "3. Gratitud",
        body: "Nombra una cosa concreta que ya está dada.",
      },
      {
        heading: "4. Intención",
        body: "Elige una virtud para el día: claridad, paciencia, valor, gratitud o protección.",
      },
      {
        heading: "5. Cierre",
        body: "Di: que este día encuentre mi atención disponible. Luego empieza la primera tarea.",
      },
    ],
  },
};
