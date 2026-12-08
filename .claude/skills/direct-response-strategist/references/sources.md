# Sources and Verification Status

Written so a later session can tell what is sourced from what, and does not inherit
another assistant's browsing as though it were verified fact.

## How this material arrived

Two long briefs were pasted into a Claude Code session on 2026-12-08. Both were produced
by **another AI assistant** — the embedded links carry `utm_source=chatgpt.com` and the
images are hosted on `images.openai.com`. The briefs are the owner's direction. Their
*citations* are second-hand.

**Nothing in the source list below has been opened or verified from this session.**

## Status by claim

| Claim | Status |
| --- | --- |
| Sabri Suby founded King Kong and wrote *Sell Like Crazy* | Consistent with general knowledge; not independently checked here |
| The named principles — Godfather Offer, Larger Market Formula, High-Value Content Offer, Magic Lantern | Widely circulated as his framework in summaries of the book; wording here follows the pasted brief, not a verified transcript |
| The Barbell Creative Strategy, attributed to a Sept 2026 training | **Unverified.** Attributed to a video nobody in this session has watched. Sound as a hypothesis; the attribution is not confirmed. |
| "3% are buying now" | **Heuristic, not data.** Lineage: Chet Holmes' buyer's pyramid and Eugene Schwartz's awareness stages. Never present as a Reserve Lab figure. |
| Suby's reported spend and revenue figures ($200M, $300M) | **Unaudited promotional claims.** Do not repeat them anywhere, internally or externally, as fact. |
| The five YouTube links | **Unverified.** Not fetched. Titles and dates are as pasted. |
| King Kong swipe-file PDF | **Unverified** but plausible as a real lead magnet on their own domain |
| admanage.ai, runneth.com, adswipefile.com, sprites.ai ad archives | **Unverified and low-confidence.** Several of these may not exist or may not hold what the brief claims. Check before building a research database on them. |
| §07 performance benchmarks (CTR, CPC, CAC, ROAS) | **Working guesses**, labelled as such in the brief. Not industry data. Do not quote as benchmarks. |
| §08 financial model | **Illustrative only**, and rests on an offer that does not exist. See `reserve-conflicts.md` C1. |

## Facts this session did verify directly

Checked against the repository and live connectors on 2026-12-08:

- Shipped pricing is $24/mo Signature and $79/mo Black — `src/lib/saas-config.ts`
- "Founding", "500" and "54.99" appear nowhere in the repo
- Stripe checkout is subscription-mode only and requires an authenticated user
- The app ships three pages: `/`, `/privacy`, `/open-source` — no landing or pricing page
- No Meta pixel or any ad-tracking code exists anywhere
- Lead capture, attribution and server-side analytics do exist and work
- Higgsfield: connected, ultra plan, 3,010 credits
- No marketing directory, no "BEAST MODE" infrastructure, no 20 static ads, and no
  Higgsfield video blueprint exist in this repository

## Standing rule on sourcing

Suby's methodology is a set of **testing hypotheses**. It was built at spend levels
hundreds of times Reserve Lab's and in categories without Reserve's compliance exposure.
When Reserve Lab's own measured data disagrees with the methodology, the data wins — see
the authority order in `SKILL.md`.

Verify a source before citing it in an artifact. Mark anything unverified as unverified,
every time, including in internal documents. The cost of one fabricated citation in a
compliance-sensitive product is larger than everything this methodology can earn.
