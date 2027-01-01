export type QuizLang = "en" | "fr";

export interface QuizAnswers {
  signo?: number;
  dia?: number;
  mes?: number;
  decada?: number;
  ano?: number;
  civil?: string;
  desafio?: string;
  desafio_i?: number;
  sexo?: string;
  sexo_i?: number;
  nome?: string;
  email?: string;
}

export interface QuizCopy {
  htmlLang: string;
  title: string;
  alerta: string;
  h1: string;
  sub: string;
  passo: (n: number) => string;
  volver: string;
  priv_b: string;
  priv: string;
  contador: string;
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  q6: string;
  q7: string;
  q8: string;
  placeholder: string;
  cta: string;
  signos: readonly string[];
  meses: readonly string[];
  civil: readonly string[];
  desafio: readonly string[];
  sexo: readonly string[];
  carga: string;
  vsl_h2: string;
  ouvir: string;
  vsl_pie: string;
  muro_p_prefix: string;
  muro_p_b1: string;
  muro_p_mid: string;
  muro_p_b2: string;
  muro_p_suffix: string;
  muro_h3: string;
  muro_ph: string;
  muro_cta: string;
  vsl2_h2: string;
  vsl2_pie: string;
  oferta_cta: string;
  oferta_pie: string;
  reten_h4: string;
  reten_p: string;
  reten_cta: string;
  footer_disclaimer: string;
  checkout_not_configured: string;
}

/** Set your own checkout URL here when ready (original competitor URL removed). */
export const CHECKOUT_URL = "";

export const DEFAULT_LANG: QuizLang = "en";

export const VSL_TIMINGS: Record<QuizLang, { muroSeconds: number; ctaSeconds: number }> = {
  fr: { muroSeconds: 294, ctaSeconds: 291 },
  en: { muroSeconds: 306, ctaSeconds: 264 },
};

export const ZODIAC_GLYPHS: readonly string[] = [
  "♈︎",
  "♉︎",
  "♊︎",
  "♋︎",
  "♌︎",
  "♍︎",
  "♎︎",
  "♏︎",
  "♐︎",
  "♑︎",
  "♒︎",
  "♓︎",
];

/** [startMonth(0-11), startDay, endMonth(0-11), endDay] */
export const ZODIAC_RANGES: readonly [number, number, number, number][] = [
  [2, 21, 3, 19],
  [3, 20, 4, 20],
  [4, 21, 5, 20],
  [5, 21, 6, 22],
  [6, 23, 7, 22],
  [7, 23, 8, 22],
  [8, 23, 9, 22],
  [9, 23, 10, 21],
  [10, 22, 11, 21],
  [11, 22, 0, 19],
  [0, 20, 1, 18],
  [1, 19, 2, 20],
];

export const DAYS_IN_MONTH: readonly number[] = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const DECADES: readonly number[] = [
  1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010,
];

export const QUIZ_COPY: Record<QuizLang, QuizCopy> = {
  fr: {
    htmlLang: "fr",
    title: "Test de l'Ange Gardien",
    alerta: "ALERTE VIBRATOIRE",
    h1: "Votre Ange essaie de vous parler, mais votre radio est éteinte\u00A0?",
    sub: "Ce test de 30 secondes vous révèle votre Ange Gardien et vous met sur sa fréquence",
    passo: (n) => `Étape ${n} sur 8`,
    volver: "‹ Retour",
    priv_b: "Confidentialité garantie :",
    priv: "Vos réponses sont 100\u00A0% anonymes et confidentielles.",
    contador: "Des millions de personnes prient leur ange gardien. Peu connaissent son nom.",
    q1: "Cliquez sur VOTRE SIGNE",
    q2: "Quel est votre jour de naissance\u00A0?",
    q3: "EN QUELLE DÉCENNIE ÊTES-VOUS NÉ(E)\u00A0?",
    q4: "EN QUELLE ANNÉE ÊTES-VOUS NÉ(E)\u00A0?",
    q5: "QUELLE EST VOTRE SITUATION AMOUREUSE\u00A0?",
    q6: "QUEL EST LE PLUS GRAND DÉFI DE VOTRE VIE EN CE MOMENT\u00A0?",
    q7: "QUEL EST VOTRE SEXE\u00A0?",
    q8: "QUEL EST VOTRE PRÉNOM\u00A0?",
    placeholder: "Votre prénom",
    cta: "CLIQUEZ ICI POUR CONTINUER\u00A0!",
    signos: [
      "Bélier",
      "Taureau",
      "Gémeaux",
      "Cancer",
      "Lion",
      "Vierge",
      "Balance",
      "Scorpion",
      "Sagittaire",
      "Capricorne",
      "Verseau",
      "Poissons",
    ],
    meses: [
      "Janvier",
      "Février",
      "Mars",
      "Avril",
      "Mai",
      "Juin",
      "Juillet",
      "Août",
      "Septembre",
      "Octobre",
      "Novembre",
      "Décembre",
    ],
    civil: ["Marié(e)", "En couple", "Fiancé(e)", "Célibataire", "Séparé(e)", "Veuf(ve)"],
    desafio: ["Vie amoureuse", "Finances", "Santé", "Bonheur"],
    sexo: ["Homme", "Femme"],
    carga: "Nous syntonisons votre fréquence…",
    vsl_h2: "{nome}, votre Ange Gardien a un message pour vous",
    ouvir: "🔊 CLIQUEZ POUR ÉCOUTER",
    vsl_pie: "Montez le volume et regardez jusqu'au bout\u00A0: le message est personnel.",
    muro_p_prefix: "Saisissez votre ",
    muro_p_b1: "e-mail",
    muro_p_mid: " pour recevoir le reste de votre ",
    muro_p_b2: "lecture personnalisée",
    muro_p_suffix: "…",
    muro_h3: "Quel est votre e-mail\u00A0?",
    muro_ph: "Saisissez votre e-mail",
    muro_cta: "CLIQUEZ POUR CONTINUER",
    vsl2_h2: "{nome}, voici votre Lecture de Résonance complète",
    vsl2_pie: "Regardez jusqu'au bout\u00A0: les dates d'activation sont dites dans la vidéo.",
    oferta_cta: "JE VEUX MA CARTE DE FRÉQUENCE",
    oferta_pie: "Paiement unique · garantie inconditionnelle de 30 jours",
    reten_h4: "{nome}, attendez",
    reten_p:
      "Votre lecture n’est pas encore terminée. Si vous fermez cette page, vous restez sur la même fréquence.",
    reten_cta: "CONTINUER MA LECTURE",
    footer_disclaimer:
      "À des fins spirituelles et de divertissement. Les résultats ne sont pas garantis. Mathilde Clair est une présentatrice virtuelle créée avec l'intelligence artificielle.",
    checkout_not_configured: "Le lien de paiement n'est pas encore configuré.",
  },
  en: {
    htmlLang: "en",
    title: "Guardian Angel Test",
    alerta: "VIBRATIONAL ALERT",
    h1: "Your Angel is trying to speak, but your radio is switched off?",
    sub: "This 30-second test reveals your Guardian Angel and tunes you in to him",
    passo: (n) => `Step ${n} of 8`,
    volver: "‹ Back",
    priv_b: "Privacy Guaranteed:",
    priv: "Your answers are 100% anonymous and confidential.",
    contador: "Millions of people pray to their guardian angel. Few know the name.",
    q1: "Tap YOUR SIGN",
    q2: "What is your day of birth?",
    q3: "WHAT DECADE WERE YOU BORN IN?",
    q4: "WHAT YEAR WERE YOU BORN IN?",
    q5: "WHAT IS YOUR RELATIONSHIP STATUS?",
    q6: "WHAT IS THE BIGGEST CHALLENGE IN YOUR LIFE RIGHT NOW?",
    q7: "WHAT IS YOUR GENDER?",
    q8: "WHAT IS YOUR FIRST NAME?",
    placeholder: "Your first name",
    cta: "CLICK HERE TO CONTINUE!",
    signos: [
      "Aries",
      "Taurus",
      "Gemini",
      "Cancer",
      "Leo",
      "Virgo",
      "Libra",
      "Scorpio",
      "Sagittarius",
      "Capricorn",
      "Aquarius",
      "Pisces",
    ],
    meses: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    civil: ["Married", "Dating", "Engaged", "Single", "Separated", "Widowed"],
    desafio: ["Love life", "Finances", "Health", "Happiness"],
    sexo: ["Male", "Female"],
    carga: "Tuning your frequency…",
    vsl_h2: "{nome}, your Guardian Angel has a message for you",
    ouvir: "🔊 CLICK TO LISTEN",
    vsl_pie: "Turn the volume up and watch to the end: the message is personal.",
    muro_p_prefix: "Enter your ",
    muro_p_b1: "email",
    muro_p_mid: " to receive the rest of your ",
    muro_p_b2: "personalized reading",
    muro_p_suffix: "…",
    muro_h3: "What is your email?",
    muro_ph: "Enter your email",
    muro_cta: "CLICK TO CONTINUE",
    vsl2_h2: "{nome}, here is your full Resonance Reading",
    vsl2_pie: "Watch to the end: the activation dates are given inside the video.",
    oferta_cta: "I WANT MY FREQUENCY MAP",
    oferta_pie: "One-time payment · unconditional 30-day guarantee",
    reten_h4: "{nome}, wait",
    reten_p:
      "Your reading is not finished yet. If you close this page, you stay on the same frequency.",
    reten_cta: "CONTINUE MY READING",
    footer_disclaimer:
      "For spiritual and entertainment purposes. Results are not guaranteed. Mathilde Clair is a virtual presenter created with artificial intelligence.",
    checkout_not_configured: "Checkout link is not configured yet.",
  },
};
