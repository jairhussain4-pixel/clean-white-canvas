import type { TierId } from "@/config/offer";

export interface JourneyEntry {
  prayer: boolean;
  affirmation: boolean;
  journal: string;
  done: boolean;
}

export interface AngelSign {
  id: string;
  text: string;
  createdAt: string;
}

export interface BuyerRecord {
  email: string;
  firstName: string;
  sign: string;
  birthDate: string;
  tier: TierId;
  paidTier: TierId | null;
  printToken: string;
  journey: Record<string, JourneyEntry>;
  signs: AngelSign[];
  updatedAt: string;
}
