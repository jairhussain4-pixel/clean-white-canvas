import { normalizeName } from "@/lib/angel/hash";

const PYTHAGOREAN: Record<string, number> = {
  A: 1,
  B: 2,
  C: 3,
  D: 4,
  E: 5,
  F: 6,
  G: 7,
  H: 8,
  I: 9,
  J: 1,
  K: 2,
  L: 3,
  M: 4,
  N: 5,
  O: 6,
  P: 7,
  Q: 8,
  R: 9,
  S: 1,
  T: 2,
  U: 3,
  V: 4,
  W: 5,
  X: 6,
  Y: 7,
  Z: 8,
};

export const NUMBER_MEANINGS: Record<number, { title: string; meaning: string }> = {
  1: {
    title: "The Pioneer",
    meaning:
      "A vibration of initiative and self-trust. You are invited to begin with a clear intention and to lead your own prayer life with courage.",
  },
  2: {
    title: "The Peacemaker",
    meaning:
      "A vibration of partnership and gentleness. Harmony grows when you listen, soften conflict, and keep a quiet inner altar.",
  },
  3: {
    title: "The Blessing Voice",
    meaning:
      "A vibration of expression and joy. Words, song, and honest conversation become a way to share light.",
  },
  4: {
    title: "The Builder",
    meaning:
      "A vibration of steadiness and craft. Protection and peace come through simple order, daily practice, and faithful routines.",
  },
  5: {
    title: "The Free Spirit",
    meaning:
      "A vibration of movement and change. Blessings arrive when you stay curious without abandoning your center.",
  },
  6: {
    title: "The Guardian Heart",
    meaning:
      "A vibration of care and responsibility. Home, kindness, and protection of loved ones are sacred work.",
  },
  7: {
    title: "The Mystic",
    meaning:
      "A vibration of reflection and inner knowing. Silence, study, and prayer open a clearer channel.",
  },
  8: {
    title: "The Steward",
    meaning:
      "A vibration of stewardship and integrity. Prosperity here means wise care of gifts, time, and promises — never a guarantee of money.",
  },
  9: {
    title: "The Blessing Bearer",
    meaning:
      "A vibration of compassion and completion. You are asked to release what is finished and to bless others freely.",
  },
  11: {
    title: "The Illuminator",
    meaning:
      "A master vibration of inspiration. Sensitivity is a gift; ground it with rest, prayer, and honest companionship.",
  },
  22: {
    title: "The Master Builder",
    meaning:
      "A master vibration of large, patient work. Dreams become real through humble steps and shared purpose.",
  },
  33: {
    title: "The Master Teacher",
    meaning:
      "A master vibration of compassionate teaching. Your presence itself can be a blessing when it stays gentle.",
  },
};

export function reduceNumber(value: number, keepMasters = true): number {
  let n = Math.abs(Math.trunc(value));
  while (n > 9) {
    if (keepMasters && (n === 11 || n === 22 || n === 33)) {
      return n;
    }
    n = String(n)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return n;
}

export function letterValue(letter: string): number {
  return PYTHAGOREAN[letter] ?? 0;
}

export function expressionNumber(firstName: string): number {
  const letters = normalizeName(firstName);
  const total = [...letters].reduce((sum, letter) => sum + letterValue(letter), 0);
  return reduceNumber(total || 0);
}

export function soulUrgeNumber(firstName: string): number {
  const letters = normalizeName(firstName);
  const total = [...letters]
    .filter((letter) => "AEIOUY".includes(letter))
    .reduce((sum, letter) => sum + letterValue(letter), 0);
  return reduceNumber(total || 0);
}

export function personalityNumber(firstName: string): number {
  const letters = normalizeName(firstName);
  const total = [...letters]
    .filter((letter) => !"AEIOUY".includes(letter))
    .reduce((sum, letter) => sum + letterValue(letter), 0);
  return reduceNumber(total || 0);
}

export function lifePathNumber(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return null;
  }
  const digits = `${match[1]}${match[2]}${match[3]}`.split("").map(Number);
  return reduceNumber(digits.reduce((sum, digit) => sum + digit, 0));
}

export function birthdayNumber(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return null;
  }
  return reduceNumber(Number(match[3]));
}

export function personalYearNumber(isoDate: string, year: number): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return null;
  }
  const month = reduceNumber(Number(match[2]), false);
  const day = reduceNumber(Number(match[3]), false);
  const yearDigits = reduceNumber(
    String(year)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0),
    false,
  );
  return reduceNumber(month + day + yearDigits);
}

export function meaningFor(value: number): { title: string; meaning: string } {
  return (
    NUMBER_MEANINGS[value] ?? {
      title: "A quiet number",
      meaning: "This number invites a slower look at your intention, prayer, and daily choices.",
    }
  );
}

export interface NameBlocks {
  blocks: string[];
  releaseSteps: string[];
}

export function blocksAndRelease(expression: number, firstName: string): NameBlocks {
  const name = firstName.trim() || "friend";
  const byNumber: Record<number, NameBlocks> = {
    1: {
      blocks: [
        `${name}, a habit of carrying everything alone can dim the channel.`,
        "Impatience with slow seasons can sound like static.",
      ],
      releaseSteps: [
        "Name one place you can ask for help this week.",
        "Begin the day with a single spoken intention.",
        "Close the day by thanking your angel for one small courage.",
      ],
    },
    2: {
      blocks: [
        `${name}, keeping the peace at the cost of your own truth can mute the message.`,
        "Over-reading other people's moods can scatter your attention.",
      ],
      releaseSteps: [
        "Speak one honest, kind sentence you have been postponing.",
        "Take five quiet breaths before answering a tense moment.",
        "Write a short blessing for someone you find difficult.",
      ],
    },
    3: {
      blocks: [
        `${name}, scattered words and unfinished songs can leak the vibration.`,
        "Using humor to skip a feeling can hide the real prayer.",
      ],
      releaseSteps: [
        "Write three true sentences about what you hope for.",
        "Offer a blessing out loud, even if only to an empty room.",
        "Finish one small creative act before sleep.",
      ],
    },
    4: {
      blocks: [
        `${name}, rigidity can make protection feel like a locked door.`,
        "Waiting for perfect order can delay a simple ritual.",
      ],
      releaseSteps: [
        "Choose one daily hour for prayer and keep it.",
        "Tidy one corner of your space as a sign of welcome.",
        "Release one rule that no longer serves peace.",
      ],
    },
    5: {
      blocks: [
        `${name}, constant motion can keep the angel's whisper just out of reach.`,
        "Restlessness may be asking for a change of pace, not a change of soul.",
      ],
      releaseSteps: [
        "Sit still for three minutes with no screen.",
        "Choose one commitment and keep it for seven days.",
        "Bless the road you are on before asking for a new one.",
      ],
    },
    6: {
      blocks: [
        `${name}, over-giving can leave your own altar untended.`,
        "Worry about everyone else can crowd out your own prayer.",
      ],
      releaseSteps: [
        "Receive one kindness without immediately returning it.",
        "Bless your home room by room.",
        "Set one gentle boundary and keep it with love.",
      ],
    },
    7: {
      blocks: [
        `${name}, isolation can be mistaken for holiness.`,
        "Overthinking a sign can delay the simple act of prayer.",
      ],
      releaseSteps: [
        "Share one reflection with a trusted person.",
        "Keep a short night note of what you noticed.",
        "Trade one hour of analysis for one hour of quiet listening.",
      ],
    },
    8: {
      blocks: [
        `${name}, measuring worth by outcomes can harden the heart.`,
        "Control can crowd out trust.",
      ],
      releaseSteps: [
        "Bless the work of your hands without demanding a result.",
        "Give one practical kindness with no announcement.",
        "Write what stewardship means for you this month.",
      ],
    },
    9: {
      blocks: [
        `${name}, holding an old story can keep a door half closed.`,
        "Compassion without rest can empty the well.",
      ],
      releaseSteps: [
        "Name one chapter you are ready to bless and release.",
        "Rest before you rescue.",
        "Offer a prayer for someone you may never meet.",
      ],
    },
    11: {
      blocks: [
        `${name}, ungrounded sensitivity can feel like too much signal.`,
        "Waiting for a dramatic sign can hide the quiet ones.",
      ],
      releaseSteps: [
        "Place both feet on the floor and breathe slowly.",
        "Write the gentlest sign you noticed today.",
        "Ask for clarity, then do the next kind thing.",
      ],
    },
    22: {
      blocks: [
        `${name}, a large vision without a first step can stall.`,
        "Perfection can postpone a blessing that wanted to be simple.",
      ],
      releaseSteps: [
        "Choose the smallest faithful action.",
        "Invite one person into the work.",
        "Bless the unfinished parts of the plan.",
      ],
    },
    33: {
      blocks: [
        `${name}, teaching others while neglecting your own rest can dim the lamp.`,
        "Carrying everyone's sorrow can blur your own prayer.",
      ],
      releaseSteps: [
        "Receive the same gentleness you offer.",
        "Teach by example for one quiet day.",
        "Close with a blessing for your own heart.",
      ],
    },
  };
  return (
    byNumber[expression] ?? {
      blocks: [`${name}, distraction is the most common block.`],
      releaseSteps: ["Pause.", "Pray.", "Listen."],
    }
  );
}
