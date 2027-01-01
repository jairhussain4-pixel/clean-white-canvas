import type { TierId } from "@/config/offer";

export type DeliverableKind = "pdf" | "audio" | "print" | "app";

export interface Deliverable {
  slug: string;
  title: string;
  description: string;
  tier: TierId;
  kind: DeliverableKind;
  fileUrl: string;
  personalized: boolean;
}

/**
 * Manifest aligned with data/tiers.json. Static files live in public/deliverables.
 * Personalized items open printable app pages.
 */
export const DELIVERABLES: readonly Deliverable[] = [
  {
    slug: "frequency-map-core",
    title: "Your Guardian Angel Frequency Map — Vibrational Guide of Your Name",
    description:
      "Personalized guide: your 72 Shem HaMephorash Guardian Angel, Pythagorean first-name numerology, vibrational blocks, the 20-Word Sacred Alignment Script, and 3 personal 2027 synchrony dates.",
    tier: 27,
    kind: "print",
    fileUrl: "/app/print",
    personalized: true,
  },
  {
    slug: "prosperity-blessing-guide",
    title: "Gift 1: The Prosperity Blessing (Abundance & Gratitude Audio Prayer)",
    description:
      "Companion PDF for releasing scarcity static and welcoming grateful abundance and open doors.",
    tier: 27,
    kind: "pdf",
    fileUrl: "/deliverables/prosperity-blessing-guide.pdf",
    personalized: false,
  },
  {
    slug: "prosperity-blessing",
    title: "Gift 1: The Prosperity Blessing (audio)",
    description: "Gentle stereo harmonic audio prayer for gratitude and peace.",
    tier: 27,
    kind: "audio",
    fileUrl: "/deliverables/prosperity-blessing.mp3",
    personalized: false,
  },
  {
    slug: "daily-renewal-prayer-breathing-pdf",
    title: "Gift 2: Daily Renewal Prayer & Guided Breathing",
    description: "Companion PDF for guided slow breathing and a renewal prayer.",
    tier: 27,
    kind: "pdf",
    fileUrl: "/deliverables/daily-renewal-prayer-breathing.pdf",
    personalized: false,
  },
  {
    slug: "daily-renewal-prayer-breathing",
    title: "Gift 2: Daily Renewal Prayer & Guided Breathing (audio)",
    description: "Guided breathing and renewal prayer audio.",
    tier: 27,
    kind: "audio",
    fileUrl: "/deliverables/daily-renewal-prayer-breathing.mp3",
    personalized: false,
  },
  {
    slug: "morning-blessing-intention-ritual",
    title: "Gift 3: The Morning Blessing & Intention Ritual",
    description: "A 5-minute morning sequence of stillness, gratitude, clarity, and blessing.",
    tier: 27,
    kind: "pdf",
    fileUrl: "/deliverables/morning-blessing-intention-ritual.pdf",
    personalized: false,
  },
  {
    slug: "morning-blessing-ritual",
    title: "Gift 3: The Morning Blessing & Intention Ritual (audio)",
    description: "Guided morning blessing audio.",
    tier: 27,
    kind: "audio",
    fileUrl: "/deliverables/morning-blessing-ritual.mp3",
    personalized: false,
  },
  {
    slug: "gift-4-lucky-numbers",
    title: "Gift 4: The Lucky Numbers Booklet",
    description:
      "Personalized booklet of meaningful numbers from your first name and birth date. No gambling claims.",
    tier: 27,
    kind: "print",
    fileUrl: "/app/print",
    personalized: true,
  },
  {
    slug: "guide-upgrade-plus",
    title: "Extended Vibrational Guide Upgrade (Deep Name × Birth-Date Synthesis & 2027 Overview)",
    description:
      "Expands the Frequency Map with Soul Urge × Expression × Life Path interplay and a 12-month 2027 overview.",
    tier: 47,
    kind: "print",
    fileUrl: "/app/print",
    personalized: true,
  },
  {
    slug: "21-day-angel-prayer-journey-pdf",
    title: "The 21-Day Angel Prayer & Alignment Journey",
    description: "21 daily prayers, breath cues, and reflections.",
    tier: 47,
    kind: "pdf",
    fileUrl: "/deliverables/21-day-angel-prayer-journey.pdf",
    personalized: false,
  },
  {
    slug: "21-day-angel-prayer-journey",
    title: "The 21-Day Angel Prayer & Alignment Journey (audio)",
    description: "Spoken audio for the 21-day journey.",
    tier: 47,
    kind: "audio",
    fileUrl: "/deliverables/21-day-angel-prayer-journey.mp3",
    personalized: false,
  },
  {
    slug: "angel-numbers-signs-decoder",
    title: "The Angel Numbers & Repeating Signs Decoder (000–999)",
    description: "Reference handbook for repeating numbers with reflection prompts.",
    tier: 47,
    kind: "pdf",
    fileUrl: "/deliverables/angel-numbers-signs-decoder.pdf",
    personalized: false,
  },
  {
    slug: "guided-angel-meditation-script",
    title: "Guided Guardian Angel Meditation — companion script",
    description: "Printable script for the guided meditation.",
    tier: 47,
    kind: "pdf",
    fileUrl: "/deliverables/guided-angel-meditation-script.pdf",
    personalized: false,
  },
  {
    slug: "guided-angel-meditation",
    title: "Guided Guardian Angel Meditation — Entering the Quiet Frequency",
    description: "Calming spoken meditation audio with breathing pauses.",
    tier: 47,
    kind: "audio",
    fileUrl: "/deliverables/guided-angel-meditation.mp3",
    personalized: false,
  },
  {
    slug: "calendar-2027-personal",
    title: "Your Personalized 2027 Month-by-Month Angel Calendar",
    description:
      "12 monthly spreads with Personal Year and Personal Month numerology, angel regency dates, and synchrony dates.",
    tier: 77,
    kind: "print",
    fileUrl: "/app/print",
    personalized: true,
  },
  {
    slug: "sacred-protection-prayers-pdf",
    title: "The Sacred Protection Prayers Collection",
    description:
      "7 prayers for peace of mind, home blessing, family shelter, and spiritual clarity.",
    tier: 77,
    kind: "pdf",
    fileUrl: "/deliverables/sacred-protection-prayers.pdf",
    personalized: false,
  },
  {
    slug: "sacred-protection-prayers",
    title: "The Sacred Protection Prayers Collection (audio)",
    description: "Spoken protection prayers.",
    tier: 77,
    kind: "audio",
    fileUrl: "/deliverables/sacred-protection-prayers.mp3",
    personalized: false,
  },
  {
    slug: "40-day-angel-synchronicity-journal",
    title: "The 40-Day Angel Synchronicity & Gratitude Journal",
    description: "Printable 40-day journaling workbook.",
    tier: 77,
    kind: "pdf",
    fileUrl: "/deliverables/40-day-angel-synchronicity-journal.pdf",
    personalized: false,
  },
  {
    slug: "personal-angel-letter",
    title: "A Personal Letter from Your Guardian Angel",
    description: "Ceremonial keepsake letter addressed to you by first name.",
    tier: 100,
    kind: "print",
    fileUrl: "/app/print",
    personalized: true,
  },
  {
    slug: "night-watch-sleep-prayers-booklet",
    title: "The Night Watch & Deep Sleep Prayer Audio Series (booklet)",
    description: "Printable companion booklet for the Night Watch series.",
    tier: 100,
    kind: "pdf",
    fileUrl: "/deliverables/night-watch-sleep-prayers-booklet.pdf",
    personalized: false,
  },
  {
    slug: "night-watch-01-evening-unwind",
    title: "Night Watch: Evening Unwind",
    description: "Bedtime prayer audio.",
    tier: 100,
    kind: "audio",
    fileUrl: "/deliverables/night-watch-01-evening-unwind.mp3",
    personalized: false,
  },
  {
    slug: "night-watch-02-under-angelic-wings",
    title: "Night Watch: Under Angelic Wings",
    description: "Bedtime prayer audio.",
    tier: 100,
    kind: "audio",
    fileUrl: "/deliverables/night-watch-02-under-angelic-wings.mp3",
    personalized: false,
  },
  {
    slug: "night-watch-03-stillness-at-3am",
    title: "Night Watch: Stillness at 3 AM",
    description: "Bedtime prayer audio.",
    tier: 100,
    kind: "audio",
    fileUrl: "/deliverables/night-watch-03-stillness-at-3am.mp3",
    personalized: false,
  },
  {
    slug: "monthly-readings",
    title: "Lifetime Access to Personalized Monthly Angel Readings",
    description: "A fresh personalized monthly reading in the member app.",
    tier: 100,
    kind: "app",
    fileUrl: "/app",
    personalized: true,
  },
];

export function deliverablesForTier(tier: TierId): Deliverable[] {
  return DELIVERABLES.filter((item) => item.tier <= tier);
}

export function lockedDeliverables(tier: TierId): Deliverable[] {
  return DELIVERABLES.filter((item) => item.tier > tier);
}

export function deliverableBySlug(slug: string): Deliverable | undefined {
  return DELIVERABLES.find((item) => item.slug === slug);
}

export function audioDeliverablesForTier(tier: TierId): Deliverable[] {
  return deliverablesForTier(tier).filter((item) => item.kind === "audio");
}

export function printPath(token: string, slug: string): string {
  return `/app/print/${token}?item=${encodeURIComponent(slug)}`;
}
