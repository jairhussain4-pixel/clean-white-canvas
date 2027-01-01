import { describe, expect, it, beforeEach } from "vitest";

import { enterWithEmail } from "@/lib/server/access";
import { resetStoreForTests } from "@/lib/server/store";

describe("app entry", () => {
  beforeEach(() => {
    resetStoreForTests();
    delete process.env["WHOP_API_KEY"];
  });

  it("lets any email enter and grants Starter when no key is configured", async () => {
    const buyer = await enterWithEmail("anyone@example.com");
    expect(buyer.email).toBe("anyone@example.com");
    expect(buyer.tier).toBe(27);
    expect(buyer.paidTier).toBeNull();
  });
});
