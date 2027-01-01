import { lookupPaidTier, resolveAccessTier } from "@/lib/server/whop";
import type { BuyerRecord } from "@/lib/buyer-types";
import type { TierId } from "@/config/offer";
import { buyerFromSession, payloadFromBuyer } from "@/lib/server/session";

export async function enterWithEmail(email: string): Promise<BuyerRecord> {
  const lookup = await lookupPaidTier(email);
  const paidTier = lookup.paidTier;
  const tier: TierId = resolveAccessTier(paidTier);
  return buyerFromSession(
    payloadFromBuyer({
      email,
      tier,
      paidTier,
      firstName: lookup.firstName ?? "",
      sign: lookup.sign ?? "",
      birthDate: lookup.birthDate ?? "",
    }),
  );
}

export async function refreshBuyerTier(buyer: BuyerRecord): Promise<BuyerRecord> {
  const lookup = await lookupPaidTier(buyer.email);
  if (lookup.lookup === "failed" || lookup.lookup === "skipped") {
    return buyer;
  }
  const paidTier = lookup.paidTier;
  const tier = resolveAccessTier(paidTier);
  return buyerFromSession(
    payloadFromBuyer({
      email: buyer.email,
      tier,
      paidTier,
      firstName: buyer.firstName || lookup.firstName || "",
      sign: buyer.sign || lookup.sign || "",
      birthDate: buyer.birthDate || lookup.birthDate || "",
    }),
  );
}
