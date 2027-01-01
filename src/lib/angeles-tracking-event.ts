import { z } from "zod";

import { campaignSchema } from "@/lib/tracking-event";

export const angelesTrackingEventSchema = z.object({
  eventName: z.enum(["PageView", "ViewContent", "Lead", "InitiateCheckout"]),
  eventId: z.uuid(),
  eventTime: z.number().int().positive(),
  sourceUrl: z.url().max(2048),
  email: z.email().max(254).optional(),
  firstName: z.string().max(100).optional(),
  campaign: campaignSchema,
  value: z.number().nonnegative().optional(),
  currency: z.literal("USD").optional(),
});

export type AngelesTrackingEvent = z.infer<typeof angelesTrackingEventSchema>;
