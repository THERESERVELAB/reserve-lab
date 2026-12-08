# FOUNDER — Founding 500 Promotional Engine

Owner direction, 2026-12-08. FOUNDER is the access code for the **existing**
$54.99 Founding 500 promotion. It is not an additional discount layer, and it
replaces the previously proposed UNLOCK codes.

## The offer

| | |
|---|---|
| Access code | `FOUNDER` |
| Founding price | **$54.99 once** |
| Planned standard lifetime price | $149 — **never yet charged** |
| Cap | **500** founding memberships |
| Grants | Complete Reserve Black ecosystem, no recurring software fees |
| Campaigns | One code across HIM and HER; separate performance via UTM only |

---

## What is built in this repository

### 1. The cap is a database constraint

`supabase/migrations/0009_founding_memberships.sql`

- `seat_number` is `UNIQUE` and `CHECK (between 1 and 500)`. A 501st seat is
  not a bug to be caught — it is an `INSERT` Postgres refuses.
- Allocation runs under `pg_advisory_xact_lock`, so two simultaneous payments
  cannot read the same "next free seat". The lock releases on commit *or* abort.
- `stripe_event_id` and `stripe_checkout_session_id` are both `UNIQUE`, so
  Stripe's webhook retries cannot mint a second seat for one payment.
- A revoked seat number is not silently reissued to a different person while
  the original holder still carries that number.
- RLS: a member reads only their own row. Seats are written by the webhook's
  service role only; `claim_founding_seat` is revoked from `anon`/`authenticated`.
- `founding_seats_remaining()` returns a count and nothing else, so the public
  figure cannot be used to enumerate members.

### 2. Seats are minted only from settled payments

`src/app/api/stripe/webhook/route.ts` now handles `checkout.session.completed`
(previously it handled only `customer.subscription.*`, which is why one-time
payments granted nothing).

A seat is claimed only when `metadata.purchase === "founding_500"` **and**
`payment_status === "paid"`. If the seat cannot be recorded for a payment that
settled, the route returns **500 so Stripe retries** — a charged member must
never be silently lost. If a payment settles past the cap, it is logged as
requiring a refund rather than absorbed.

### 3. Availability is verified or it is not shown

`src/lib/founding/seats.ts`, `GET /api/founding/availability`

Returns `{ remaining, cap, soldOut, verified }`. **When the count cannot be
established, `verified` is `false` and `remaining` is `null`** — the client must
then render no availability claim at all. This is the mechanism behind the
owner's rule *"Display actual remaining availability only when verified. Never
fabricate countdowns, purchases or scarcity."*

### 4. Checkout fails closed

`createFoundingCheckoutSession` (`src/lib/stripe/checkout.ts`),
`POST /api/founding/checkout`

`mode: "payment"`, not subscription. Checkout refuses to open when the offer is
sold out **or when availability cannot be verified**. Turning away a sale we
cannot confirm is cheaper than selling a 501st founding membership.

Unlike subscription checkout, this does **not** require an account — the offer
is the entry point for cold campaign traffic. Stripe collects the email; the
seat links to an account on first sign-in with that address.

UTM parameters ride on the session metadata into the seat record, which is how
HIM and HER are told apart without separate codes.

### 5. Tests

`src/lib/founding/__tests__/seats.test.ts` — 13 passing. Covers: nothing
published when unverified, fail-closed when unconfigured or sold out, clamping,
idempotent replay returning the existing seat, sold-out surfaced rather than
allocated, write failures reported so Stripe retries, UTM passthrough.

---

## What is NOT built, and why

**The landing page, the checkout animation and the code-redemption sequence are
not in this repository.** `thereservemethod.com` serves `/coaching`, `/creators`,
`/install` and `/sign-in`; none of those routes exist here, and the string
"founding" appears nowhere in `src/`. This repo is the member application.

So the six-step ACCESS GRANTED sequence, the price animation and the FOUNDER
code card have to be built wherever the marketing site lives. The API contract
above is what they should call:

```
GET  /api/founding/availability  ->  { remaining, cap, soldOut, verified }
POST /api/founding/checkout      ->  { ok, id, url, seatsRemaining }
```

**Rule for the animation:** step 4 ("final price animates to $54.99") must
animate to a price the server confirmed, and step 2's auto-apply must be gated
on `verified && !soldOut`. An animation that shows ACCESS GRANTED before the
server has agreed is a fabricated scarcity signal.

---

## Stripe setup required (test mode first)

1. Create a **one-time** price of $54.99 USD on the Reserve Black lifetime
   product. Set `STRIPE_FOUNDING_PRICE_ID` to it.
2. Point the webhook endpoint at `/api/stripe/webhook` and **enable
   `checkout.session.completed`** — it is not enabled today.
3. Set `SUPABASE_SERVICE_ROLE_KEY`, or every seat claim fails closed.
4. Apply migration `0009`.

`FOUNDER` is a *label on the offer*, not a Stripe coupon. The $54.99 price is
the price. Entitlement comes from the payment Stripe confirmed, never from the
code string — so a visitor who finds the code cannot mint a seat.

## Test-mode validation plan

Run all of these in Stripe test mode before any activation.

| # | Case | Expected |
|---|---|---|
| 1 | Happy path purchase | Seat 1 minted, `already_claimed: false` |
| 2 | Replay the same webhook event | Same seat, `already_claimed: true`, no new row |
| 3 | Two simultaneous purchases | Two distinct seats, no duplicate `seat_number` |
| 4 | Abandon checkout | No row; availability unchanged |
| 5 | Seed 500 claimed rows, then purchase | Checkout refuses with `sold_out` (409) |
| 6 | Payment settles past cap | Logged for refund; webhook does not 500 |
| 7 | `SUPABASE_SERVICE_ROLE_KEY` unset | Checkout refuses (`unverified`); nothing published |
| 8 | Supabase unreachable mid-session | `verified: false`; page shows no count |
| 9 | Refund a founding payment | Seat marked, availability recalculated |
| 10 | UTM attribution | `utm_*` present on the seat row |

Case 3 is the one that matters most — run it with real concurrency, not
sequentially.

---

## Compliance notes

**$149 is a planned price, never charged.** It may be presented only as the
*planned* standard price. It must not be shown as a former, regular or
"was" price, and no strikethrough treatment may imply it was once available.
This is enforced in code only by convention (`PLANNED_PRICE_IS_NOT_A_FORMER_PRICE`
documents it); the real control is editorial.

**The "63% below" figure is computed against a price no one has paid.** On the
landing page, attached to the word "planned", that is defensible. As an *ad*
claim it is weaker ground — a savings percentage against a never-charged
reference price is the pattern FTC guidance on deceptive reference pricing
targets, and Meta rejects on it. Recommendation: keep the percentage off the
ad creative and let the page carry the comparison with "planned" attached.
**Owner decision pending.**

**Deactivation.** When the 500th seat is claimed, `founding_seats_remaining()`
returns 0, `isFoundingOfferOpen()` goes false and checkout refuses — automatically.
Transitioning the public page to standard pricing is a separate, manual step
that has to happen wherever the marketing site lives.

**Never transmit health data to Meta.** UTM attribution carries campaign
identifiers only. No module, marker, compound or health field is on that path.

---

## Open items

| Item | Status |
|---|---|
| Landing page, animation, code card | **Blocked** — different repository |
| Stripe one-time price + webhook event | Not configured |
| Migration 0009 applied | Not applied |
| Test-mode validation (10 cases) | Not run |
| "63% below" in ad creative | **Owner decision** |
| Linking a guest seat to an account on sign-in | Not built |
| Refund → seat release policy | Not decided |

Nothing here has been activated. No live billing was touched.
