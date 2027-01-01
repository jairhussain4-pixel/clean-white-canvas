import { z } from "zod";

const optionalText = z.string().max(500).optional();
export const campaignSchema = z.object({
  utm_source: optionalText, utm_medium: optionalText, utm_campaign: optionalText,
  utm_content: optionalText, utm_term: optionalText, src: optionalText, sck: optionalText,
  fbp: optionalText, fbc: optionalText, tracking_session_id: z.uuid().optional(),
});
export const trackingEventSchema = z.object({
  eventName: z.enum(["PageView", "Lead", "InitiateCheckout"]),
  eventId: z.uuid(), eventTime: z.number().int().positive(),
  sourceUrl: z.url().max(2048), email: z.email().max(254).optional(),
  firstName: z.string().max(100).optional(), campaign: campaignSchema,
  value: z.number().nonnegative().optional(), currency: z.literal("USD").optional(),
});
export type TrackingEvent = z.infer<typeof trackingEventSchema>;
export const checkoutClaimSchema = z.object({
  paymentId: z.string().regex(/^pay_[A-Za-z0-9]{6,60}$/),
  trackingSessionId: z.uuid(),
});
