import { z } from "zod";
import { tierFromAngelesPlanId, tierFromPlanId, type TierId } from "@/config/offer";
import { isAngelesFunnelMetadata } from "@/config/angeles-offer";
import { isAngelsEnFunnelMetadata, isAngelsEnPlanId } from "@/config/angels-en-offer";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export interface ParsedPayment {
  paymentId: string;
  email: string;
  planId: string | null;
  tier: TierId | null;
  funnel: "guardian-angel" | "angeles" | "angels";
  paid: boolean;
  firstName?: string;
  sign?: string;
  birthDate?: string;
  fbp?: string;
  fbc?: string;
  amountCents: number | null;
  currency: string;
  netCents: number | null;
  paidAt: string;
  createdAt: string;
  metadata: Record<string, unknown>;
  test: boolean;
  paymentMethod: string;
}

export function parsePaymentEvent(payload: unknown): ParsedPayment | null {
  const envelope = z.object({ type: z.string().optional(), data: z.record(z.string(), z.unknown()).optional() }).passthrough().safeParse(payload);
  if (!envelope.success) return null;
  const root = asRecord(payload);
  if (!root) {
    return null;
  }
  const type = readString(root["type"]) ?? readString(root["action"]) ?? "";
  const data = asRecord(root["data"]) ?? root;
  const paymentId = readString(data["id"]);
  const user = asRecord(data["user"]);
  const email =
    readString(data["customer_email"]) ||
    readString(data["email"]) ||
    readString(user?.["email"]) ||
    "";
  if (!paymentId || !email) {
    return null;
  }
  const plan =
    readString(data["variant_id"]) ||
    readString(data["plan_id"]) ||
    readString(asRecord(data["plan"])?.["id"]) ||
    readString(asRecord(data["variant"])?.["id"]) ||
    readString(asRecord((data["line_items"] as unknown[] | undefined)?.[0])?.["variant_id"]);
  const metadata = asRecord(data["metadata"]) ?? {};
  const status = readString(data["status"]) ?? "";
  const paid = (type === "payment.succeeded" || type === "payment_succeeded") &&
    (!status || status === "paid" || status === "succeeded");
  // Prices may include conversion, taxes or discounts; only the plan determines access.
  const gaTier = tierFromPlanId(plan);
  const angelsEn = !gaTier && (isAngelsEnPlanId(plan) || isAngelsEnFunnelMetadata(metadata));
  const angelesTier = gaTier || angelsEn ? null : tierFromAngelesPlanId(plan);
  const funnelAngeles = !gaTier && !angelsEn && (Boolean(angelesTier) || isAngelesFunnelMetadata(metadata));
  const tier = gaTier ?? angelesTier ?? (angelsEn || funnelAngeles ? 27 : null);
  const firstName = readString(metadata["first_name"]) || readString(metadata["firstName"]);
  const sign = readString(metadata["sign"]);
  const birthDate = readString(metadata["birth_date"]) || readString(metadata["birthDate"]);
  const fbp = readString(metadata["fbp"]);
  const fbc = readString(metadata["fbc"]);
  const money = moneyValue(data["total"] ?? data["amount"] ?? data["amount_charged"], readString(data["currency"]) ?? "USD");
  const net = moneyValue(data["amount_after_fees"], money.currency);
  const paidAt = validDate(data["paid_at"] ?? root["timestamp"]);
  return {
    amountCents: money.cents, currency: money.currency,
    netCents: net.currency === money.currency ? net.cents : null,
    paidAt, createdAt: validDate(data["created_at"] ?? paidAt), metadata,
    test: root["is_test"] === true || data["is_test"] === true || root["test"] === true || data["livemode"] === false,
    paymentMethod: readString(data["payment_method_type"]) ?? "credit_card",
    paymentId,
    email: email.toLowerCase(),
    planId: plan ?? null,
    tier,
    funnel: angelsEn ? "angels" : funnelAngeles ? "angeles" : "guardian-angel",
    paid,
    ...(firstName ? { firstName } : {}),
    ...(sign ? { sign } : {}),
    ...(birthDate ? { birthDate } : {}),
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
  };
}

function validDate(value: unknown): string {
  const date = typeof value === "string" ? new Date(value) : new Date(NaN);
  return Number.isFinite(date.getTime()) ? date.toISOString() : new Date().toISOString();
}

export function moneyValue(value: unknown, fallbackCurrency: string): { cents: number | null; currency: string } {
  const object = asRecord(value);
  const raw = object ? object["amount"] : value;
  const amount = typeof raw === "number" || (typeof raw === "string" && raw.trim()) ? Number(raw) : NaN;
  const currency = (readString(object?.["currency"]) ?? fallbackCurrency).toUpperCase();
  return { cents: Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) : null, currency };
}
