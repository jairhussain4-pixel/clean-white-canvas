import {
  configuredPlanIds,
  highestTier,
  TIER_AMOUNT,
  TIER_ORDER,
  tierFromAngelesPlanId,
  tierFromPlanId,
  type TierId,
} from "@/config/offer";
import { isAngelesFunnelMetadata } from "@/config/angeles-offer";

export interface WhopLookupResult {
  paidTier: TierId | null;
  firstName?: string;
  sign?: string;
  birthDate?: string;
  lookup: "matched" | "none" | "skipped" | "failed";
}

interface WhopList<T> {
  data?: T[];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function planIdFromUnknown(value: unknown): string | undefined {
  const record = asRecord(value);
  if (!record) {
    return undefined;
  }
  return (
    readString(record["variant_id"]) ||
    readString(record["plan_id"]) ||
    readString(asRecord(record["plan"])?.["id"]) ||
    readString(asRecord(record["variant"])?.["id"])
  );
}

function amountFromUnknown(value: unknown): number | null {
  const record = asRecord(value);
  if (!record) {
    return null;
  }
  const charged = asRecord(record["amount_charged"]) ?? asRecord(record["total"]);
  const amount = charged?.["amount"] ?? record["final_amount"] ?? record["amount"];
  if (typeof amount === "number") {
    return amount;
  }
  if (typeof amount === "string" && amount.trim()) {
    const parsed = Number(amount);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function tierFromAmount(amount: number | null): TierId | null {
  if (amount == null) {
    return null;
  }
  for (const tier of [...TIER_ORDER].reverse()) {
    if (Math.abs(amount - TIER_AMOUNT[tier]) < 0.05) {
      return tier;
    }
  }
  return null;
}

function metadataFromUnknown(value: unknown): {
  firstName?: string;
  sign?: string;
  birthDate?: string;
} {
  const record = asRecord(value);
  const metadata = asRecord(record?.["metadata"]) ?? {};
  const firstName = readString(metadata["first_name"]) || readString(metadata["firstName"]);
  const sign = readString(metadata["sign"]);
  const birthDate = readString(metadata["birth_date"]) || readString(metadata["birthDate"]);
  return {
    ...(firstName ? { firstName } : {}),
    ...(sign ? { sign } : {}),
    ...(birthDate ? { birthDate } : {}),
  };
}

async function whopGet(path: string, apiKey: string): Promise<unknown> {
  const response = await fetch(`https://api.whop.com/api/v1${path}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Api-Version-Date": "2026-12-30",
    },
  });
  if (!response.ok) {
    throw new Error(`Whop request failed: ${response.status}`);
  }
  return response.json();
}

export async function lookupPaidTier(email: string): Promise<WhopLookupResult> {
  const apiKey = process.env["WHOP_API_KEY"]?.trim();
  if (!apiKey) {
    return { paidTier: null, lookup: "skipped" };
  }
  try {
    const encoded = encodeURIComponent(email.trim().toLowerCase());
    const paymentsJson = (await whopGet(
      `/payments?query=${encoded}&status=paid&first=50`,
      apiKey,
    )) as WhopList<unknown>;
    const membersJson = (await whopGet(
      `/members?query=${encoded}&first=20`,
      apiKey,
    )) as WhopList<unknown>;
    const tiers: TierId[] = [];
    let meta: { firstName?: string; sign?: string; birthDate?: string } = {};
    const planIds = new Set(configuredPlanIds());

    for (const payment of paymentsJson.data ?? []) {
      const planId = planIdFromUnknown(payment);
      const matched =
        tierFromPlanId(planId) ??
        tierFromAngelesPlanId(planId) ??
        (isAngelesFunnelMetadata(asRecord(asRecord(payment)?.["metadata"])) ? 27 : null) ??
        (planIds.size === 0 ? tierFromAmount(amountFromUnknown(payment)) : null);
      if (matched) {
        tiers.push(matched);
        meta = { ...meta, ...metadataFromUnknown(payment) };
      }
    }

    for (const member of membersJson.data ?? []) {
      const memberRecord = asRecord(member);
      const memberId = readString(memberRecord?.["id"]);
      if (!memberId) {
        continue;
      }
      const membershipsJson = (await whopGet(
        `/memberships?member_id=${encodeURIComponent(memberId)}&first=50`,
        apiKey,
      )) as WhopList<unknown>;
      for (const membership of membershipsJson.data ?? []) {
        const status = readString(asRecord(membership)?.["status"]);
        if (status && ["canceled", "expired"].includes(status)) {
          continue;
        }
        const planId = planIdFromUnknown(membership);
        const matched =
          tierFromPlanId(planId) ??
          tierFromAngelesPlanId(planId) ??
          (isAngelesFunnelMetadata(asRecord(asRecord(membership)?.["metadata"])) ? 27 : null);
        if (matched) {
          tiers.push(matched);
          meta = { ...meta, ...metadataFromUnknown(membership) };
        }
      }
    }

    const paidTier = highestTier(tiers);
    return { paidTier, lookup: paidTier ? "matched" : "none", ...meta };
  } catch {
    return { paidTier: null, lookup: "failed" };
  }
}

export function resolveAccessTier(paidTier: TierId | null): TierId {
  return paidTier ?? 27;
}
