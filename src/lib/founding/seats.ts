/* ════════════════════════════════════════════════════════════════════════
   FOUNDING 500 — server-side seat enforcement.

   The public offer is "500 founding memberships, $54.99 once, code FOUNDER".
   Three rules follow from that, and they are enforced here and in the
   `founding_memberships` migration rather than in any UI:

     · The cap is the database's. Seats are minted only by the Stripe
       webhook, only for settled payments, only through `claim_founding_seat`.

     · Availability is reported only when it is actually known. When the
       database is unreachable this returns null, and every caller is
       expected to show nothing rather than guess. A fabricated count is
       worse than no count.

     · The access code is a label on the offer, not the thing that grants
       it. Entitlement comes from the payment Stripe confirmed.
   ════════════════════════════════════════════════════════════════════════ */

import { createSupabaseAdminClient } from "@/lib/supabase/server";

export const FOUNDING_SEAT_CAP = 500;
export const FOUNDING_ACCESS_CODE = "FOUNDER";

/** $54.99, in cents. The authoritative amount lives on the Stripe price. */
export const FOUNDING_PRICE_CENTS = 5499;
/** Planned standard lifetime price. Never charged yet — see note below. */
export const PLANNED_STANDARD_LIFETIME_CENTS = 14900;

/**
 * $149 has never been charged. It may be described as the *planned* standard
 * price and never as a former or regular price, and no savings figure derived
 * from it may be presented as a discount off a price that was once available.
 * Owner direction, 2026-12-08.
 */
export const PLANNED_PRICE_IS_NOT_A_FORMER_PRICE = true;

export type FoundingAvailability = {
  /** Null when availability could not be verified. Show nothing in that case. */
  remaining: number | null;
  cap: number;
  soldOut: boolean;
  /** True only when `remaining` came from settled payments in the database. */
  verified: boolean;
};

const UNVERIFIED: FoundingAvailability = {
  remaining: null,
  cap: FOUNDING_SEAT_CAP,
  soldOut: false,
  verified: false,
};

/**
 * Verified remaining seats, derived from settled payments only.
 * Returns `verified: false` with a null count when it cannot be established —
 * callers must then render no availability claim at all.
 */
export async function getFoundingAvailability(): Promise<FoundingAvailability> {
  const admin = createSupabaseAdminClient();
  if (!admin) return UNVERIFIED;

  const { data, error } = await admin.rpc("founding_seats_remaining");
  if (error || typeof data !== "number") return UNVERIFIED;

  const remaining = Math.max(0, Math.min(FOUNDING_SEAT_CAP, data));
  return {
    remaining,
    cap: FOUNDING_SEAT_CAP,
    soldOut: remaining === 0,
    verified: true,
  };
}

/** Whether the FOUNDER code may still be redeemed. Fail closed. */
export async function isFoundingOfferOpen(): Promise<boolean> {
  const availability = await getFoundingAvailability();
  return availability.verified && !availability.soldOut;
}

export type ClaimSeatInput = {
  stripeEventId: string;
  stripeCheckoutSessionId: string;
  stripePaymentIntentId: string | null;
  amountTotalCents: number;
  currency: string;
  userId: string | null;
  email: string | null;
  accessCode: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
};

export type ClaimSeatResult =
  | { ok: true; seatNumber: number; alreadyClaimed: boolean; seatsRemaining: number }
  | { ok: false; code: "sold_out" | "not_configured" | "write_failed"; message: string };

/**
 * Mint a founding seat for a settled payment.
 *
 * Safe to call repeatedly for the same Stripe event: the database returns the
 * existing seat with `alreadyClaimed: true` instead of allocating a second one.
 */
export async function claimFoundingSeat(input: ClaimSeatInput): Promise<ClaimSeatResult> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      ok: false,
      code: "not_configured",
      message: "Supabase is not configured, so the founding seat could not be recorded.",
    };
  }

  const { data, error } = await admin
    .rpc("claim_founding_seat", {
      p_stripe_event_id: input.stripeEventId,
      p_stripe_checkout_session_id: input.stripeCheckoutSessionId,
      p_stripe_payment_intent_id: input.stripePaymentIntentId,
      p_amount_total_cents: input.amountTotalCents,
      p_currency: input.currency,
      p_user_id: input.userId,
      p_email: input.email,
      p_access_code: input.accessCode ?? FOUNDING_ACCESS_CODE,
      p_utm_source: input.utmSource ?? null,
      p_utm_medium: input.utmMedium ?? null,
      p_utm_campaign: input.utmCampaign ?? null,
    })
    .single();

  if (error) {
    if (error.message?.includes("founding_sold_out")) {
      return {
        ok: false,
        code: "sold_out",
        message: "All 500 founding memberships are claimed.",
      };
    }
    return { ok: false, code: "write_failed", message: error.message };
  }

  const row = data as { seat_number: number; already_claimed: boolean; seats_remaining: number } | null;
  if (!row) {
    return { ok: false, code: "write_failed", message: "No seat was returned." };
  }

  return {
    ok: true,
    seatNumber: row.seat_number,
    alreadyClaimed: row.already_claimed,
    seatsRemaining: row.seats_remaining,
  };
}
