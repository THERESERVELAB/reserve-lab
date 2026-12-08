import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { serverEnv } from "@/lib/env/server";
import { getStripeWebhookStatus } from "@/lib/stripe/config";
import { createStripeClient } from "@/lib/stripe/server";
import { upsertSubscriptionFromStripe } from "@/lib/stripe/subscriptions";
import { claimFoundingSeat } from "@/lib/founding/seats";

export async function POST(request: Request) {
  const status = getStripeWebhookStatus();
  const stripe = createStripeClient();

  if (!stripe || !status.configured || !serverEnv.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      {
        received: false,
        code: "not_configured",
        missing: status.missing,
        message: "Stripe webhook verification is not configured yet.",
      },
      { status: 503 },
    );
  }

  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      serverEnv.STRIPE_WEBHOOK_SECRET,
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "Invalid Stripe webhook signature",
        details: error instanceof Error ? error.message : "Verification failed",
      },
      { status: 400 },
    );
  }

  let entitlementSync: Awaited<ReturnType<typeof upsertSubscriptionFromStripe>> | null = null;
  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    entitlementSync = await upsertSubscriptionFromStripe(event.data.object);
  }

  /* One-time purchases. A Founding 500 seat is minted here and nowhere else:
     only after Stripe has confirmed the session is paid. The claim is
     idempotent on the event id, so Stripe's retries cannot mint a second
     seat for the same payment. */
  let foundingClaim: Awaited<ReturnType<typeof claimFoundingSeat>> | null = null;
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const isFounding = session.metadata?.purchase === "founding_500";
    const isPaid = session.payment_status === "paid";

    if (isFounding && isPaid) {
      foundingClaim = await claimFoundingSeat({
        stripeEventId: event.id,
        stripeCheckoutSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : (session.payment_intent?.id ?? null),
        amountTotalCents: session.amount_total ?? 0,
        currency: session.currency ?? "usd",
        userId: session.metadata?.user_id || null,
        email: session.customer_details?.email ?? session.customer_email ?? null,
        accessCode: session.metadata?.access_code ?? null,
        utmSource: session.metadata?.utm_source || null,
        utmMedium: session.metadata?.utm_medium || null,
        utmCampaign: session.metadata?.utm_campaign || null,
      });

      /* A paid session we could not record is a real incident: the member
         has been charged. Return 500 so Stripe retries the event. */
      if (!foundingClaim.ok && foundingClaim.code !== "sold_out") {
        console.error("Founding seat could not be recorded for a paid session", {
          sessionId: session.id,
          code: foundingClaim.code,
        });
        return NextResponse.json(
          { received: false, foundingClaim },
          { status: 500 },
        );
      }

      if (!foundingClaim.ok && foundingClaim.code === "sold_out") {
        console.error("A founding payment settled after the cap was reached — refund required", {
          sessionId: session.id,
          paymentIntent: session.payment_intent,
        });
      }
    }
  }

  return NextResponse.json({ received: true, entitlementSync, foundingClaim });
}
