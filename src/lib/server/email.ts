import { angelesDeliverablesForAccess, angelesPrintPath } from "@/config/angeles-deliverables";
import { ANGELES_DISCLAIMER, ANGELES_EMAIL_SENDER_NAME } from "@/config/angeles-offer";
import { ANGELS_EN_DISCLAIMER, ANGELS_EN_EMAIL_SENDER_NAME } from "@/config/angels-en-offer";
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

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

export function buildAngelesDeliveryHtml(buyer: BuyerRecord, origin: string): string {
  const items = angelesDeliverablesForAccess(buyer.paidTier !== null)
    .map((item) => {
      const href = `${origin}${angelesPrintPath(buyer.printToken, item.slug)}`;
      return `<li><a href="${escapeHtml(href)}">${escapeHtml(item.title)}</a> — ${escapeHtml(item.description)}</li>`;
    })
    .join("");
  const name = escapeHtml(buyer.firstName || "amigo");
  return `<!doctype html>
<html lang="es">
  <body>
    <p>Hola ${name},</p>
    <p>Tu compra del Mapa del Ángel de la Guarda está confirmada. Aquí tienes tus descargas y enlaces de acceso:</p>
    <ul>${items}</ul>
    <p>Acceso de miembros: <a href="${escapeHtml(origin)}/angeles/app/enter">Abrir la app de miembros</a>. Usa el correo de tu compra.</p>
    <p>${ANGELES_DISCLAIMER}</p>
    <p>¿Necesitas ayuda? Responde a este correo o escribe a ${SUPPORT_EMAIL}.</p>
    <p>${ANGELES_EMAIL_SENDER_NAME}</p>
  </body>
</html>`;
}

export function buildAngelesDeliveryText(buyer: BuyerRecord, origin: string): string {
  const items = angelesDeliverablesForAccess(buyer.paidTier !== null).map((item) => {
    const href = `${origin}${angelesPrintPath(buyer.printToken, item.slug)}`;
    return `${item.title} — ${item.description}\n${href}`;
  }).join("\n\n");
  return [
    `Hola ${buyer.firstName || "amigo"},`,
    "Tu compra del Mapa del Ángel de la Guarda está confirmada. Aquí tienes tus descargas y enlaces de acceso:",
    items,
    `Acceso de miembros: ${origin}/angeles/app/enter\nUsa el correo de tu compra.`,
    ANGELES_DISCLAIMER,
    `¿Necesitas ayuda? Responde a este correo o escribe a ${SUPPORT_EMAIL}.`,
    ANGELES_EMAIL_SENDER_NAME,
  ].join("\n\n");
}

export function buildDeliveryHtml(buyer: BuyerRecord, origin: string): string {
  const items = deliverablesForTier(buyer.tier)
    .map((item) => {
      const href =
        item.personalized && item.kind !== "app"
          ? `${origin}${printPath(buyer.printToken, item.slug)}`
          : `${origin}${item.fileUrl}`;
      return `<li><a href="${escapeHtml(href)}">${escapeHtml(item.title)}</a> — ${escapeHtml(item.description)}</li>`;
    })
    .join("");
  const name = escapeHtml(buyer.firstName || "friend");
  return `<!doctype html>
<html>
  <body>
    <p>Hello ${name},</p>
    <p>Your ${TIER_NAME[buyer.tier]} purchase is confirmed. Here are your downloads and access links:</p>
    <ul>${items}</ul>
    <p>Member access: <a href="${escapeHtml(origin)}/app/enter">Open the member app</a>. Use the email address from your purchase.</p>
    <p>${DISCLAIMER}</p>
    <p>Need help? Reply to this email or write to ${SUPPORT_EMAIL}.</p>
    <p>Guardian Angel Reading</p>
  </body>
</html>`;
}

export function buildDeliveryText(buyer: BuyerRecord, origin: string): string {
  const items = deliverablesForTier(buyer.tier).map((item) => {
    const href = item.personalized && item.kind !== "app"
      ? `${origin}${printPath(buyer.printToken, item.slug)}`
      : `${origin}${item.fileUrl}`;
    return `${item.title} — ${item.description}\n${href}`;
  }).join("\n\n");
  return [
    `Hello ${buyer.firstName || "friend"},`,
    `Your ${TIER_NAME[buyer.tier]} purchase is confirmed. Here are your downloads and access links:`,
    items,
    `Member access: ${origin}/app/enter\nUse the email address from your purchase.`,
    DISCLAIMER,
    `Need help? Reply to this email or write to ${SUPPORT_EMAIL}.`,
    "Guardian Angel Reading",
  ].join("\n\n");
}

export async function sendDeliveryEmail(
  buyer: BuyerRecord,
  origin: string,
  paymentId: string,
  funnel: "guardian-angel" | "angeles" | "angels" = "guardian-angel",
): Promise<boolean> {
  const apiKey = process.env["BREVO_API_KEY"]?.trim();
  const lovableKey = process.env["LOVABLE_API_KEY"]?.trim();
  if (!apiKey || !lovableKey) {
    return false;
  }
  try {
    const response = await fetch("https://connector-gateway.lovable.dev/brevo/smtp/email", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: funnel === "angeles" ? ANGELES_EMAIL_SENDER_NAME : funnel === "angels" ? ANGELS_EN_EMAIL_SENDER_NAME : EMAIL_SENDER_NAME,
          email: EMAIL_SENDER_ADDRESS,
        },
        to: [{ email: buyer.email, name: buyer.firstName || buyer.email }],
        subject:
          funnel === "angeles"
            ? "Tu Mapa del Ángel de la Guarda: descargas y acceso"
            : funnel === "angels"
              ? "Your Guardian Angel Map: Downloads & Member Access"
              : `Your ${TIER_NAME[buyer.tier]} purchase: downloads and access`,
        htmlContent:
          funnel === "angeles" ? buildAngelesDeliveryHtml(buyer, origin) : funnel === "angels" ? buildDeliveryHtml(buyer, origin).replace(/\/app\/enter/g, "/angels/app/enter") : buildDeliveryHtml(buyer, origin),
        textContent:
          funnel === "angeles" ? buildAngelesDeliveryText(buyer, origin) : funnel === "angels" ? buildDeliveryText(buyer, origin).replace(/\/app\/enter/g, "/angels/app/enter") : buildDeliveryText(buyer, origin),
        replyTo: {
          name: funnel === "angeles" ? ANGELES_EMAIL_SENDER_NAME : EMAIL_SENDER_NAME,
          email: SUPPORT_EMAIL,
        },
        // A single payment tag keeps Brevo's event.tag unambiguous on retries.
        tags: [paymentTag(paymentId)],
        headers: {
          idempotencyKey: await paymentIdempotencyUuid(paymentId),
        },
      }),
    });
    if (response.ok) {
      return true;
    }
    const errorBody = await response.text();
    console.error(`Brevo delivery failed [${response.status}]: ${errorBody}`);
    return false;
  } catch {
    console.error("Brevo delivery failed: network or response error");
    return false;
  }
}
