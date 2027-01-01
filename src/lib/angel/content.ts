import { pickIndex } from "@/lib/angel/hash";
import type { PersonalReading } from "@/lib/angel/profile";

export const BLESSING_MESSAGES: readonly string[] = [
  "Peace is already looking for a quiet place in you. Sit, breathe, and let the next kind thought be enough.",
  "Your angel does not rush you. One honest prayer is a complete offering.",
  "Protection can look like a pause. You are allowed to wait before you answer.",
  "Bless the work of your hands today, even if the day feels ordinary.",
  "A closed door can be a form of care. Ask what this pause is protecting.",
  "Speak your name gently. The vibration of kindness begins in how you address yourself.",
  "Gratitude is a lamp. Light it for one small thing before you ask for more.",
  "You are not late to your own blessing. Begin where your feet are.",
  "If a sign appears, receive it as an invitation to pray, not as a demand to fear.",
  "Let tonight be lighter than this morning. Release what you cannot carry into sleep.",
  "Prosperity of the soul is peace, enough, and a clean conscience.",
  "Ask for guidance, then do the next faithful thing in front of you.",
];

export const DAILY_BLESSINGS: readonly string[] = [
  "May this day keep a quiet corner for prayer.",
  "May your name be spoken with tenderness, starting with you.",
  "May protection look like wisdom in small choices.",
  "May gratitude open a window in a crowded hour.",
  "May you notice one sign and answer it with kindness.",
  "May peace sit with you at the table.",
  "May unfinished worries wait outside while you bless this hour.",
];

export interface JourneyDay {
  day: number;
  title: string;
  prayer: string;
  affirmation: string;
  prompt: string;
}

export const TUNING_JOURNEY: readonly JourneyDay[] = [
  {
    day: 1,
    title: "Open the channel",
    prayer: "Guardian angel, help me become quiet enough to listen.",
    affirmation: "I can begin with one honest breath.",
    prompt: "What noise do you want to set down today?",
  },
  {
    day: 2,
    title: "Speak the name",
    prayer: "Bless the vibration of my name and the life it carries.",
    affirmation: "My name is worthy of gentleness.",
    prompt: "How do you usually speak to yourself, and how could that soften?",
  },
  {
    day: 3,
    title: "Release a block",
    prayer: "Show me one block, and give me courage to loosen it.",
    affirmation: "I can release what no longer protects me.",
    prompt: "Which old habit is ready to be blessed and set down?",
  },
  {
    day: 4,
    title: "Ask for protection",
    prayer: "Stand at the door of this day and keep my heart steady.",
    affirmation: "I am allowed to feel safe while I grow.",
    prompt: "Where do you most want protection: home, work, or rest?",
  },
  {
    day: 5,
    title: "Practice gratitude",
    prayer: "Thank you for the gifts already in my hands.",
    affirmation: "Enough can be a holy word.",
    prompt: "Name three ordinary blessings from this week.",
  },
  {
    day: 6,
    title: "Bless another",
    prayer: "Let my prayer become a kindness someone else can feel.",
    affirmation: "My peace can become a gift.",
    prompt: "Who will you bless today, in words or in a quiet act?",
  },
  {
    day: 7,
    title: "Seal the week",
    prayer: "Seal this week with peace, and keep the channel open.",
    affirmation: "I can return to this practice whenever I need it.",
    prompt: "What will you carry forward from these seven days?",
  },
];

export function dailyBlessing(
  reading: PersonalReading,
  isoDate: string,
): { title: string; body: string } {
  const seed = `${isoDate}|${reading.firstName}|${reading.angel.name}|${reading.expression}`;
  const line = DAILY_BLESSINGS[pickIndex(seed, DAILY_BLESSINGS.length)] ?? DAILY_BLESSINGS[0]!;
  return {
    title: `Blessing for ${reading.firstName}`,
    body: `${reading.firstName}, ${line.charAt(0).toLowerCase()}${line.slice(1)} ${reading.angel.name} walks with the quality of ${reading.angel.attribute.toLowerCase()}. This card is for reflection and prayer.`,
  };
}

export function askAngel(reading: PersonalReading, question: string, isoDate: string): string {
  const cleaned = question.trim() || "What should I remember today?";
  const seed = `${cleaned.toLowerCase()}|${isoDate}|${reading.firstName}|${reading.angel.name}`;
  const message =
    BLESSING_MESSAGES[pickIndex(seed, BLESSING_MESSAGES.length)] ?? BLESSING_MESSAGES[0]!;
  return `${reading.angel.name} answers ${reading.firstName}: ${message}`;
}

export function monthlyReading(reading: PersonalReading, year: number, month: number): string {
  const seed = `${year}-${month}|${reading.firstName}|${reading.angel.name}|${reading.lifePath ?? reading.expression}`;
  const message =
    BLESSING_MESSAGES[pickIndex(seed, BLESSING_MESSAGES.length)] ?? BLESSING_MESSAGES[0]!;
  const monthName = new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en", {
    month: "long",
    timeZone: "UTC",
  });
  return `${monthName} ${year} reading for ${reading.firstName}. ${reading.angel.name}, angel of ${reading.angel.attribute.toLowerCase()}, invites you to keep a monthly altar of prayer. ${message} This reading is for spiritual reflection and entertainment.`;
}
