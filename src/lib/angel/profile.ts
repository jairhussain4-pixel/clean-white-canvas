import {
  computeProfile,
  quizFromBuyer,
  type ComputedProfile,
  type QuizProfileInput,
} from "@/lib/angel/personalization";

export interface PersonInput {
  firstName: string;
  sign?: string | undefined;
  birthDate?: string | undefined;
  signo?: number | undefined;
  civil?: string | undefined;
  desafio?: string | undefined;
  sexo?: string | undefined;
}

export interface ActivationDate {
  iso: string;
  label: string;
  note: string;
}

export interface LuckyNumbers {
  numbers: number[];
  note: string;
}

export interface PersonalReading {
  firstName: string;
  sign: string;
  birthDate: string | null;
  angel: {
    name: string;
    attribute: string;
    description: string;
    id: number;
    choir: string;
    virtue: string;
  };
  angelSource: "birth-date" | "sign";
  expression: number;
  expressionMeaning: { title: string; meaning: string };
  soulUrge: number;
  personality: number;
  lifePath: number | null;
  lifePathMeaning: { title: string; meaning: string } | null;
  birthday: number | null;
  personalYear2027: number | null;
  blocks: string[];
  releaseSteps: string[];
  activationDates: ActivationDate[];
  luckyNumbers: LuckyNumbers;
  profile: ComputedProfile;
}

export function profileFromPerson(input: PersonInput): ComputedProfile {
  const quiz: QuizProfileInput = quizFromBuyer({
    firstName: input.firstName,
    ...(input.sign ? { sign: input.sign } : {}),
    ...(input.birthDate ? { birthDate: input.birthDate } : {}),
    ...(input.signo !== undefined ? { signo: input.signo } : {}),
  });
  if (input.civil) {
    quiz.civil = input.civil;
  }
  if (input.desafio) {
    quiz.desafio = input.desafio;
  }
  if (input.sexo) {
    quiz.sexo = input.sexo;
  }
  return computeProfile(quiz);
}

export function buildReading(input: PersonInput): PersonalReading {
  const profile = profileFromPerson(input);
  const birthDate =
    input.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(input.birthDate) ? input.birthDate : null;
  return {
    firstName: profile.firstName,
    sign: profile.zodiac.name,
    birthDate,
    angel: {
      name: profile.angel.name,
      attribute: profile.angel.virtue,
      description: `${profile.angel.meaning}. ${profile.angel.theme}`,
      id: profile.angel.id,
      choir: profile.angel.choir,
      virtue: profile.angel.virtue,
    },
    angelSource: birthDate ? "birth-date" : "sign",
    expression: profile.expressionNumber,
    expressionMeaning: {
      title: profile.expressionMeaning.archetype,
      meaning: profile.expressionMeaning.coreGift,
    },
    soulUrge: profile.soulUrgeNumber,
    personality: profile.personalityNumber,
    lifePath: profile.lifePathNumber,
    lifePathMeaning: {
      title: profile.lifePathMeaning.archetype,
      meaning: profile.lifePathMeaning.coreGift,
    },
    birthday: profile.birthdayNumber,
    personalYear2027: profile.personalYear2027,
    blocks: [profile.expressionMeaning.vibrationalBlock, profile.zodiac.shadowBlock],
    releaseSteps: [
      profile.expressionMeaning.releasePractice,
      profile.zodiac.tuningTip,
      profile.twentyWordScript.fullText,
    ],
    activationDates: profile.synchronyDates.map((date) => ({
      iso: date.iso,
      label: date.label,
      note: date.guidance,
    })),
    luckyNumbers: {
      numbers: profile.luckyNumbers.map((item) => item.number),
      note: "These are personally meaningful reflection numbers. They do not predict or guarantee gambling, lottery, or financial outcomes.",
    },
    profile,
  };
}

export function birthDateFromQuiz(parts: {
  ano?: number;
  mes?: number;
  dia?: number;
}): string | undefined {
  if (parts.ano == null || parts.mes == null || parts.dia == null) {
    return undefined;
  }
  const month = String(parts.mes + 1).padStart(2, "0");
  const day = String(parts.dia).padStart(2, "0");
  return `${parts.ano}-${month}-${day}`;
}

export { computeProfile, quizFromBuyer };
