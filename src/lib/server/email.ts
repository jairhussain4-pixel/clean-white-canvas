import { deliverablesForTier, printPath } from "@/config/deliverables";
import {
  DISCLAIMER,
  EMAIL_SENDER_ADDRESS,
  EMAIL_SENDER_NAME,
  SUPPORT_EMAIL,
  TIER_NAME,
  type TierId,
} from "@/config/offer";
import type { BuyerRecord } from "@/lib/buyer-types";
import { paymentIdempotencyUuid, paymentTag } from "@/lib/server/idempotency";

export function deliveryTag(tier: TierId): string {
  return `guardian-angel-delivery-t${tier}`;
}

export function buildDeliveryHtml(buyer: BuyerRecord, origin: string): string {
  const items = deliverablesForTier(buyer.tier)
    .map((item) => {
      const href = item.personalized
        ? `${origin}${printPath(buyer.printToken, item.slug)}`
        : `${origin}${item.fileUrl}`;
      return `<li><a href="${href}">${item.title}</a> — ${item.description}</li>`;
    })
    .join("");
  const name = buyer.firstName || "friend";
  return `<!doctype html>
<html>
  <body style="font-family:Georgia,serif;background:#0b2144;color:#f4f7fb;padding:24px;">
    <h1 style="color:#ffd700;">${name}, your Guardian Angel reading is ready</h1>
    <p>Thank you for choosing ${TIER_NAME[buyer.tier]}. Your items are listed below. You can download them directly, and you can also open the member app.</p>
    <ul>${items}</ul>
    <p><a href="${origin}/app/enter" style="display:inline-block;background:#19a10b;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;">Open Your Interactive Angel Sanctuary</a></p>
    <p>${DISCLAIMER}</p>
    <p>Unconditional 30-day guarantee. Need help? Write to ${SUPPORT_EMAIL}.</p>
  </body>
</html>`;
}

export async function sendDeliveryEmail(
  buyer: BuyerRecord,
  origin: string,
  paymentId: string,
): Promise<boolean> {
  const apiKey = process.env["BREVO_API_KEY"]?.trim();
  if (!apiKey) {
    return false;
  }
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: EMAIL_SENDER_NAME, email: EMAIL_SENDER_ADDRESS },
      to: [{ email: buyer.email, name: buyer.firstName || buyer.email }],
      subject: `${buyer.firstName || "Friend"}, Your Guardian Angel Frequency Map (${TIER_NAME[buyer.tier]}) Is Ready`,
      htmlContent: buildDeliveryHtml(buyer, origin),
      tags: [deliveryTag(buyer.tier), paymentTag(paymentId)],
      headers: {
        idempotencyKey: await paymentIdempotencyUuid(paymentId),
      },
    }),
  });
  if (response.ok) {
    return true;
  }
  try {
    const payload = (await response.json()) as { code?: string };
    return payload.code === "duplicate_parameter";
  } catch {
    return false;
  }
}
