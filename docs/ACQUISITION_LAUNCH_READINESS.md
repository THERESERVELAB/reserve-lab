# Acquisition Launch Readiness — Operation January Takeover

**Audit date:** 2026-12-08 (updated same day: offer ruled, landing page located)
**Audited against:** the 12-item launch checklist in the BEAST MODE brief
**Method:** direct inspection of this repository and live connectors. No claim below is
taken from the briefs; each was checked.
**Governing rules:** `.claude/skills/direct-response-strategist/` and `CLAUDE.md`

---

## Verdict

**Steps 1 and 2 of the execution order can start today. Steps 3, 4 and 5 cannot.**

Creative work — competitor research, the seven personas, the 12 concepts, the three
launch creatives — is unblocked and ungated. It can proceed in parallel with everything
below.

Funnel engineering, tracking and campaign preparation are blocked on **one owner decision
and three builds**. Not on effort, and not on more strategy. The briefs are strategically
sound; the gap is that the things they assume exist, mostly do not.

The 0% self-assessment in the brief was accurate.

---

## Checklist status

| # | Item | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Adaptive training engine verified | **Not assessed** | Outside this audit's scope; needs its own pass |
| 2 | Competitor research completed | **Not started** — unblocked | No marketing directory exists in the repo |
| 3 | Higgsfield production access confirmed | **DONE** | Connected, ultra plan, 3,010 credits — matches the 3,000-credit allocation |
| 4 | Three launch creatives approved | **Not started** — unblocked for concepting, gated for final copy | Final copy needs the offer (item 6) |
| 5 | Mobile landing page optimised | **BLOCKED — does not exist** | App ships 3 pages: `/`, `/privacy`, `/open-source`. No marketing or pricing page |
| 6 | Founding 500 pricing verified | **RULED 2026-12-08** — $54.99 lifetime, build as written | Shipped: $24/mo + $79/mo (`src/lib/saas-config.ts`). "Founding", "500", "54.99" appear nowhere |
| 7 | Checkout and onboarding tested | **BLOCKED — wrong mode, and auth-gated** | `createSubscriptionCheckoutSession` is subscription-only; route requires `requireRequestUser` |
| 8 | Legal pages approved | **BLOCKED — one of three exists** | Only `/privacy`. No terms, no refund policy |
| 9 | Meta tracking eligibility verified | **Not started** | Zero pixel/CAPI code in the repo. Domain classification unknown |
| 10 | Stripe revenue reporting tested | **Partial** | Checkout, webhook and portal routes exist; reconciliation to Meta not built |
| 11 | Campaign configured | **Blocked by 5–9** | Cannot configure against a destination and offer that do not exist |
| 12 | Final spending authorisation | **Owner** | Not Claude's to give or assume |

---

## The three hard blockers

### B1 — RESOLVED 2026-12-08: build the $54.99 lifetime as written

Owner ruled after review. Creative and landing-page copy are unblocked and may be written
against $54.99 one-time, Reserve Black access, "lifetime access applies for as long as
Reserve Lab operates".

What the ruling now requires built: Stripe `mode: 'payment'`, a cold-traffic checkout
path, a terms page defining lifetime, a refund policy, and a real seat counter before any
"500" number is shown publicly.

The original analysis is kept below, because the margin question it raises survives the
ruling as an operating risk to monitor, not as an open decision.

The Founding 500 at $54.99 lifetime is absent from the codebase and contradicts the
shipped $24/mo and $79/mo tiers. It is a business-model decision, not copy:

- $54.99 once is less than one month of Reserve Black
- Reserve Lab carries recurring per-member cost — AI inference, OCR, storage, photo vault
- The brief's own financial model excludes "lifetime servicing expenses", which is the
  term that determines whether the offer is solvent
- `CLAUDE.md` limits public pricing names to Reserve Signature and Reserve Black; whether
  "Founding 500" is a permitted cohort label or a forbidden third tier is an owner ruling

Everything downstream — landing page, ad copy, campaign name, the §08 model, the CPA
targets — inherits this decision. By the Godfather Offer principle's own logic, producing
creative before the offer is settled is backwards.

### B2 — The funnel has no middle (engineering)

The proposed path is: ad → landing page → demonstration → offer → checkout → customer.

Two steps of that do not exist, and one is broken for cold traffic:

- **No landing page.** Every ad points nowhere.
- **Checkout requires an existing authenticated account.** A visitor from an ad cannot
  buy. They must sign up first, and no step in the funnel accounts for it.
- **A one-time purchase is not implemented.** Stripe `mode: 'payment'` does not exist.

This matters beyond the build cost: it would surface in Ads Manager as poor conversion
and be misread as a creative failure. Launching before this is fixed buys a wrong answer
with real money.

### B3 — Tracking on a health product (privacy-critical, needs care not speed)

No tracking code exists today, which is the right starting point. Before any is added:

Reserve Lab holds bloodwork, compound history and physique photographs. A browser pixel
inside the authenticated shell can leak health-adjacent signal through nothing more than
page paths and event names. Required posture: marketing surfaces only, never an
authenticated route; prefer server-side CAPI on the existing `trackServerEvent` and
`captureAttribution` scaffolding; commerce event names only; and confirm the domain's
classification in Events Manager before launch, since a health classification can
restrict event eligibility outright.

---

## Two findings the briefs did not catch

**The AI creator problem.** Ads 02 and 04 put a Higgsfield-generated person on camera
saying "nobody tells you what to do after buying a gym membership", then demonstrating the
app. That person is not a customer. A synthetic performer delivering first-person
experience is a fabricated endorsement — which the brief's own rules forbid. The footage
is salvageable: keep the first-person claim out of the speaker's mouth, or disclose the
synthetic performer plainly. Full note in the skill's conflicts register (C5).

**The feature-flag trap.** Production hides Cycle & Safety, the Bloodwork safety panel and
"What this measures" unless `NEXT_PUBLIC_ENABLE_SAFETY_TOOLS=true`, which `CLAUDE.md` says
stays unset until clinician and counsel sign-off. No ad, page or email may advertise those
surfaces while the flag is unset — a member who buys on that promise lands on a product
that does not show it.

Also: "beginner" appears in proposed public copy (§02 and AD 03). It is on `CLAUDE.md`'s
banned public-word list. Easy fix — AD 03's insight survives the edit intact.

---

## What $10/day actually buys

The third brief's own arithmetic is the most important number in the set: ~3.5 purchases
per week against a ~50-event learning benchmark, needing ~$143/day to reach it. We are at
roughly 7% of the volume purchase-optimised delivery wants.

So name the experiment honestly:

- **Phase 1 is a creative screening test.** It can read hooks, clicks, cost per click and
  video retention — all of which $70/week produces in usable quantity.
- **It cannot read CPA, ROAS or which creative sells.** Two or three purchases is not a
  sample. The main risk at this budget is not wasted spend; it is a confident wrong
  conclusion drawn from four data points.

Judge Phase 1 on clicks. Earn the purchase verdict later.

---

## Recommended sequence

1. **Owner rules on the offer** (B1). Unblocks everything.
2. **Build the landing page and the checkout path for whatever the offer becomes** (B2) —
   including the cold-traffic route. This is also the highest-leverage lever on CPA: the
   brief's own table shows purchase rate moving CPA by 10×.
3. **Terms and refund policy** (B3/item 8) — required before a lifetime promise ships.
4. **Tracking, server-side first**, with Events Manager classification confirmed.
5. **Creative production** — runs in parallel from now, final copy locked after step 1.
6. **Campaign configuration**, then the owner's spend authorisation.

Steps 1–4 are unglamorous and they are the campaign. The creative is ready to move first
and will be waiting on them.


---

## Addendum — 2026-12-08, later the same day

### The landing page is not in this repository

A fourth brief audits an 18-page PDF export of a live landing page: hero "Your Body. Your
Blueprint.", a "Sound Familiar?" section on page 5, Personal Command on pages 3–5,
advanced records on pages 10–12, the offer on pages 13–14, a newsletter block on page 18,
and a $24.99/mo tier marked "opening shortly".

**None of it is in this repository.** A repo-wide search for "Sound Familiar", "Your Body.
Your Blueprint", "Founding 500" and "54.99" returns only the files written today. The repo
holds one commit, two branches, three pages — `/` (the Command Center app shell),
`/privacy` and `/open-source` — and no PDF.

So the landing page exists outside this clone. Most likely uncommitted on the owner's
Windows working tree, and/or deployed. Three ways to reach it:

1. **Vercel** — a team scope `the-reserve-lab-s-projects`
   (`team_wRLt5dCK1grtzbu7b0jf107F`) exists but this connection is not authorized for it.
   An approval link was generated for the owner. Once approved, the live page can be read
   and audited directly, which beats working from a PDF.
2. **Push it** — commit the landing page from the local tree so it is reviewable as code.
3. **Remote Control** — `final-boss-athlete-clean` is in the list on computer `TONY` but
   is not offered to cloud sessions, so it cannot be requested from here.

Until one of these lands, the landing-page overhaul cannot be implemented — only planned.
The §14 execution prompt asks for before/after screenshots against a baseline, and no
baseline is reachable.

### Session duration: the app is already correct

The brief's Personal Command mockup offers 30 / 45 / 60 minutes per workout. The shipped
product already offers more — `SESSION_DURATION_OPTIONS = [30, 45, 60, 75, 90, 120]`
(`src/components/onboarding/OnboardingWizard.tsx:299`) — and `sessionDurationMin` is a
number the prescription engine reasons about directly.

Implementing the mockup as drawn would **remove** 75, 90 and 120 from the funnel and
misrepresent the product to exactly the serious-trainee audience Reserve Lab is built for.
The landing page must mirror all six options. Owner confirmed 90+ must be present.
