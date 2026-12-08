# Conflicts Register

Mandatory before any offer, price, or funnel copy. Every item here is a conflict between
the proposed campaign and what Reserve Lab actually ships. Each is **open** until the
owner rules. Do not write copy that depends on an open item.

Verified against the repo on 2026-12-08.

## C1 — The Founding 500 offer: RULED 2026-12-08 (owner direction)

**Decision: build the $54.99 one-time lifetime offer as written.** The owner was shown
the margin and tier-naming concerns below and ruled to proceed. Do not reopen this in a
later session; it is settled direction, not an oversight.

**Consequences now in scope, flowing from the ruling:**

- The offer's feature list is **Reserve Black's** list, so Founding 500 prices Black at
  $54.99 in perpetuity. Confirmed as intended unless the owner says otherwise.
- Stripe needs `mode: 'payment'` — `createSubscriptionCheckoutSession` cannot serve this
- Checkout must accept **cold traffic**; today it requires an authenticated user (C2)
- A terms page must define what "lifetime" obligates. Approved public wording from the
  landing-page brief: *"Lifetime access applies for as long as Reserve Lab operates."*
- A real seat counter is required before any "500" or remaining-seats number is published (C3, §3 of the compliance wall)
- `saas-config.ts` keeps $24/mo and $79/mo; the founding offer sits beside them, and the
  monthly option is removed from the primary purchase decision while it is unavailable

**Retained for the record — the original conflict:**

**Proposed:** "The Founding 500 — your entire fitness system, yours for life. $54.99
one-time, no recurring membership fees. Limited to 500."

**Shipped** (`src/lib/saas-config.ts`, the source of truth):

- Reserve Signature — **$24/mo** recurring
- Reserve Black — **$79/mo** recurring

The string "Founding", the number 500, and the price 54.99 appear **nowhere** in the
repository. This is not a copy change. It is a business-model change:

- $54.99 once is **less than one month** of Reserve Black.
- Reserve Lab carries recurring per-member cost — AI Strategist inference, OCR, Supabase
  storage, photo vault. A lifetime price with recurring cost is negative margin at some
  horizon; the §08 model explicitly excludes "lifetime servicing expenses", which is the
  term that decides whether the offer is solvent.
- `CLAUDE.md` restricts **public pricing names** to Reserve Signature and Reserve Black.
  Whether "Founding 500" is a permitted *cohort* name or a forbidden *third tier* is an
  owner ruling, not an inference.

**Blocked until ruled:** all offer copy, the §08 financial model, the landing page, the
campaign name `RL | US | SALES | FOUNDING 500`.

## C2 — Checkout cannot take this offer (OPEN, engineering)

`src/app/api/stripe/checkout/route.ts` calls `createSubscriptionCheckoutSession`.
**Subscription mode only.** A one-time lifetime purchase needs Stripe `mode: 'payment'`,
which does not exist.

Worse for the funnel: that route begins with `requireRequestUser`. **Checkout requires an
already-authenticated user.** The proposed Funnel A — ad → landing page → demo → offer →
checkout → customer — cannot run. A cold visitor cannot buy. They must create an account
first, and nothing in the funnel accounts for that step.

This will read as a creative failure in the dashboard. It is not. It is a missing route.

## C3 — There is no landing page (OPEN, engineering)

The entire app ships three pages: `/`, `/privacy`, `/open-source`. There is no marketing
page and no pricing page. Every ad in the plan points at a destination that does not
exist. Checklist item "Mobile landing page optimized" is not a polish task; it is a build.

## C4 — Legal surface is one page (OPEN, legal)

Only `/privacy` exists. No terms of service, no refund policy. A **lifetime** membership
promise with no terms is the single most expensive unforced error available here: the
promise is perpetual, the obligation undefined. Meta also conditions some commerce
delivery on these pages existing.

## C5 — AI "creator" ads are synthetic endorsements (OPEN, high risk)

Ads 02 and 04 are creator-led: a person saying "nobody tells you what to do after buying
a gym membership", then demonstrating the app. Generated with Higgsfield, that person is
not a customer and does not exist.

The plan's own rule — "do not fabricate customer testimonials" — forbids this. A
synthetic person delivering first-person experience **is** a fabricated endorsement,
regardless of production method.

**Permitted alternative:** the same footage with no first-person user claim. A voice
describing the problem in the second person ("nobody tells you…") over product
demonstration carries no endorsement. The moment the speaker implies *they* use it and it
worked, it is fabricated. Keep the line out of the speaker's mouth, or disclose the
synthetic performer plainly.

## C6 — Banned public words are inside the proposed copy (OPEN, copy fix, easy)

`CLAUDE.md` forbids public-facing: Core, Basic, Starter, Entry, Lite, Standard,
**Beginner**.

Violations in the plan as written:

- §02 — "**Beginner**-friendly personalized onboarding"
- AD 03 — "20 lbs or 40 lbs? How are **beginners** supposed to know?"
- §03 — "Female **beginner** creator", "Male **beginner** creator" (internal labels, fine;
  must not survive into copy)

Rewrite the hooks without the word. AD 03's underlying insight — nobody tells you what
weight to start with — is strong and survives the edit intact.

## C7 — Meta tracking on a health product (OPEN, privacy-critical)

No pixel exists anywhere in the repo today. Before one is added:

Reserve Lab holds bloodwork, compound history, and physique photographs. A browser pixel
inside the authenticated app shell can transmit health-adjacent signals through page
paths and event names alone. This is the exact pattern that has produced regulatory action
against health services elsewhere.

**Required posture:**

- Pixel on marketing surfaces only — never inside the app shell, never on any
  authenticated route
- Prefer **server-side CAPI** for purchase events. The scaffolding already exists:
  `trackServerEvent` (`src/lib/analytics/events`), `captureLead` and `captureAttribution`
  (`src/lib/acquisition/leads`)
- Never send a marker, compound, condition, photo, or any health field — not as an event
  name, not as a parameter, not as a URL path
- Event names must be commerce-only: lead, checkout started, purchase

## C8 — Naming (CLOSED, trivial)

The product's display name is **Reserve Lab**. Both pasted plans write "Reserve LAB"
throughout. Use Reserve Lab in every public surface.

## What is actually ready

Credit where due — these are real and verified:

- **Stripe subscriptions**: checkout, webhook, and portal routes all exist
- **Lead capture**: `captureLead` writes to a `lead_captures` table with source, referral,
  and affiliate codes — Funnel B's front door is partly built
- **Attribution**: `/api/acquisition/attribution` exists and resolves a verified user
- **Server-side analytics**: `trackServerEvent` with a `PRODUCT_EVENTS` catalogue
- **Higgsfield production access**: confirmed live this session — ultra plan, 3,010
  credits, which matches the §09 allocation of 3,000
