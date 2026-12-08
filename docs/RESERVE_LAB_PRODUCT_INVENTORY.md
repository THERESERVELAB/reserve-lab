# Reserve Lab — Product Inventory

Verified from source on 2026-12-08. Authority: `src/lib/modules/registry.ts`
(module registry) and `src/lib/saas-config.ts` (tiers and feature map).
29 shipped modules, each with a real built view.

## What it is

A premium dark-mode physique transformation and performance platform for serious
gym-goers and enhanced athletes. Tracking, education, health awareness and trend
observation across training, nutrition, physique, recovery, photos, measurements,
bloodwork, biomarkers, compound history, symptoms and support stack.

Display name: **Reserve Lab**. Package slug: `final-boss-athlete`.
Public product language may use THE RESERVE METHOD.

## Platforms

- Web — Next.js 16 App Router
- iOS and Android — native builds via Capacitor (`ios/`, `android/`, `mobile/`)

## Pricing (shipped)

- **Reserve Signature — $24/mo.** "Private Daily Performance OS"
- **Reserve Black — $79/mo.** "Full Private Command System"

These are the only two public tier names. Internal ranks are core / pro / elite;
pro and elite both resolve to Reserve Black.

Owner-ruled 2026-12-08: a **Founding 500** offer at **$54.99 one-time**, granting
Reserve Black for as long as Reserve Lab operates. Not yet built — see
`docs/ACQUISITION_LAUNCH_READINESS.md`.

## Foundation — included in Reserve Signature

| Module | What it does |
| --- | --- |
| Apex Command | The operating system at a glance — status, mission, next best action |
| Personal Command | Mission, protocol, timeline and commitment — the path everything else organises around |
| Program Horizon | Complete training direction projected from today: every week of the block, why it was chosen, what would change it |
| Response Model | How your body responds — patterns learned from your own completed training, and what it recommends changing |
| Training Command | Full session lifecycle: pre-session, primer, live, recovery, handoff |
| Nutrition Command | Macros, hydration, signature meals, grocery adherence |
| Recovery Command | Sleep, hydration, mobility, stress, recovery reserve trends |
| Schedule Command | Daily operating plan — training window, meal timing, recovery window, conflicts |
| Build Studio | Build your player and your week — custom schedules, custom sessions, ranked recommendations |
| My Coach | Coaching connection — member-controlled permissions, plan review, live-day decisions, coach channel |

Also in Signature: Measurements, Journal, Education, Settings.

## Reserve Select — included in Reserve Black

| Module | What it does |
| --- | --- |
| Physique Command | Physique scoring, composition trends, check-in observations |
| Progress Photos | Photo timeline, comparisons, capture metadata |
| Bloodwork Log | Lab panel logs and biomarker trend storage for clinician review. Log-only |
| Compound Command | Observational compound and support-stack logging. No prescriptions, no dosing |
| Enhanced Monitor | Observational health-awareness tracking for compound history and symptoms. Log-only, opt-in |

## Reserve Signature tier — the flagship layer, in Reserve Black

| Module | What it does |
| --- | --- |
| Physique Cockpit | Symmetry, lagging-muscle analysis, composition trends |
| Mesocycle Planner | Block planning, specialization phases, volume orchestration |
| Biomarker Cockpit | Observational biomarker panels. No diagnosis, no medical recommendations |
| Decision Log | Every plan change Reserve made or the member approved, with the evidence behind it |
| Peak Physique | Peak-week workflow — hydration, sodium, carb response, posing cadence |
| AI Strategist | Reads the operating system and converts data into direction |

## Reserve Women — opt-in, flag-gated

| Module | Scope |
| --- | --- |
| Cycle Command | Cycle-aware tracking and calendar estimates. Estimate-only, not medical prediction |
| Fertility Command | Optional lifestyle optimization. No diagnosis, interpretation or protocols |
| Pregnancy Command | Optional lifestyle module — nutrition, hydration, recovery, milestones by trimester |

## Community and Library

War Room (community channels for training discussion and accountability), Journal,
Education, Settings.

## Personalization inputs

Primary goal, training experience, training days per week, session duration
(**30 / 45 / 60 / 75 / 90 / 120 minutes**), preferred split, weak points, equipment
access, gym environment, occupation load, recovery capacity, body weight, training age.

`sessionDurationMin` is a number the prescription engine reasons about directly — it
has distinct rules at ≤45 minutes and is tested up to 90.

## Integrations and infrastructure

- **WHOOP** — connected health source (`src/lib/devices/whoop.ts`)
- **Stripe** — subscription checkout, webhook and billing portal
- **Supabase** — auth and data, with row-level security verification scripts
- **OpenAI** — powers the coaching engine (`openai` ^6.38.0)
- On-device OCR for lab reports — runs in the browser from Reserve's own origin;
  files and pasted text are never stored or uploaded
- Lead capture, acquisition attribution and server-side product analytics
- Open-source attribution at `/open-source`, with a license audit that fails on
  licenses outside its allowlist

## Safety and compliance posture

This is a differentiator, and it constrains how the product may be described.

Enhanced modules are **observational tracking only**. Reserve Lab never generates
cycles, peptide protocols, dosages, medical advice, stack suggestions, cycle planning
or protocol optimization. It does not diagnose, name a condition, say what caused a
result, or issue "safe to continue" verdicts.

What it does do: tracks the member's own stated cycle; shows publicly sourced,
cited compound risk profiles (marked pending clinician review); compares a lab result
to the reference range printed on the member's own report and carries the lab's own
flag; shows trends. Every safety surface routes to a human — clinician, urgent care,
911 / 988.

Risk intelligence opens only after the member accepts the current safety
acknowledgement, including confirming they are 18 or older.

**Not live in production:** Cycle & Safety, the Bloodwork safety panel and
"What this measures" are hidden unless `NEXT_PUBLIC_ENABLE_SAFETY_TOOLS=true`, which
stays unset pending clinician and counsel sign-off. The Support Plan inside Support
Stack and the Research tab in Compound Command are live for all members by owner
exception, still behind the safety acknowledgement.

## Stack

Next.js 16 App Router, TypeScript, Tailwind CSS v4, Framer Motion, Recharts, Zustand,
Lucide React, Supabase, Capacitor, Playwright, Vitest.

## Language rules

- Public tier names: Reserve Signature and Reserve Black only
- Never public-facing: Core, Basic, Starter, Entry, Lite, Standard, Beginner
- No real athlete, coach or federation names in public UI
- No guaranteed-results claims
