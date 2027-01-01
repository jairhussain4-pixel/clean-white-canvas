import { META_PIXEL_ID, TIER_AMOUNT, type TierId } from "@/config/offer";
import { sha256Hex } from "@/lib/server/crypto";

export async function sendPurchaseCapi(input: {
  paymentId: string;
  email: string;
  tier: TierId;
  fbp?: string;
  fbc?: string;
}): Promise<boolean> {
  const token = process.env["META_CAPI_TOKEN"]?.trim();
  const pixel = META_PIXEL_ID.trim();
  if (!token || !pixel) {
    return false;
  }
  const emailHash = await sha256Hex(input.email.trim().toLowerCase());
  const response = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      access_token: token,
      data: [
        {
          event_name: "Purchase",
          event_time: Math.floor(Date.now() / 1000),
          event_id: input.paymentId,
          action_source: "website",
          user_data: {
            em: [emailHash],
            ...(input.fbp ? { fbp: input.fbp } : {}),
            ...(input.fbc ? { fbc: input.fbc } : {}),
          },
          custom_data: {
            currency: "USD",
            value: TIER_AMOUNT[input.tier],
          },
        },
      ],
    }),
  });
  return response.ok;
}
