import type { PersonalReading } from "@/lib/angel/profile";
import { ANGELES_TWENTY_WORDS } from "@/lib/angeles/reading";

export interface AngelesMapPage {
  kicker: string;
  title: string;
  paragraphs: string[];
}

const SIGNALS: Array<{ sign: string; meaning: string }> = [
  { sign: "11:11", meaning: "Pausa y alinea pensamiento con una oración breve." },
  { sign: "12:12", meaning: "Revisa si tu día está pidiendo más orden y menos prisa." },
  { sign: "222", meaning: "Escucha un vínculo con más paciencia." },
  { sign: "333", meaning: "Pide guía y habla con más verdad y amabilidad." },
  { sign: "444", meaning: "Vuelve a lo básico: descanso, orden y un paso fiel." },
  { sign: "555", meaning: "Acepta un cambio sin prisa y sin miedo." },
  { sign: "717", meaning: "Estudia con calma lo que ya empezaste." },
  { sign: "777", meaning: "Agradece y profundiza en una práctica sencilla." },
  { sign: "808", meaning: "Cuida tus recursos con sabiduría, sin ansiedad." },
  { sign: "888", meaning: "Ordena lo que ya tienes. Esto no promete ganancia." },
  { sign: "919", meaning: "Cierra una conversación pendiente con respeto." },
  { sign: "999", meaning: "Suelta un ciclo con perdón y prepara un comienzo más claro." },
  { sign: "000", meaning: "Vuelve al silencio antes de decidir." },
  { sign: "Una pluma", meaning: "Recíbela como invitación a orar, no como orden." },
  { sign: "Un sueño repetido", meaning: "Anótalo al despertar y pregunta qué emoción dejó." },
  { sign: "Una canción inesperada", meaning: "Observa la frase que se quedó contigo." },
  { sign: "Un nombre que se repite", meaning: "Pregunta qué cualidad de esa persona necesitas hoy." },
  { sign: "Una puerta que se cierra", meaning: "Puede ser una forma de cuidado. Espera antes de forzar." },
  { sign: "Un retraso", meaning: "Usa la pausa para respirar y revisar tu intención." },
  { sign: "Una coincidencia amable", meaning: "Agradece y da un paso pequeño y concreto." },
];

const STAGE_ONE = [
  "Siéntate un minuto y di tu nombre con suavidad.",
  "Nombra el ruido que más te dispersa hoy.",
  "Respira cuatro tiempos y suelta los hombros.",
  "Lee el ritual de veinte palabras una sola vez.",
  "Escribe una frase que quieras dejar de repetirte.",
  "Bendice el espacio donde vas a orar.",
  "Apaga una notificación antes de empezar el día.",
  "Agradece una cosa que ya sostiene tu vida.",
  "Camina despacio durante tres minutos.",
  "Cierra la etapa anotando qué silencio encontraste.",
];

const STAGE_TWO = [
  "Di el nombre de tu ángel al despertar.",
  "Elige una virtud y practícala en una conversación.",
  "Pide protección para tu casa con palabras sencillas.",
  "Suelta una queja y cámbiala por una petición clara.",
  "Escucha una frecuencia y no hagas otra cosa mientras suena.",
  "Anota una señal sin interpretarla como predicción.",
  "Pide perdón donde haga falta, sin dramatizar.",
  "Ordena un rincón como gesto de paz interior.",
  "Bendice a una persona sin contárselo.",
  "Cierra la etapa con una oración de gratitud.",
];

const STAGE_THREE = [
  "Repite la práctica aunque el día sea ordinario.",
  "Vuelve al mapa cuando aparezca una duda.",
  "Guarda una hora fija para el silencio.",
  "Relee tu Mapa de Resonancia una vez por semana.",
  "Usa el decodificador solo como espejo de reflexión.",
  "Comparte paz, no promesas.",
  "Descansa sin culpa una noche esta semana.",
  "Escribe qué etapa te costó más y por qué.",
  "Renueva la intención sin exigirte un resultado.",
  "Sella el ciclo y vuelve a empezar cuando lo necesites.",
];

function page(kicker: string, title: string, paragraphs: string[]): AngelesMapPage {
  return { kicker, title, paragraphs };
}

export function buildAngelesMapPages(reading: PersonalReading): AngelesMapPage[] {
  const birth = reading.birthDate ?? "fecha no indicada";
  const life = reading.lifePathMeaning
    ? `${reading.lifePath}: ${reading.lifePathMeaning.title}. ${reading.lifePathMeaning.meaning}`
    : "Camino de vida pendiente de fecha de nacimiento.";
  const pages: AngelesMapPage[] = [
    page("Mapa del Ángel de la Guarda", `Preparado para ${reading.firstName}`, [
      "Este mapa es una lectura espiritual y simbólica. Sirve para oración, atención y reflexión.",
      "No promete salud, dinero, protección material ni ningún resultado concreto.",
      `Fecha de nacimiento usada: ${birth}. Signo: ${reading.sign}.`,
    ]),
    page("Cómo usar este mapa", "Lee despacio", [
      "Empieza por el Mapa de Resonancia, sigue con la entidad protectora y usa el Decodificador de Señales Celestiales cuando veas un número o un acontecimiento repetido.",
      "Las tres etapas de reprogramación vibracional son prácticas de atención. No son un tratamiento.",
      "Puedes imprimir el mapa y volver a una página cuando lo necesites.",
    ]),
    page("Mapa de Resonancia", `La vibración de ${reading.firstName}`, [
      `Tu nombre reduce a ${reading.expression}: ${reading.expressionMeaning.title}.`,
      reading.expressionMeaning.meaning,
      "La resonancia aquí significa el tono con el que sueles pensar, hablar y decidir. No es una medida médica.",
    ]),
    page("Mapa de Resonancia", "Impulso interior", [
      `Tu impulso interior se expresa con el número ${reading.soulUrge}.`,
      "Observa qué deseas cuando nadie te mira. Esa observación ya es una forma de calibrar tu atención.",
      "Si el deseo es confuso, vuelve a una respiración lenta antes de actuar.",
    ]),
    page("Mapa de Resonancia", "Presencia visible", [
      `Tu presencia se lee con el número ${reading.personality}.`,
      "La gente suele encontrar primero tu manera de estar, no tu historia completa.",
      "Cuida el tono con el que entras en una habitación y en una conversación.",
    ]),
    page("Mapa de Resonancia", "Camino de vida", [
      life,
      reading.birthday ? `El día de nacimiento aporta el número ${reading.birthday}.` : "Sin día de nacimiento, el mapa se apoya en el nombre y el signo.",
      "Usa estos números como lenguaje de reflexión, no como sentencia.",
    ]),
    page("Mapa de Resonancia", "Bloqueos de atención", [
      ...reading.blocks,
      "Un bloqueo, en este mapa, es un hábito que tapa la escucha. No es un diagnóstico.",
    ]),
    page("Mapa de Resonancia", "Pasos de liberación", [
      ...reading.releaseSteps,
      "Haz un solo paso hoy. La constancia importa más que la intensidad.",
    ]),
    page("Mapa de Resonancia", "Números personales", [
      `Tus números de reflexión son ${reading.luckyNumbers.numbers.join(", ")}.`,
      reading.luckyNumbers.note,
      "Si uno de ellos aparece en el día, detente y ora. No lo uses para apostar.",
    ]),
    page("Mapa de Resonancia", "Año personal 2027", [
      reading.personalYear2027
        ? `Tu año personal 2027 es ${reading.personalYear2027}.`
        : "El año personal se calcula cuando hay fecha de nacimiento.",
      "Un año personal describe un clima de práctica, no un destino cerrado.",
      "Elige una virtud para acompañar el año y revísala cada mes.",
    ]),
    page("Entidad protectora", reading.angel.name, [
      reading.angelSource === "birth-date"
        ? "La identificación usa tu fecha de nacimiento y el calendario de los 72 nombres."
        : "Sin fecha de nacimiento, la identificación usa tu signo.",
      `${reading.angel.name} pertenece al coro de ${reading.angel.choir}.`,
      reading.angel.description,
    ]),
    page("Entidad protectora", "Virtud que acompaña", [
      reading.angel.virtue,
      reading.angel.attribute,
      "Invoca esta virtud cuando el día se vuelva ruidoso. No sustituye una decisión responsable.",
    ]),
    page("Entidad protectora", "Oración de identificación", [
      `${reading.firstName}, di: ${reading.angel.name}, ayúdame a escuchar con paz.`,
      ANGELES_TWENTY_WORDS,
      "Repite la oración por la mañana y antes de dormir.",
    ]),
    page("Entidad protectora", "Fechas de atención", [
      reading.activationDates.length
        ? reading.activationDates.map((date) => `${date.label}: ${date.note}`).join(" ")
        : "Las fechas personales aparecen cuando el mapa tiene fecha de nacimiento.",
      "Una fecha de atención es un recordatorio para orar, no una promesa de acontecimiento.",
      "Anota qué ocurrió en tu interior, no solo lo que ocurrió fuera.",
    ]),
    page("Decodificador de Señales Celestiales", "Cómo leer una señal", [
      "Una señal es un número, un sueño o un acontecimiento que se repite y pide tu atención.",
      "El decodificador ofrece una pregunta de reflexión. No predice el futuro.",
      "Si la señal te asusta, vuelve a la respiración y a una oración sencilla.",
    ]),
  ];

  for (const item of SIGNALS) {
    pages.push(
      page("Decodificador de Señales Celestiales", item.sign, [
        item.meaning,
        `${reading.firstName}, pregunta: ¿qué necesita mi atención ahora, sin miedo y sin prisa?`,
        `Deja que ${reading.angel.name} acompañe esa pregunta en silencio durante un minuto.`,
      ]),
    );
  }

  pages.push(
    page("Tres etapas de reprogramación vibracional", "Qué significa reprogramar", [
      "Aquí reprogramar significa entrenar la atención, la oración y el habla interior.",
      "No es una intervención sobre el cuerpo ni una promesa de cambio externo.",
      "Cada etapa dura diez días de práctica breve.",
    ]),
  );

  STAGE_ONE.forEach((practice, index) => {
    pages.push(
      page("Etapa 1 · Calibrar", `Día ${index + 1}`, [
        practice,
        `Nombre de trabajo: ${reading.expressionMeaning.title}.`,
        "Al terminar, escribe una línea sobre lo que notaste.",
      ]),
    );
  });
  STAGE_TWO.forEach((practice, index) => {
    pages.push(
      page("Etapa 2 · Reactivar", `Día ${index + 11}`, [
        practice,
        `Virtud de ${reading.angel.name}: ${reading.angel.virtue}.`,
        "Si un día se pierde, continúa al siguiente sin castigarte.",
      ]),
    );
  });
  STAGE_THREE.forEach((practice, index) => {
    pages.push(
      page("Etapa 3 · Sostener", `Día ${index + 21}`, [
        practice,
        ANGELES_TWENTY_WORDS,
        "Cierra el día agradeciendo una cosa concreta.",
      ]),
    );
  });

  for (let day = 1; day <= 24; day += 1) {
    pages.push(
      page("Diario del mapa", `Página de práctica ${day}`, [
        `${reading.firstName}, hoy puedes anotar una señal, una oración y una acción amable.`,
        `Ángel de referencia: ${reading.angel.name}. Número de resonancia: ${reading.expression}.`,
        "Este diario no evalúa tu progreso espiritual. Solo te ayuda a recordar lo que viviste.",
      ]),
    );
  }

  pages.push(
    page("Cierre", "Vuelve cuando lo necesites", [
      "El mapa no se termina. Se consulta.",
      "Si una página te inquieta, déjala y vuelve al silencio.",
      "Solo para fines espirituales, inspiradores y de entretenimiento. Los resultados no están garantizados.",
    ]),
  );

  return pages;
}
