# Landing Page Audit — thereservemethod.com

**Source:** 18-page PDF export supplied by the owner, 2026-12-08 13:06.
**Method:** every page read, then each product claim checked against this repository.
**Live URL:** `https://www.thereservemethod.com` (from the export footer)

The page is **not in this repository.** It is built and deployed elsewhere. Everything
below is read from the export; nothing here is a code change yet.

---

## Headline finding — the page and the app disagree about what Reserve Black costs

Page 16, "Choose your access", offers two things:

| Page 16 says | `src/lib/saas-config.ts` says |
| --- | --- |
| Founding lifetime — $54.99 once, "Reserve Black, for as long as Reserve Lab runs" | no such offer exists |
| Monthly — **$24.99/mo, "Full Reserve Black access"**, 7 days free | **$24/mo is Reserve Signature.** Reserve Black is **$79/mo** |

The string `24.99` appears **nowhere** in the codebase. The live page is selling full
Reserve Black for $24.99/mo while the product's own config prices Black at $79/mo and
puts $24/mo on Signature — a tier with a materially smaller feature set.

One of the two is wrong and it is not a copy detail:

- If the page is right, `saas-config.ts` is stale and the $79 tier is fiction.
- If the config is right, the page is advertising Black at roughly a third of its price,
  with a 7-day free trial attached.

It also quietly weakens the founding offer. Anchored against $24.99/mo, $54.99 pays back
in ~2.2 months. Anchored against the $79/mo Black the config describes, it pays back in
under one. The page is anchoring against its own cheapest number.

**Owner decision required before any ad runs.**

---

## Blocking issues

### 1. Scarcity is claimed four times and backed by nothing

Live copy: "LIMITED SPOTS LEFT · ONLY 500 FOUNDING MEMBERSHIPS" (p14), "Limited to 500
founding seats" (p16), "500 MEMBERS AND THAT'S IT" (p15), and "Once all 500 founding
memberships are claimed, this lifetime offer closes and pricing increases" (p15).

There is **no seat counter anywhere in the repository.** No count, no cap, no enforcement.
Every one of those lines is currently unverifiable, and the last one is a forward promise
about price that must actually be honoured.

Either build the counter and show a real number, or drop the numeric claims and keep the
cohort framing qualitative.

### 2. No terms, no refund policy, no support contact

Footer (p18) carries: Get the App, Privacy, Open Source, Member Sign-in, Creators.

The page sells **lifetime access** with no terms defining it, no refund policy, and no
support route. Page 16's "for as long as Reserve Lab runs" is the right instinct but it
is body copy, not a term.

### 3. "500 people get this deal and everyone else missed their chance" (p14)

Agreed with the brief — this should go. It is the only line on the page that sounds
desperate rather than exclusive, and it sits directly above the primary CTA.

### 4. Ten of eighteen pages have blank media regions

Pages 2, 3, 4, 6, 7, 8, 9, 10, 11 and 12 render large empty rounded rectangles where
product imagery and device frames belong. Page 2 is almost entirely empty; the HIM/HER
cards on p3 and the protocol cards on p4 are empty boxes with labels.

The brief assumed a print-export artifact. Plausible — but it is **more than half the
page**, and the proof sections are exactly the ones affected. This must be confirmed
against the live site before spending on traffic. If it reproduces in a browser, the ads
are pointing at a page whose product proof does not render.

---

## The redesign would introduce a compliance violation

The live page asks experience as **"New / Some / Experienced"** (p4). That is clean.

The proposed redesign (§06 of the landing-page brief) changes it to
**"Beginner / Some / Advanced"**, and §02 proposes "Beginner-friendly personalized
onboarding" as public copy.

`CLAUDE.md` bans **Beginner** from public-facing surfaces. The live page is currently
*more* compliant than the page the brief wants to build. Keep New / Some / Experienced.

---

## Session duration — the gap the owner flagged

| Live page (p4) | App (`OnboardingWizard.tsx:299`) |
| --- | --- |
| 45 · 60 · 75+ | 30 · 45 · 60 · 75 · 90 · 120 |

The funnel caps at "75+" while the product reasons about sessions up to 120 minutes.
Owner direction: a **90+** option is required. The page should mirror the engine's full
range rather than a shortened list — the serious-trainee audience this product targets is
exactly the group that trains past 75 minutes, and the current picker reads as if the
product cannot handle them.

---

## What the page gets right — preserve these

The compliance writing is genuinely strong and should not be touched in a conversion pass:

- p11: "Reserve keeps the record. What a result means is a doctor's call."
- p16: "Reserve Lab is a fitness planning and tracking platform, not a medical service. It
  does not diagnose conditions, interpret medical results, or prescribe treatments."
- p10: "The file never leaves your device. Only the numbers you confirm are kept" and
  "Each result beside the range your report printed and the flag your lab wrote" — this
  matches the harm-reduction rules in `CLAUDE.md` almost exactly.
- p4: "Inside the app the fit also asks your age, where you train and any health limits
  before a protocol starts" — honest about what the preview is not.
- p9: "An example day. Yours is built around your own training days, meals and hours."
- No testimonials, no member counts, no transformation claims anywhere. Correct.

## Claims checked and confirmed true

- **Split Architect** (p13) — real: `SplitArchitectPanel.tsx`, `split-architectures.ts`,
  eighteen architectures. It lives inside Training rather than as a top-level module, but
  the capability exists.
- **Pilates** (p15) — real: a `pilates` activity key and a `hybrid-pilates` women's track.
- **Protocol names** Recomp / Long Lines / Runway (p4) — `runway` and `lean-recomp` exist
  as women's tracks.
- **AI Strategist, Program Horizon, Build Studio, Schedule Command, Physique Tracking** —
  all present in the module registry.

## Claim to re-check before launch

p10–11 advertise reading a lab report on your phone and seeing each result beside its
printed range and the lab's flag. Confirm which parts of that render in a **production**
build: `CLAUDE.md` keeps Cycle & Safety, the Bloodwork safety panel and "What this
measures" hidden unless `NEXT_PUBLIC_ENABLE_SAFETY_TOOLS=true`, which stays unset pending
clinician and counsel sign-off. The Bloodwork Log itself is a Reserve Black feature and
is not flag-gated, but the boundary between the two needs to be verified rather than
assumed, because the page sells the reading experience, not the log.

---

## The offer undersells the product

"The Complete Lab" (p13) lists **11 commands**. The product ships **29 modules**.

Absent from the page: My Coach, Response Model, Mesocycle Planner, Peak Physique,
Physique Cockpit, Biomarker Cockpit, Decision Log, Compound Command, War Room, Journal,
Education, Measurements, Progress Photos.

For an offer whose entire value argument is "the entire Lab, yours for life", listing 38%
of it is the cheapest available conversion win on the page.

---

## Lead capture is weaker than the machinery behind it

p18 asks for an email to hear "when anything about Reserve Lab changes — the seats, the
price, or what is inside." That is a company-updates list: it asks the visitor for
something and gives nothing.

`captureLead` (`src/lib/acquisition/leads.ts`) already writes to a `lead_captures` table
with source, referral and affiliate codes. The mechanism for a real high-value content
offer is **already built**. It is being spent on a changelog subscription.

---

## Recommended order

1. **Resolve the $24.99 / $79 contradiction** — owner. Everything downstream inherits it.
2. **Seat counter, or drop the numbers** — the page makes the claim four times today.
3. **Terms, refund policy, support contact** — required before selling lifetime anything.
4. **Confirm the blank media regions** against the live site.
5. Hero and problem-section rework, offer consolidation, full command list, 90+ duration.
6. Replace the newsletter block with a real lead magnet on the existing capture.
