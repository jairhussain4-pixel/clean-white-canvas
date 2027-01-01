import type { TierId } from "@/config/offer";
import type { AngelSign, BuyerRecord, JourneyEntry } from "@/lib/buyer-types";
import { randomToken } from "@/lib/server/crypto";

export type { AngelSign, BuyerRecord, JourneyEntry };

export interface QuizSnapshot {
  email: string;
  firstName?: string;
  sign?: string;
  birthDate?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  fbp?: string;
  fbc?: string;
}

interface StoreShape {
  buyers: Record<string, BuyerRecord>;
  quiz: Record<string, QuizSnapshot>;
  payments: Record<string, { email: string; tier: TierId; emailed: boolean; capi: boolean }>;
}

const memory: StoreShape = {
  buyers: {},
  quiz: {},
  payments: {},
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function readDisk(): Promise<StoreShape | null> {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const file = path.join(process.cwd(), ".data", "guardian-store.json");
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as StoreShape;
  } catch {
    return null;
  }
}

async function writeDisk(data: StoreShape): Promise<void> {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const dir = path.join(process.cwd(), ".data");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, "guardian-store.json"), JSON.stringify(data, null, 2));
  } catch {
    // Serverless hosts may not persist disk; memory still serves the request.
  }
}

async function load(): Promise<StoreShape> {
  const disk = await readDisk();
  if (disk) {
    memory.buyers = { ...disk.buyers, ...memory.buyers };
    memory.quiz = { ...disk.quiz, ...memory.quiz };
    memory.payments = { ...disk.payments, ...memory.payments };
  }
  return memory;
}

async function save(): Promise<void> {
  await writeDisk(memory);
}

export async function saveQuizSnapshot(snapshot: QuizSnapshot): Promise<void> {
  await load();
  memory.quiz[normalizeEmail(snapshot.email)] = snapshot;
  await save();
}

export async function getQuizSnapshot(email: string): Promise<QuizSnapshot | null> {
  await load();
  return memory.quiz[normalizeEmail(email)] ?? null;
}

export async function getBuyer(email: string): Promise<BuyerRecord | null> {
  await load();
  return memory.buyers[normalizeEmail(email)] ?? null;
}

export async function getBuyerByToken(token: string): Promise<BuyerRecord | null> {
  await load();
  return Object.values(memory.buyers).find((buyer) => buyer.printToken === token) ?? null;
}

export async function upsertBuyer(
  email: string,
  patch: Partial<BuyerRecord> & { tier: TierId },
): Promise<BuyerRecord> {
  await load();
  const key = normalizeEmail(email);
  const existing = memory.buyers[key];
  const quiz = memory.quiz[key];
  const next: BuyerRecord = {
    email: key,
    firstName: patch.firstName ?? existing?.firstName ?? quiz?.firstName ?? "",
    sign: patch.sign ?? existing?.sign ?? quiz?.sign ?? "",
    birthDate: patch.birthDate ?? existing?.birthDate ?? quiz?.birthDate ?? "",
    tier: patch.tier,
    paidTier: patch.paidTier === undefined ? (existing?.paidTier ?? null) : patch.paidTier,
    printToken: existing?.printToken ?? randomToken(),
    journey: patch.journey ?? existing?.journey ?? {},
    signs: patch.signs ?? existing?.signs ?? [],
    updatedAt: new Date().toISOString(),
  };
  memory.buyers[key] = next;
  await save();
  return next;
}

export async function markPayment(
  paymentId: string,
  email: string,
  tier: TierId,
): Promise<{ alreadyEmailed: boolean; alreadyCapi: boolean }> {
  await load();
  const existing = memory.payments[paymentId];
  if (!existing) {
    memory.payments[paymentId] = {
      email: normalizeEmail(email),
      tier,
      emailed: false,
      capi: false,
    };
    await save();
    return { alreadyEmailed: false, alreadyCapi: false };
  }
  return { alreadyEmailed: existing.emailed, alreadyCapi: existing.capi };
}

export async function markPaymentEmailed(paymentId: string): Promise<void> {
  await load();
  const existing = memory.payments[paymentId];
  if (existing) {
    existing.emailed = true;
    await save();
  }
}

export async function markPaymentCapi(paymentId: string): Promise<void> {
  await load();
  const existing = memory.payments[paymentId];
  if (existing) {
    existing.capi = true;
    await save();
  }
}

export function resetStoreForTests(): void {
  memory.buyers = {};
  memory.quiz = {};
  memory.payments = {};
}
