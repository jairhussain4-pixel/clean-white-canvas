import { tierFromPlanId, type TierId } from "@/config/offer";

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
  paid: boolean;
  firstName?: string;
  sign?: string;
  birthDate?: string;
  fbp?: string;
  fbc?: string;
}

export function parsePaymentEvent(payload: unknown): ParsedPayment | null {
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
  const paid =
    type.includes("payment.succeeded") ||
    type.includes("payment_succeeded") ||
    status === "paid" ||
    status === "succeeded" ||
    type === "";
  // Prices may include conversion, taxes or discounts; only the plan determines access.
  const tier = tierFromPlanId(plan);
  const firstName = readString(metadata["first_name"]) || readString(metadata["firstName"]);
  const sign = readString(metadata["sign"]);
  const birthDate = readString(metadata["birth_date"]) || readString(metadata["birthDate"]);
  const fbp = readString(metadata["fbp"]);
  const fbc = readString(metadata["fbc"]);
  return {
    paymentId,
    email: email.toLowerCase(),
    planId: plan ?? null,
    tier,
    paid,
    ...(firstName ? { firstName } : {}),
    ...(sign ? { sign } : {}),
    ...(birthDate ? { birthDate } : {}),
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
  };
}
