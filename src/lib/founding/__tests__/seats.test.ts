/* ════════════════════════════════════════════════════════════════════════
   The Founding 500 offer is a public promise with a number in it. These
   tests cover the properties that keep that promise honest:

     · availability is never guessed — when it cannot be verified, nothing
       is published and checkout stays shut;
     · a replayed Stripe webhook does not mint a second seat;
     · a payment that settles past the cap is reported, not absorbed.
   ════════════════════════════════════════════════════════════════════════ */

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = {
  admin: null as null | { rpc: ReturnType<typeof vi.fn> },
};

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseAdminClient: () => mocks.admin,
}));

import {
  FOUNDING_SEAT_CAP,
  claimFoundingSeat,
  getFoundingAvailability,
  isFoundingOfferOpen,
} from "../seats";

const rpcReturning = (value: unknown, error: unknown = null) => ({
  rpc: vi.fn(() => {
    const result = { data: value, error };
    return Object.assign(Promise.resolve(result), {
      single: () => Promise.resolve(result),
    });
  }),
});

beforeEach(() => {
  mocks.admin = null;
  vi.clearAllMocks();
});

describe("availability is verified or it is not published", () => {
  it("reports nothing when Supabase is not configured", async () => {
    const availability = await getFoundingAvailability();
    expect(availability.verified).toBe(false);
    expect(availability.remaining).toBeNull();
  });

  it("reports nothing when the count cannot be read", async () => {
    mocks.admin = rpcReturning(null, { message: "connection refused" });
    const availability = await getFoundingAvailability();
    expect(availability.verified).toBe(false);
    expect(availability.remaining).toBeNull();
  });

  it("reports a verified count when the database answers", async () => {
    mocks.admin = rpcReturning(437);
    const availability = await getFoundingAvailability();
    expect(availability).toMatchObject({
      verified: true,
      remaining: 437,
      cap: FOUNDING_SEAT_CAP,
      soldOut: false,
    });
  });

  it("marks sold out at zero", async () => {
    mocks.admin = rpcReturning(0);
    const availability = await getFoundingAvailability();
    expect(availability.soldOut).toBe(true);
  });

  it("never publishes a count above the cap or below zero", async () => {
    mocks.admin = rpcReturning(9_000);
    expect((await getFoundingAvailability()).remaining).toBe(FOUNDING_SEAT_CAP);

    mocks.admin = rpcReturning(-12);
    expect((await getFoundingAvailability()).remaining).toBe(0);
  });
});

describe("the offer fails closed", () => {
  it("is shut when availability cannot be verified", async () => {
    expect(await isFoundingOfferOpen()).toBe(false);
  });

  it("is shut when sold out", async () => {
    mocks.admin = rpcReturning(0);
    expect(await isFoundingOfferOpen()).toBe(false);
  });

  it("is open only on a verified, non-zero count", async () => {
    mocks.admin = rpcReturning(1);
    expect(await isFoundingOfferOpen()).toBe(true);
  });
});

describe("minting a seat", () => {
  const payment = {
    stripeEventId: "evt_1",
    stripeCheckoutSessionId: "cs_1",
    stripePaymentIntentId: "pi_1",
    amountTotalCents: 5499,
    currency: "usd",
    userId: null,
    email: "member@example.com",
    accessCode: "FOUNDER",
  };

  it("refuses when Supabase is not configured rather than pretending", async () => {
    const result = await claimFoundingSeat(payment);
    expect(result).toMatchObject({ ok: false, code: "not_configured" });
  });

  it("returns the existing seat when Stripe replays the event", async () => {
    mocks.admin = rpcReturning({ seat_number: 42, already_claimed: true, seats_remaining: 458 });
    const result = await claimFoundingSeat(payment);
    expect(result).toMatchObject({ ok: true, seatNumber: 42, alreadyClaimed: true });
  });

  it("surfaces a sold-out cap instead of allocating a 501st seat", async () => {
    mocks.admin = rpcReturning(null, { message: 'founding_sold_out' });
    const result = await claimFoundingSeat(payment);
    expect(result).toMatchObject({ ok: false, code: "sold_out" });
  });

  it("reports a write failure so the webhook can make Stripe retry", async () => {
    mocks.admin = rpcReturning(null, { message: "deadlock detected" });
    const result = await claimFoundingSeat(payment);
    expect(result).toMatchObject({ ok: false, code: "write_failed" });
  });

  it("passes campaign attribution through to the record", async () => {
    mocks.admin = rpcReturning({ seat_number: 7, already_claimed: false, seats_remaining: 493 });
    await claimFoundingSeat({ ...payment, utmSource: "meta", utmCampaign: "him-cold" });
    expect(mocks.admin!.rpc).toHaveBeenCalledWith(
      "claim_founding_seat",
      expect.objectContaining({ p_utm_source: "meta", p_utm_campaign: "him-cold" }),
    );
  });
});
