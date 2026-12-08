# The Compliance Wall

Mandatory on every acquisition pass. This is not a tone preference. Reserve Lab serves
enhanced athletes and handles bloodwork, so marketing copy sits closer to regulated
speech than fitness marketing normally does. `CLAUDE.md` governs; this file translates it
into the specific moves direct response will try to make.

## 1. Direct response's reflexes, and which are banned here

| The reflex | Status | Why |
| --- | --- | --- |
| Before/after transformation imagery | **Banned as proof** | Implies a typical result. No guaranteed-results claims. |
| "Lose 20lb in 6 weeks" specificity | **Banned** | Outcome promise. |
| "Fix your low testosterone / your hormones are why" | **Banned** | Medical claim and implied diagnosis. |
| Any dose, cycle, compound, or stack angle | **Banned** | Hard rule, no exceptions, no approval path. |
| "Doctor-approved", "clinically proven" | **Banned** | Unverifiable and a medical claim. |
| Fabricated testimonial or review | **Banned** | Also unlawful in most markets. |
| Invented statistic ("87% of lifters…") | **Banned** | Fabrication. Cite or cut. |
| Countdown timer that resets on reload | **Banned** | Invented urgency. |
| "Only 12 seats left" with no counter | **Banned** | Invented scarcity. See §3. |
| Named athlete, coach, or federation | **Banned** | Hard rule in public surfaces. |
| Ad styled as independent press or editorial | **Banned** | Impersonating a publisher; conceals the commercial relationship. |
| Curiosity headline | **Allowed** | Carries no claim. The workhorse. |
| Problem articulation | **Allowed** | Describing a frustration is not promising an outcome. |
| Mechanism explanation ("here is how the system organises it") | **Allowed** | Describes the product, claims nothing. |
| Founder-led, first-person story | **Allowed** | Must be true and must not imply a member result. |
| Raw, unpolished production | **Allowed and encouraged** | Format, not a claim. |
| Honest demonstration of a shipped screen | **Allowed, strongest asset** | Shows, does not promise. |

## 2. The feature-flag trap

This is the failure mode most likely to be missed, because it looks like ordinary
feature marketing.

Production builds **hide** Cycle & Safety, the Bloodwork safety panel, and "What this
measures" unless `NEXT_PUBLIC_ENABLE_SAFETY_TOOLS=true`, and `CLAUDE.md` says keep it
unset in production until clinician and counsel sign-off (`src/lib/launch/safety-tools.ts`).

Therefore:

- **No ad, page, or email may advertise those surfaces** while the flag is unset. A
  member who buys on that promise lands on a product that does not show it. That is a
  dead CTA at the scale of the whole funnel.
- Compound risk profiles remain `pending-clinician-review`. Marketing may not describe
  them as reviewed, verified, clinical, or safe.
- Before any ad names a feature, confirm it renders in a production build for the tier
  the ad sells.

**Check, every time:** does this creative promise anything behind a flag?

## 3. Scarcity must be mechanical

A seat count, a cohort cap, or a deadline is publishable **only** when a real system
produces the number and the campaign honours it when it hits zero. No such counter
exists in the repo today. Until one does, cohort framing must be qualitative and true
("the founding group", "early members") with no number attached.

An expiring price is honest only if the price actually rises and stays risen.

## 4. Audience labels vs public copy

`CLAUDE.md` forbids public-facing use of: Core, Basic, Starter, Entry, Lite, Standard,
Beginner. These may appear in internal targeting notes. They may never appear in a
headline, lead-magnet title, landing page, or email subject.

So "The 30-Day Fitness Blueprint — for beginners" is an internal note. The public title
drops the label entirely.

## 5. Feature lists must match the tier being sold

Shipped truth, `src/lib/saas-config.ts`:

- **Reserve Signature — $24/mo:** Apex, Training, Nutrition, Schedule, Recovery, progress
  tracking and check-ins, measurements, daily execution
- **Reserve Black — $79/mo:** everything above, plus Personal Command, Advanced
  Protocols, Advanced Hypertrophy Output, AI Strategist, Progress Photo Vault, Bloodwork
  Log, Supplement Logbook, premium dashboard intelligence, full personalisation

An ad that lists Bloodwork Log or the photo vault is selling **Black**, not Signature.
Mixing the lists understates the price or oversells the tier. Both are misrepresentation.

## 6. The escalation line

Every Reserve safety surface routes to a human. Marketing must never position Reserve
Lab as a substitute for a clinician, and must never imply it clears, approves, or
monitors anyone's health on their behalf. Reserve Lab keeps the record. The member and
their clinician make the decisions.

## 7. The pre-publish gate

An ad ships only when every line is true:

1. No claim of outcome, diagnosis, dose, or clearance
2. Every number, quote, and name is real and sourced
3. Every feature named renders in production for the tier sold
4. Any scarcity is backed by a live counter
5. The offer and price match a verified, owner-confirmed offer
6. No banned public-facing word, no real athlete name, no publisher impersonation
7. Owner has approved the creative and the spend

Fail any one, the creative does not run. Record which one failed and return it.
