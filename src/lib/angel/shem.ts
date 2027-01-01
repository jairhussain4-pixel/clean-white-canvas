export interface GuardianAngel {
  index: number;
  name: string;
  attribute: string;
  description: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

/** Traditional 72 Shem HaMephorash angels in 5-day periods, beginning 21 March. */
const ANGEL_SEED: ReadonlyArray<readonly [string, string, string]> = [
  ["Vehuiah", "New beginnings", "A spark of will that helps a first prayer take root."],
  ["Jeliel", "Faithful love", "A gentle current that restores trust in sacred bonds."],
  ["Sitael", "Protection in trial", "A shield of calm when a season feels heavy."],
  ["Elemiah", "Inner voyage", "A lantern for those seeking a truer inner path."],
  ["Mahasiah", "Peace with others", "A blessing for reconciliation and quiet strength."],
  [
    "Lelahel",
    "Healing light",
    "A reminder that rest, beauty, and praise restore the heart. Not a medical promise.",
  ],
  ["Achaiah", "Patience", "A teacher of slow work and faithful waiting."],
  ["Cahethel", "Blessing of the harvest", "Gratitude for what has already been given."],
  ["Haziel", "Mercy", "A softening presence when the heart has grown hard."],
  ["Aladiah", "Grace", "A call to forgive and to begin again without shame."],
  ["Lauviah", "Victory of the spirit", "Courage that does not need an audience."],
  ["Hahaiah", "Refuge", "A sheltering prayer for those who feel exposed."],
  ["Iezalel", "Loyalty", "Faithfulness to a promise made in prayer."],
  ["Mebahel", "Truth", "Clarity that protects without cruelty."],
  ["Hariel", "Purity of intention", "A cleansing of motive before action."],
  ["Hakamiah", "Loyalty to the heart", "Courage to stand with what is sacred."],
  ["Lauviah II", "Revelation", "Night wisdom, dreams, and quiet insight."],
  ["Caliel", "Justice tempered by mercy", "Fairness that still leaves room for blessing."],
  ["Leuviah", "Memory of grace", "Remembering help already received."],
  ["Pahaliah", "Vocation of the soul", "A call to live the gift you were given."],
  ["Nelchael", "Learning", "Study, symbols, and the patience to understand."],
  ["Yeiayel", "Reputation of the heart", "A good name built by quiet integrity."],
  ["Melahel", "Safe travel", "A blessing for journeys seen and unseen."],
  ["Haheuiah", "Protection", "A watch kept over those who ask."],
  ["Nith-Haiah", "Wisdom of the unseen", "Attention to signs without superstition."],
  ["Haaiah", "Hidden counsel", "A discreet guide in private decisions."],
  ["Yerathel", "Light in confusion", "A clearing of fog around the next step."],
  ["Seehiah", "Longevity of peace", "A wish for a long, calm, well-kept life."],
  ["Reiyel", "Liberation", "Release from a weight that is ready to go."],
  ["Omael", "Patience with lineage", "Blessing for family stories and ancestors."],
  ["Lecabel", "Talent offered", "Gifts used in service, not display."],
  ["Vasariah", "Justice of the heart", "Mercy that still tells the truth."],
  ["Yehuiah", "Order restored", "A return to simple, holy routine."],
  ["Lehahiah", "Obedience to conscience", "Listening to the quieter yes."],
  ["Chavakiah", "Joy restored", "A lifting of heaviness through praise."],
  ["Menadel", "Work with dignity", "Blessing for honest labor."],
  ["Aniel", "Breaking of cycles", "A chance to stop repeating an old pattern."],
  ["Haamiah", "Ritual and hope", "Sacred habit that keeps hope warm."],
  ["Rehael", "Filial blessing", "Honor for parents and those who formed you."],
  ["Ieiazel", "Liberation of the word", "Speech that frees rather than binds."],
  ["Hahahel", "Mission", "A call to serve a purpose larger than mood."],
  ["Mikael", "Safety of the house", "Protection of home and those within it."],
  [
    "Veuliah",
    "Prosperity of the soul",
    "Abundance of peace, gratitude, and enough. Not a money promise.",
  ],
  ["Yelahiah", "Victory of light", "A blessing when a long effort needs courage."],
  ["Sealiah", "Motivation", "A spark to rise and begin the day."],
  ["Ariel", "Revelation of nature", "Wonder, gratitude, and the intelligence of creation."],
  ["Asaliah", "Contemplation", "Truth seen in stillness."],
  ["Mihael", "Union", "Peace between people who choose each other."],
  ["Vehuel", "Elevation", "A lifting of the mind toward blessing."],
  ["Daniel", "Mercy in speech", "Words that comfort and do not wound."],
  ["Hahasiah", "Universal medicine of prayer", "Prayer as comfort. Not a medical claim."],
  ["Imamiah", "Atonement", "A clean page after a sincere return."],
  ["Nanael", "Spiritual science", "Study that stays humble."],
  ["Nithael", "Youth of the soul", "Renewal, play, and a fresh start."],
  ["Mebaiah", "Moral clarity", "A conscience washed and steady."],
  ["Poyel", "Fortune of the spirit", "Blessing, talent, and gratitude. Not gambling luck."],
  ["Nemamiah", "Discernment", "Seeing a true cause beneath a noisy one."],
  ["Yeialel", "Inner strength", "Courage that does not shout."],
  ["Harahel", "Treasure of the mind", "Learning that becomes wisdom."],
  ["Mitzrael", "Repair", "Mending what was strained."],
  ["Umabel", "Friendship", "Kindred spirits and loyal company."],
  ["Iah-Hel", "The sage", "A wish for a wise, peaceful old age of the soul."],
  ["Anauel", "Perception", "Noticing the thin places where prayer is easy."],
  ["Mehiel", "Protection of the scholar", "Guarding a mind that seeks truth."],
  ["Damabiah", "Fountain of wisdom", "Counsel that arrives like clear water."],
  ["Manakel", "Knowledge of good", "Recognizing what is wholesome."],
  ["Eyael", "Change of life", "A blessing for a sincere turning."],
  [
    "Habuhiah",
    "Healing of the land of the heart",
    "Care for the inner ground. Not a medical promise.",
  ],
  ["Rochel", "Return of what was lost", "Finding a forgotten prayer or kindness."],
  ["Jabamiah", "Alchemy of the word", "Speech that transforms a room."],
  ["Haiel", "Divine warrior of peace", "Protection that prefers peace to spectacle."],
  ["Mumiah", "Completion", "A blessing for endings that make room for dawn."],
];

function addDays(month: number, day: number, offset: number): { month: number; day: number } {
  const date = new Date(Date.UTC(2024, month - 1, day + offset));
  return { month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

export const SHEM_ANGELS: readonly GuardianAngel[] = ANGEL_SEED.map((entry, index) => {
  const start = addDays(3, 21, index * 5);
  const end = addDays(3, 21, index * 5 + 4);
  return {
    index: index + 1,
    name: entry[0],
    attribute: entry[1],
    description: entry[2],
    startMonth: start.month,
    startDay: start.day,
    endMonth: end.month,
    endDay: end.day,
  };
});

const SIGN_FALLBACK: Record<string, number> = {
  Aries: 1,
  Taurus: 8,
  Gemini: 15,
  Cancer: 22,
  Leo: 29,
  Virgo: 36,
  Libra: 43,
  Scorpio: 50,
  Sagittarius: 57,
  Capricorn: 64,
  Aquarius: 70,
  Pisces: 72,
};

function dayOfYear(month: number, day: number): number {
  const date = new Date(Date.UTC(2024, month - 1, day));
  const start = new Date(Date.UTC(2024, 0, 1));
  return Math.floor((date.getTime() - start.getTime()) / 86400000) + 1;
}

export function angelFromBirthDate(isoDate: string): GuardianAngel | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return null;
  }
  const month = Number(match[2]);
  const day = Number(match[3]);
  const march21 = dayOfYear(3, 21);
  const current = dayOfYear(month, day);
  const offset = current >= march21 ? current - march21 : current + (366 - march21);
  const index = Math.min(71, Math.floor(offset / 5));
  return SHEM_ANGELS[index] ?? SHEM_ANGELS[0] ?? null;
}

export function angelFromSign(sign: string): GuardianAngel {
  const index = (SIGN_FALLBACK[sign] ?? 1) - 1;
  return SHEM_ANGELS[index] ?? SHEM_ANGELS[0]!;
}

export function resolveAngel(isoDate: string | undefined, sign: string | undefined): GuardianAngel {
  if (isoDate) {
    const fromDate = angelFromBirthDate(isoDate);
    if (fromDate) {
      return fromDate;
    }
  }
  return angelFromSign(sign ?? "Aries");
}
