import { describe, expect, it, beforeEach } from "vitest";

import { enterWithEmail } from "@/lib/server/access";
import {
  buyerFromSession,
  payloadFromBuyer,
  readSession,
  readSignedPayload,
  sessionCookie,
  signSession,
} from "@/lib/server/session";
import { paymentIdempotencyUuid, paymentTag } from "@/lib/server/idempotency";

describe("app entry", () => {
  beforeEach(() => {
    delete process.env["WHOP_API_KEY"];
  });

  it("lets any email enter and grants Starter when no key is configured", async () => {
    const buyer = await enterWithEmail("anyone@example.com");
    expect(buyer.email).toBe("anyone@example.com");
    expect(buyer.tier).toBe(27);
    expect(buyer.paidTier).toBeNull();
  });

  it("keeps the buyer inside a signed session cookie", async () => {
    const buyer = await enterWithEmail("cookie@example.com");
    const token = await signSession(
      payloadFromBuyer({
        ...buyer,
        firstName: "Maria",
        sign: "Pisces",
        birthDate: "1978-03-04",
      }),
    );
    const cookie = sessionCookie(token).split(";")[0] ?? "";
    const session = await readSession(cookie);
    expect(session?.email).toBe("cookie@example.com");
    expect(session?.firstName).toBe("Maria");
    expect(session?.birthDate).toBe("1978-03-04");
    const restored = await buyerFromSession(session!);
    const printed = await readSignedPayload(restored.printToken);
    expect(printed?.sign).toBe("Pisces");
  });

  it("derives a stable Brevo idempotency key and payment tag", async () => {
    expect(paymentTag("pay_123")).toBe("ga-pay-pay_123");
    await expect(paymentIdempotencyUuid("pay_123")).resolves.toBe(
      await paymentIdempotencyUuid("pay_123"),
    );
  });
});
