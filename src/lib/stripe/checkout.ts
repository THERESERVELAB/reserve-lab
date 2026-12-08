import { serverEnv } from "@/lib/env/server";
import type { CheckoutRequest } from "@/lib/schemas/revenue";
import { getStripeCheckoutStatus, getStripePriceId } from "@/lib/stripe/config";
import { createStripeClient } from "@/lib/stripe/server";
import { FOUNDING_ACCESS_CODE, getFoundingAvailability } from "@/lib/founding/seats";

type AuthenticatedCheckoutRequest = CheckoutRequest & {
  userId: string;
  email: string | null;
};

type AuthenticatedBillingPortalRequest = {
  customerId: string;
};

export type CheckoutSessionResult =
  | {
      ok: true;
      configured: true;
      id: string;
      url: string | null;
    }
  | {
      ok: false;
      configured: false;
      code: "not_configured";
      missing: string[];
      message: string;
    };

export async function createSubscriptionCheckoutSession(request: AuthenticatedCheckoutRequest) {
  const status = getStripeCheckoutStatus(request.tier);
  const stripe = createStripeClient();

  if (!stripe || !status.configured) {
    return {
      ok: false,
      configured: false,
      code: "not_configured",
      missing: status.missing,
      message: "Stripe checkout is not configured yet. Add Stripe keys and tier price IDs to enable live checkout.",
    } satisfies CheckoutSessionResult;
  }

  const appUrl = serverEnv.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: request.email ?? undefined,
      line_items: [
        {
          price: getStripePriceId(request.tier),
          quantity: 1,
        },
      ],
      success_url: `${appUrl}?checkout=success`,
      cancel_url: `${appUrl}?checkout=cancelled`,
      allow_promotion_codes: true,
      subscription_data: {
        metadata: {
          userId: request.userId,
          tier: request.tier,
        },
      },
      metadata: {
        userId: request.userId,
        tier: request.tier,
      },
    });

    return {
      ok: true,
      configured: true,
      id: session.id,
      url: session.url,
    } satisfies CheckoutSessionResult;
  } catch (error) {
    console.warn("Stripe checkout session creation failed.", error instanceof Error ? error.message : error);
    return {
      ok: false,
      configured: false,
      code: "not_configured",
      missing: [],
      message: "Stripe checkout could not create a session. Verify test keys and price IDs.",
    } satisfies CheckoutSessionResult;
  }
}

export async function createBillingPortalSession(request: AuthenticatedBillingPortalRequest) {
  const stripe = createStripeClient();
  const appUrl = serverEnv.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (!stripe || !serverEnv.STRIPE_SECRET_KEY) {
    return {
      ok: false,
      configured: false,
      code: "not_configured",
      missing: ["STRIPE_SECRET_KEY"],
      message: "Stripe billing portal is not configured yet.",
    } as const;
  }

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: request.customerId,
      return_url: `${appUrl}?billing=return`,
    });

    return {
      ok: true,
      configured: true,
      id: session.id,
      url: session.url,
    } as const;
  } catch (error) {
    console.warn("Stripe billing portal creation failed.", error instanceof Error ? error.message : error);
    return {
      ok: false,
      configured: false,
      code: "portal_failed",
      missing: [],
      message: "Stripe billing portal could not create a session. Verify customer id and test configuration.",
    } as const;
  }
}

/* ─── Founding 500 ──────────────────────────────────────────────────────
   A one-time payment, not a subscription. The seat is not reserved here:
   it is minted by the webhook once Stripe confirms the money settled, so a
   session that is created and abandoned consumes nothing.

   The offer is checked before a session is created, and it fails closed —
   if availability cannot be verified, no checkout opens. Selling a 501st
   founding membership is worse than turning away a sale we cannot confirm.
   ──────────────────────────────────────────────────────────────────────── */

type FoundingCheckoutRequest = {
  /** Null for a guest purchase from a campaign landing page. */
  userId: string | null;
  email: string | null;
  accessCode?: string | null;
  utm?: { source?: string | null; medium?: string | null; campaign?: string | null };
};

export type FoundingCheckoutResult =
  | { ok: true; id: string; url: string | null; seatsRemaining: number }
  | {
      ok: false;
      code: "not_configured" | "sold_out" | "unverified" | "stripe_error";
      message: string;
      missing?: string[];
    };

export async function createFoundingCheckoutSession(
  request: FoundingCheckoutRequest,
): Promise<FoundingCheckoutResult> {
  const stripe = createStripeClient();
  const priceId = serverEnv.STRIPE_FOUNDING_PRICE_ID;

  if (!stripe || !priceId) {
    return {
      ok: false,
      code: "not_configured",
      message: "Founding checkout is not configured yet.",
      missing: [
        ...(stripe ? [] : ["STRIPE_SECRET_KEY"]),
        ...(priceId ? [] : ["STRIPE_FOUNDING_PRICE_ID"]),
      ],
    };
  }

  const availability = await getFoundingAvailability();
  if (!availability.verified) {
    return {
      ok: false,
      code: "unverified",
      message: "Founding availability could not be verified, so checkout stayed closed.",
    };
  }
  if (availability.soldOut) {
    return {
      ok: false,
      code: "sold_out",
      message: "All 500 founding memberships are claimed.",
    };
  }

  const appUrl = serverEnv.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const accessCode = request.accessCode ?? FOUNDING_ACCESS_CODE;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: request.email ?? undefined,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}?founding=claimed&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}?founding=cancelled`,
      // The seat is minted from this metadata when the payment settles.
      metadata: {
        purchase: "founding_500",
        access_code: accessCode,
        user_id: request.userId ?? "",
        utm_source: request.utm?.source ?? "",
        utm_medium: request.utm?.medium ?? "",
        utm_campaign: request.utm?.campaign ?? "",
      },
      payment_intent_data: {
        metadata: { purchase: "founding_500", access_code: accessCode },
      },
    });

    return {
      ok: true,
      id: session.id,
      url: session.url,
      seatsRemaining: availability.remaining ?? 0,
    };
  } catch (error) {
    return {
      ok: false,
      code: "stripe_error",
      message: error instanceof Error ? error.message : "Stripe rejected the checkout session.",
    };
  }
}
