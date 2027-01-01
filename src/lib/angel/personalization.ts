import angelsData from "@/lib/angel/data/angels.json";
import numerologyData from "@/lib/angel/data/numerology.json";
import zodiacData from "@/lib/angel/data/zodiac.json";

export interface AngelRecord {
  id: number;
  name: string;
  meaning: string;
  choir: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  dateRange: string;
  virtue: string;
  color: string;
  theme: string;
}

export interface NumberMeaning {
  archetype: string;
  frequencyTitle: string;
  coreGift: string;
  vibrationalBlock: string;
  releasePractice: string;
  personalYear2027: string;
  luckyKeywords: string[];
}

export interface ZodiacSign {
  index: number;
  name: string;
  glyph: string;
  dates: string;
  element: string;
  fallbackAngelId: number;
  spiritualGift: string;
  traits: string[];
  shadowBlock: string;
  tuningTip: string;
}

export interface QuizProfileInput {
  nome?: string;
  signo?: number;
  dia?: number;
  mes?: number;
  birthMonth?: number;
  ano?: number;
  civil?: string;
  desafio?: string;
  sexo?: string;
  email?: string;
}

export interface SynchronyDate {
  iso: string;
  formatted: string;
  month: number;
  day: number;
  label: string;
  guidance: string;
}

export interface LuckyNumber {
  label: string;
  number: number;
  meaning: string;
}

export interface PersonalMonth {
  month: number;
  monthName: string;
  personalMonthNumber: number;
  archetype: string;
  theme: string;
  practice: string;
  isAngelRegencyMonth: boolean;
  synchronyPeaks: SynchronyDate[];
}

export interface ComputedProfile {
  firstName: string;
  normalizedName: string;
  birthDateFormatted: string;
  birthMonth: number;
  birthDay: number;
  birthYear: number;
  birthDateApproximate: boolean;
  civil: string;
  relationshipContext: string;
  desafio: string;
  challengeInfo: { title: string; reflection: string; affirmation: string };
  sexo: string;
  zodiac: ZodiacSign;
  angel: AngelRecord;
  tradition: string;
  letterBreakdown: Array<{ letter: string; value: number; isVowel: boolean }>;
  initialLetter: string;
  initialValue: number;
  expressionNumber: number;
  expressionMeaning: NumberMeaning;
  soulUrgeNumber: number;
  soulUrgeMeaning: NumberMeaning;
  personalityNumber: number;
  personalityMeaning: NumberMeaning;
  lifePathNumber: number;
  lifePathMeaning: NumberMeaning;
  birthdayNumber: number;
  personalYear2027: number;
  personalYearMeaning: NumberMeaning;
  twentyWordScript: { title: string; words: string[]; fullText: string; note: string };
  synchronyDates: SynchronyDate[];
  luckyNumbers: LuckyNumber[];
  angelSignNumber: string;
  personalMonths2027: PersonalMonth[];
}

const LETTER_MAP = numerologyData.letterMap as Record<string, number>;
const VOWELS = new Set(numerologyData.vowels);
const MASTER_NUMBERS = new Set(numerologyData.masterNumbers);
const MEANINGS = numerologyData.meanings as Record<string, NumberMeaning>;
const ANGELS = angelsData.angels as AngelRecord[];
const FALLBACK = angelsData.zodiacFallbackAngelId as Record<string, number>;
const SIGNS = zodiacData.signs as ZodiacSign[];
const CHALLENGES = zodiacData.challenges as Record<
  string,
  { title: string; reflection: string; affirmation: string }
>;
const RELATIONSHIPS = zodiacData.relationshipContext as Record<string, string>;

const MONTH_NAMES = [
  "",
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
];
const DAYS_IN_2027 = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function reduceNumber(n: number, keepMaster = true): number {
  let v = Math.abs(Math.trunc(n));
  while (v > 9 && !(keepMaster && MASTER_NUMBERS.has(v))) {
    v = String(v)
      .split("")
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return v || 1;
}

export function digitSum(n: number): number {
  return String(Math.abs(Math.trunc(n)))
    .split("")
    .reduce((acc, d) => acc + Number(d), 0);
}

export function normalizeName(name: string): string {
  return (name || "")
    .trim()
    .normalize("NFKD")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
}

export function getAngel(
  birthMonth: number | null | undefined,
  birthDay: number | null | undefined,
  signoIndex = 0,
): AngelRecord {
  if (birthMonth && birthDay) {
    const mmdd = Number(birthMonth) * 100 + Number(birthDay);
    for (const angel of ANGELS) {
      const start = angel.startMonth * 100 + angel.startDay;
      const end = angel.endMonth * 100 + angel.endDay;
      if (start <= mmdd && mmdd <= end) {
        return angel;
      }
    }
  }
  const fallbackId = FALLBACK[String(signoIndex)] ?? 1;
  return ANGELS.find((angel) => angel.id === fallbackId) ?? ANGELS[0]!;
}

export function getZodiac(signoIndex: number): ZodiacSign {
  const idx = Math.max(0, Math.min(11, Math.trunc(signoIndex)));
  return SIGNS[idx] ?? SIGNS[0]!;
}

function meaningFor(value: number): NumberMeaning {
  return MEANINGS[String(value)] ?? MEANINGS["1"]!;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function computeProfile(quiz: QuizProfileInput): ComputedProfile {
  const firstName = (quiz.nome || "Beloved Seeker").trim();
  const letters = normalizeName(firstName) || "LIGHT";
  const signoIndex = Number(quiz.signo ?? 0);
  const hasBirthDay = quiz.dia != null;
  const hasBirthMonth = quiz.birthMonth != null || quiz.mes != null;
  const hasBirthYear = quiz.ano != null;
  const birthDay = Number(quiz.dia ?? 15);
  const birthMonth = quiz.birthMonth != null ? Number(quiz.birthMonth) : Number(quiz.mes ?? 0) + 1;
  const birthYear = Number(quiz.ano ?? 1980);
  const civil = quiz.civil || "Single";
  const desafio = quiz.desafio || "Happiness";
  const sexo = quiz.sexo || "Female";

  const zodiac = getZodiac(signoIndex);
  const angel = getAngel(
    hasBirthMonth ? birthMonth : null,
    hasBirthDay ? birthDay : null,
    signoIndex,
  );

  const letterBreakdown = [...letters].map((letter) => ({
    letter,
    value: LETTER_MAP[letter] ?? 0,
    isVowel: VOWELS.has(letter),
  }));
  const totalSum = letterBreakdown.reduce((sum, item) => sum + item.value, 0);
  const vowelSum = letterBreakdown
    .filter((item) => item.isVowel)
    .reduce((sum, item) => sum + item.value, 0);
  const consonantSum = letterBreakdown
    .filter((item) => !item.isVowel)
    .reduce((sum, item) => sum + item.value, 0);

  const expressionNumber = reduceNumber(totalSum, true);
  const soulUrgeNumber = vowelSum > 0 ? reduceNumber(vowelSum, true) : expressionNumber;
  const personalityNumber = consonantSum > 0 ? reduceNumber(consonantSum, true) : expressionNumber;
  const initialLetter = letters[0] ?? "L";
  const initialValue = LETTER_MAP[initialLetter] ?? 0;

  const lifePathNumber = reduceNumber(
    digitSum(birthMonth) + digitSum(birthDay) + digitSum(birthYear),
    true,
  );
  const birthdayNumber = reduceNumber(birthDay, true);
  const personalYear2027 = reduceNumber(birthMonth + birthDay + 2 + 0 + 2 + 7, true);

  const p1Month = angel.startMonth;
  const p1Day = Math.min(angel.startDay + 2, DAYS_IN_2027[p1Month] ?? 28);

  let p2Month = ((expressionNumber + birthMonth) % 12) + 1;
  if (p2Month === p1Month) {
    p2Month = ((p2Month + 2) % 12) + 1;
  }
  const p2Day = Math.min(
    ((expressionNumber * 3 + soulUrgeNumber * 2 + birthDay) % 27) + 1,
    DAYS_IN_2027[p2Month] ?? 28,
  );

  let p3Month = ((lifePathNumber + personalYear2027 + 7) % 12) + 1;
  while (p3Month === p1Month || p3Month === p2Month) {
    p3Month = (p3Month % 12) + 1;
  }
  const p3Day = Math.min(
    ((angel.id + lifePathNumber * 2 + birthDay) % 27) + 1,
    DAYS_IN_2027[p3Month] ?? 28,
  );

  const rawPeaks = [
    { month: p1Month, day: p1Day },
    { month: p2Month, day: p2Day },
    { month: p3Month, day: p3Day },
  ].sort((a, b) => a.month - b.month || a.day - b.day);

  const peakMeta = [
    [
      "First Peak — Awakening & Release",
      "A quiet day to release lingering mental static, revisit the 20-Word Sacred Alignment Script, and set a peaceful intention.",
    ],
    [
      "Second Peak — Alignment & Clarity",
      "A centered day for discernment, gratitude journaling, and noticing subtle synchronicities around your decisions.",
    ],
    [
      "Third Peak — Gratitude & Harvest",
      "A reflective day to count blessings, honor how far you have walked in 2027, and dedicate the next chapter in peace.",
    ],
  ] as const;

  const synchronyDates: SynchronyDate[] = rawPeaks.map((peak, idx) => ({
    iso: `2027-${pad(peak.month)}-${pad(peak.day)}`,
    formatted: `${MONTH_NAMES[peak.month]} ${peak.day}, 2027`,
    month: peak.month,
    day: peak.day,
    label: peakMeta[idx]?.[0] ?? "Peak",
    guidance: peakMeta[idx]?.[1] ?? "",
  }));

  const candidates: Array<[string, number, string]> = [
    [
      "Name Frequency Number",
      expressionNumber,
      "Derived from the complete Pythagorean vibration of your first name.",
    ],
    [
      "Life Path Number",
      lifePathNumber,
      "Derived from your full birth date—your lifelong spiritual rhythm.",
    ],
    [
      "Heart's Desire Number",
      soulUrgeNumber,
      "Derived from the vowels of your name—what brings your spirit quiet joy.",
    ],
    [
      "Guardian Angel Index",
      angel.id,
      `Your Angel ${angel.name}'s sacred position among the 72 Shem HaMephorash angels.`,
    ],
    [
      "Birth Day Resonance",
      birthDay,
      "The day of the month you entered the world—your personal anchor number.",
    ],
  ];
  const used = new Set(candidates.map((item) => item[1]));
  let harmonyNum = ((expressionNumber * 7 + lifePathNumber * 5 + angel.id) % 59) + 1;
  while (used.has(harmonyNum)) {
    harmonyNum = (harmonyNum % 59) + 1;
  }
  candidates.push([
    "2027 Harmony Number",
    harmonyNum,
    "Your unique 2027 reflection number combining your name, path, and angel.",
  ]);

  const angelSignPool = ["111", "222", "333", "444", "555", "777", "888", "999"];
  const angelSignNumber =
    angelSignPool[(expressionNumber + angel.id) % angelSignPool.length] ?? "111";

  const personalMonths2027: PersonalMonth[] = [];
  for (let month = 1; month <= 12; month++) {
    const personalMonthNumber = reduceNumber(personalYear2027 + month, true);
    const info = meaningFor(personalMonthNumber);
    personalMonths2027.push({
      month,
      monthName: MONTH_NAMES[month] ?? "",
      personalMonthNumber,
      archetype: info.archetype,
      theme: info.frequencyTitle,
      practice: info.releasePractice,
      isAngelRegencyMonth: month === angel.startMonth || month === angel.endMonth,
      synchronyPeaks: synchronyDates.filter((peak) => peak.month === month),
    });
  }

  return {
    firstName,
    normalizedName: letters,
    birthDateFormatted: `${MONTH_NAMES[birthMonth]} ${birthDay}, ${birthYear}`,
    birthMonth,
    birthDay,
    birthYear,
    birthDateApproximate: !(hasBirthDay && hasBirthMonth && hasBirthYear),
    civil,
    relationshipContext: RELATIONSHIPS[civil] ?? "as you walk through this season of life",
    desafio,
    challengeInfo: CHALLENGES[desafio] ?? CHALLENGES["Happiness"]!,
    sexo,
    zodiac,
    angel,
    tradition: angelsData.tradition,
    letterBreakdown,
    initialLetter,
    initialValue,
    expressionNumber,
    expressionMeaning: meaningFor(expressionNumber),
    soulUrgeNumber,
    soulUrgeMeaning: meaningFor(soulUrgeNumber),
    personalityNumber,
    personalityMeaning: meaningFor(personalityNumber),
    lifePathNumber,
    lifePathMeaning: meaningFor(lifePathNumber),
    birthdayNumber,
    personalYear2027,
    personalYearMeaning: meaningFor(personalYear2027),
    twentyWordScript: numerologyData.twentyWordScript,
    synchronyDates,
    luckyNumbers: candidates.map(([label, number, meaning]) => ({ label, number, meaning })),
    angelSignNumber,
    personalMonths2027,
  };
}

export function quizFromBuyer(input: {
  firstName?: string;
  sign?: string;
  birthDate?: string;
  signo?: number;
}): QuizProfileInput {
  const signIndex =
    input.signo ??
    SIGNS.find((sign) => sign.name.toLowerCase() === (input.sign ?? "").toLowerCase())?.index ??
    0;
  const match = input.birthDate ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.birthDate) : null;
  return {
    ...(input.firstName ? { nome: input.firstName } : {}),
    signo: signIndex,
    ...(match
      ? {
          ano: Number(match[1]),
          birthMonth: Number(match[2]),
          dia: Number(match[3]),
        }
      : {}),
  };
}
