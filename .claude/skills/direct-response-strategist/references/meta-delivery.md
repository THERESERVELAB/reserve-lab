# Meta Delivery Mechanics

How Meta distributes ads, and what that means at Reserve Lab's budget. Read with
`compliance-wall.md` before any campaign configuration.

## Verification status — read first

The architecture claims below (Andromeda retrieval, the GEM foundation model, an October
2026 engineering update describing ~100× retrieval throughput) arrived via a pasted brief
produced by **another AI assistant**, citing Meta engineering publications that **have not
been opened from this session**. Treat the specific figures as unverified.

What is long-established and safe to rely on:

- Meta's **Performance 5** guidance exists and says roughly what the brief says
- The auction ranks on **bid × estimated action rate × ad quality**, not bid alone
- The learning phase benchmark of **~50 optimisation events in 7 days** is real,
  long-standing guidance
- Pixel + CAPI deduplication guidance is real

The strategic conclusions in this file hold whether or not the Andromeda figures are
accurate, which is why they are safe to act on. Do not repeat the figures as fact.

## The structural conclusion: creative diversity is the targeting lever

Retrieval and ranking systems match *creative* to *people*. Thirty near-identical ads give
the system one signal thirty times. Seven genuinely different messages give it seven
chances to find seven different audiences.

This is the single most actionable idea across all three briefs, and it independently
confirms the barbell strategy: **diversity of message beats volume of variation.** It also
condemns the 20-near-identical-poster approach twice over, on different grounds.

## The learning-phase problem, stated honestly

At a $20 target CPA:

| | |
| --- | --- |
| Weekly budget at $10/day | $70 |
| Expected purchases | ~3.5 |
| Learning-phase benchmark | ~50 events / 7 days |
| Daily budget to reach it | ~$143 |

We are at roughly **7%** of the volume that purchase-optimised delivery wants.

**What follows from this — and it reframes the 30-day plan.** A purchase-optimised
campaign with almost no conversion events has almost nothing to learn from. Delivery will
be erratic, and CPA across a handful of sales will not be a readable number.

So be explicit about what $10/day can and cannot buy:

- **Can be learned at $10/day:** which hook stops the scroll, which creative earns the
  click, cost per click, video retention, which concept is directionally alive. These run
  on *clicks and views*, which $70/week produces in readable quantity.
- **Cannot be learned at $10/day:** reliable CPA, reliable ROAS, which creative sells
  best, whether the offer converts. Two or three purchases is not a sample. Treating it as
  one is the most likely way this campaign produces a confident wrong conclusion.

Phase 1 is a **creative screening test**, not an acquisition campaign. Judge it on hooks
and clicks. Hold the purchase verdict until either the budget or the time horizon is large
enough to earn one. The brief already says most of this; this file says what to *do* about
it.

## Campaign architecture

Simplification is correct and matches Performance 5: one campaign, one ad set, three
genuinely different creatives, broad audience, Advantage+ placements where eligible,
highest-volume bidding. Consolidate signal rather than fragmenting a small budget across
ad sets.

Minimise edits. Every significant change can restart learning, which at this budget means
discarding the little signal accumulated.

## The auction, and where we can actually compete

| Factor | Our position |
| --- | --- |
| Bid | Weakest. We will lose any contest decided on money. |
| Estimated action rate | Competitive. Real problems, specific hooks, honest product. |
| Ad quality incl. post-click experience | **Our opening** — and currently our worst liability, because no landing page exists at all. |

Note the asymmetry: the one auction factor we could genuinely win is the one we have not
built. A landing page is not downstream of the creative work; it is the creative work's
multiplier. The brief's own scenario table makes the point — the move from 1% to 4%
purchase rate changes CPA by 10×, and that is a landing-page variable, not an ad variable.

## Diagnosis before reaction

Match the symptom to the layer before changing anything:

| Signal | Layer to investigate |
| --- | --- |
| High CPM | Competition, audience width, ad quality |
| Low 3s / retention | Opening hook, first frame, pacing |
| Good retention, low CTR | Relevance of the promise to the click |
| Good CTR, few landing visits | Load speed, broken link, redirect |
| Visits, no checkout starts | Offer clarity, price presentation, trust |
| Checkout starts, no purchases | Payment failure, **auth-gated checkout** (see conflicts C2), trust |
| Sales with refunds | Expectation set by the ad vs what onboarding delivers |
| CPA rising over time | Creative fatigue, frequency, competition |

Verified CAC against **Stripe** revenue is the primary metric. Meta's attributed numbers
are a secondary source and will disagree; reconcile Meta, site analytics and Stripe rather
than trusting one.

## Kill / hold / scale — proposals only

Claude never changes a budget, pauses an ad, or alters a campaign autonomously. These are
recommendations for owner decision:

- **Stop now:** broken checkout, tracking error, policy violation
- **Review creative:** ~$15–25 spent with consistently weak engagement
- **Review funnel:** ~$40–50 spent with funnel activity but no purchase
- **Hold:** promising activity, insufficient data — the default state at this budget
- **Scale:** repeated verified sales inside a sustainable CPA, in ~15–20% steps
- **Duplicate:** new hooks around a proven message, not new colourways

At $70/week these thresholds are reached in days, not hours. Resist acting on one day.

## Tracking posture — non-negotiable

See `compliance-wall.md` §7 and `reserve-conflicts.md` C7. In summary:

- Marketing surfaces only. **No pixel on any authenticated route, ever.**
- Prefer server-side CAPI for purchases, built on the existing `trackServerEvent` and
  `captureAttribution` scaffolding
- Commerce event names only — lead, checkout started, purchase
- Confirm the domain's classification in Events Manager **before** launch. A health
  classification can restrict which events are eligible at all, and that is a
  launch-blocking unknown, not a detail
- Never transmit a marker, compound, condition, photo or any health field; never attempt
  to work around a restriction
