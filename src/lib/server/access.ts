import { lookupPaidTier, resolveAccessTier } from "@/lib/server/whop";
import { getBuyer, getQuizSnapshot, upsertBuyer, type BuyerRecord } from "@/lib/server/store";
import type { TierId } from "@/config/offer";

export async function enterWithEmail(email: string): Promise<BuyerRecord> {
  const lookup = await lookupPaidTier(email);
  const existing = await getBuyer(email);
  const quiz = await getQuizSnapshot(email);
  const paidTier =
    lookup.paidTier ??
    (lookup.lookup === "failed" || lookup.lookup === "skipped"
      ? (existing?.paidTier ?? null)
      : null);
  const tier: TierId = resolveAccessTier(paidTier);
  return upsertBuyer(email, {
    tier,
    paidTier,
    firstName: existing?.firstName || lookup.firstName || quiz?.firstName || "",
    sign: existing?.sign || lookup.sign || quiz?.sign || "",
    birthDate: existing?.birthDate || lookup.birthDate || quiz?.birthDate || "",
  });
}
