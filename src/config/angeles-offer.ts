import { ANGELES_PLAN_IDS, ANGELES_PRICES } from "@/config/offer";
import type { TierId } from "@/config/offer";

export { ANGELES_PLAN_IDS, ANGELES_PRICES };

export const ANGELES_SUPPORT_EMAIL = "support@timetoprosperity.com";
export const ANGELES_EMAIL_SENDER_NAME = "Mapa del Ángel de la Guarda";
export const ANGELES_EMAIL_SENDER_ADDRESS = "support@timetoprosperity.com";
export const ANGELES_DISCLAIMER =
  "Solo para fines espirituales, inspiradores y de entretenimiento. Los resultados no están garantizados. Este material no sustituye consejo médico, legal ni financiero.";

export const ANGELES_TIER_NAME: Record<TierId, string> = {
  27: "Mapa",
  47: "Mapa",
  77: "Mapa",
  100: "Mapa",
};

export function isAngelesFunnelMetadata(metadata: Record<string, unknown> | null | undefined): boolean {
  if (!metadata) return false;
  const funnel = metadata["funnel"] ?? metadata["Funnel"];
  return typeof funnel === "string" && funnel.trim().toLowerCase() === "angeles";
}
