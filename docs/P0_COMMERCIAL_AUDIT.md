# Reserve Lab — P0 Commercial & Entitlement Audit

Date: 2026-12-08
Scope: pricing, entitlements, billing, Founding 500 enforcement, coaching operability, live site.
Method: direct inspection of `THERESERVELAB/reserve-lab` @ `1150815`, and instrumented
Playwright capture of `https://www.thereservemethod.com/` (desktop 1440x900, mobile 390x844).

Every claim below is evidence-backed. Where evidence was unobtainable, it says so.

---

## A. BLOCKER — the live site is not built from this repository

| Live route | Present in this repo? |
|---|---|
| `/` (marketing landing) | No — `/` here is the logged-in dashboard (`Command Center \| Reserve Lab`) |
| `/coaching` | Absent |
| `/creators` | Absent |
| `/install` | Absent |
| `/sign-in` | Absent |
| `/privacy`, `/open-source` | Present |

`grep -rln "founding" src/` returns **nothing**, yet the live site sells "FOUNDING 500 · $54.99
ONCE · LIFETIME ACCESS" in the hero.

**Conclusion:** the production marketing site is deployed from a different codebase.
`THERESERVELAB/reserve-lab-private` exists and was pushed 2026-12-08T18:48Z. Attaching it was
denied by the auto-mode classifier (`Unauthorized Access`), so its contents are unverified.

**Consequence:** the landing-page work items (hero copy, duration selector, eight-department
ecosystem, pricing display) target code not present in this session. They cannot be executed here.

---

## B. Live site audit — COMPLETE

| Metric | Desktop | Mobile |
|---|---|---|
| HTTP | 200 | 200 |
| LCP | **3448 ms** | 932 ms |
| CLS | 0 | 0 |
| Images | 25 | 25 |
| Videos | 4 | 4 |
| Console errors | 0 | 0 |
| Failed requests | 0 | 0 |

- `h1` = "Your body. Your blueprint."
- All referenced assets return 200 in 0.15–0.55 s.
- Videos: `muted`, `playsinline`, `preload="none"`, **all four carry posters**, posters serve 200.
  This is correct bandwidth hygiene, not a defect.
- Desktop LCP 3448 ms is above the 2500 ms "good" threshold and is the one real performance
  finding. Mobile is healthy.

### The PDF's blank media regions are print-export artifacts

Initial instrumented passes reported "7 of 25 images broken" on both viewports. **That reading was
wrong** — an artifact of the measurement, not the site. Scrolling fast (120 ms per 400 px) and
returning to the top never gives `loading="lazy"` images their load window, and `currentSrc` then
reports an unchosen `w=3840` srcset candidate. When each image is scrolled into view and held for
4 s, it completes (`complete: true`) and resolves to `w=750` / `w=1920`.

Combined with 0 failed requests and all assets serving 200, the live imagery is healthy.
**No live loading failure corresponds to the PDF's blank regions.**

---

## C. Pricing is divergent three ways

| | Signature / monthly | Black / lifetime | Founding 500 | Elite | Coaching add-on |
|---|---|---|---|---|---|
| **Approved model** | $24.99/mo | $149 once | $54.99 once | $97/mo | $72/mo |
| **Live site** | $24.99/mo (7-day trial) | $54.99 once = "lifetime Reserve Black" | $54.99 once | — | — |
| **This repo** (`saas-config.ts`) | $24/mo | $79/mo | — | — | — |

- `$79` appears 6× in `src/lib/saas-config.ts`. Owner ruling: *"Do not use $79 as a price anchor
  unless it is a genuine, established price."* It is still the repo's configured Black price.
- `$149`, `$97`, `$72` appear **nowhere** — not live, not in the repo.
- Live copy says "Monthly membership opens shortly. The founding seat is open now." — monthly is
  not yet purchasable.
- Stripe price IDs are optional env vars (`STRIPE_CORE_PRICE_ID` etc.); the real amounts live in
  Stripe and are **not visible from this session**. The strings above are display copy only.

---

## D. The entitlement model cannot express the approved architecture

Two parallel, incompatible tier enums coexist:

```ts
// src/lib/saas-config.ts
type SubscriptionTier = "core" | "pro" | "elite";
const TIER_RANK = { core: 0, pro: 1, elite: 2 };
isFeatureEnabled = TIER_RANK[tier] >= TIER_RANK[featureDef.tier];

// src/lib/coaching/entitlements.ts
type ReserveTier = "core" | "premium_personal" | "premium_coach";
tierRank = premium_coach ? 2 : premium_personal ? 1 : 0;
```

Both are **linear ladders**. The approved model is **two-axis** — software (monthly | lifetime)
× coaching (none | add-on | Elite). A lifetime member with no coaching and a monthly member with
coaching cannot both be represented on one rank scale.

`"lifetime"` appears nowhere in `src/`.

**This is a structural change, not a config change.**

---

## E. One-time payments grant nothing

- `src/app/api/stripe/checkout/route.ts` calls `createSubscriptionCheckoutSession` — **subscription
  mode only**. There is no `mode: 'payment'` path.
- `src/app/api/stripe/webhook/route.ts` handles exactly three events:
  `customer.subscription.created | updated | deleted`.
  There is **no `checkout.session.completed` handler**.

A $54.99 or $149 one-time purchase would therefore grant no entitlement in this codebase.

*Caveat:* if the live checkout is served by the other repository, its behaviour is unverified.
This must be confirmed against whatever code actually serves production before launch.

## F. Cold traffic cannot buy

`checkout/route.ts` begins with `requireRequestUser(request)`. Checkout requires an authenticated
Supabase user, so paid traffic must create an account before it can pay. For a $10/day acquisition
test this is a material funnel constraint.

---

## G. Founding 500 has no enforcement, and the scarcity claim is unbacked

Live page asserts:
- "LIMITED SPOTS LEFT · ONLY 500 FOUNDING MEMBERSHIPS"
- "Once all 500 founding memberships are claimed, this lifetime offer closes and pricing increases"

In this repository there is **no seat counter, no cap, no reservation logic, and no migration** —
`supabase/migrations/` ends at `0008_member_state_guard.sql` with nothing for founding or lifetime.

To the owner's standing rule — *"Do not claim limited remaining availability without supporting
data"* — the claim is currently unsupported by any enforcement I can find.

**Good:** no fabricated seat count is displayed. No "137 of 500 claimed" anywhere. The page asserts
a cap without inventing a number, which is the safer of the two failure modes.

**Required before launch** (design, not yet built): verified-payment seat ledger, unique constraint
on seat number, idempotency on Stripe event id, concurrency-safe allocation (`SELECT ... FOR UPDATE`
or a unique-index insert race), and remaining-count derived from settled payments only.

---

## H. Coaching is advertised live but is not operational

The live `/coaching` page sells one-to-one coaching: *"Someone writes your week, watches what you
actually do with it, and answers it the next week."*

In this repository, the coach command center is **browser-local only**:

- Persistence is `localStorage` + `BroadcastChannel` (`src/lib/coaching/storage.ts`) — same-browser
  multi-tab sync.
- **Zero `fetch()` calls in any file under `src/components/coaching/`.**
- There is **no coaching API route** (`src/app/api/` has none).
- Nothing under `src/lib/coaching/` references Supabase.
- `member.tier` is assigned only in `src/lib/coaching/fixtures.ts` — demo data.
- Permission checks run in the repository layer **in the browser**; the module's own header says
  they mirror "how Supabase RLS will behave later."

A coach and an athlete on two different devices cannot see each other's data. There is no server.

Against the owner's constraints — *"Do not advertise coaching functionality that is not
operational"* and *"Prevent coaches from accessing unassigned members or unauthorized sensitive
records"* — **Reserve Elite ($97/mo) and the coaching add-on ($72/mo) cannot be sold until coaching
has a server-side data plane with real authorization.** Client-side permission checks are not a
security boundary.

The build quality is high (20 components, prescriptions, check-in review, live-day overrides,
permission isolation tests). The gap is the data plane, not the product design.

---

## I. Lead capture fails silently

`src/lib/acquisition/leads.ts` → `captureLead()` returns
`{ ok: true, persisted: false, mode: "local_fallback", reason: "not_configured" }`
when Supabase is unconfigured, and `/api/leads` returns HTTP 200 regardless.

Paid traffic's leads would be discarded while the client receives a success response. Verify
`SUPABASE_SERVICE_ROLE_KEY` is set in production before any spend.

---

## Launch gates

| # | Gate | Status |
|---|---|---|
| 1 | Confirm which repo serves production | **Blocked** — attach denied |
| 2 | Two-axis entitlement model | Not built |
| 3 | `checkout.session.completed` + `mode: 'payment'` | Not built |
| 4 | Founding 500 seat enforcement | Not built |
| 5 | Coaching server data plane + RBAC | Not built — **blocks $97 / $72** |
| 6 | Reconcile $79 / $24 → $24.99 / $149 | Not done |
| 7 | Verify lead capture persists in prod | Unverified |
| 8 | Desktop LCP 3448 ms | Open |
| 9 | Guest checkout for cold traffic | Open |

Nothing here was changed. This document is findings only.
