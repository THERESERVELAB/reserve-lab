import { NextResponse } from "next/server";

import { createFoundingCheckoutSession } from "@/lib/stripe/checkout";
import { resolveRequestUserId } from "@/lib/supabase/route-auth";

/**
 * Open a Founding 500 checkout.
 *
 * Unlike subscription checkout this does not require an account: the offer is
 * the entry point for cold campaign traffic, and Stripe collects the email.
 * The seat is minted by the webhook after the payment settles, and is linked
 * to an account on first sign-in with that email.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    accessCode?: string;
    utm?: { source?: string; medium?: string; campaign?: string };
  };

  // Present when the visitor happens to be signed in; never required.
  const userId = await resolveRequestUserId(request);

  const result = await createFoundingCheckoutSession({
    userId: userId ?? null,
    email: body.email ?? null,
    accessCode: body.accessCode ?? null,
    utm: body.utm,
  });

  if (!result.ok) {
    const status = result.code === "sold_out" ? 409 : result.code === "stripe_error" ? 502 : 503;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result);
}
