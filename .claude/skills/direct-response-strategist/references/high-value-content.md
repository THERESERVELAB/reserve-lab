# The High-Value Content Offer

**The principle.** Cold traffic rarely buys on first contact. Give something genuinely
valuable first, free, that both helps on its own and demonstrates the methodology. The
exchange is an email, consented. Suby's term: the High-Value Content Offer.

The bar: it must be worth paying for. Anything that reads as a brochure fails — it costs
the trust it was meant to buy.

## Reserve Lab status: these do not exist yet

The pasted plan calls the Body Recomp Blueprint and others "our existing" lead magnets.
**None of them is in the repository.** Treat the list as a production backlog, not an
inventory.

## The backlog, with the naming constraint applied

| Working title | Audience (internal only) |
| --- | --- |
| The 30-Day Starting Protocol | first-time structured trainees |
| The Body Recomposition Blueprint | physique-focused |
| The 30-Minute Training Protocol | time-constrained professionals |
| The Glute Development Blueprint | lower-body focus |
| The Nutrition Intelligence Guide | nutrition-confused |
| The January Protocol | new-year intake |

Audience labels are internal. The banned public words — Beginner, Basic, Starter, Core,
Entry, Lite, Standard — may not appear in a title, headline, subject line, or landing
page. Note "30-Day **Starting** Protocol" is itself borderline; prefer a title that
describes the content rather than the reader's level.

## Compliance rules for the content itself

A lead magnet is a Reserve Lab publication and carries the full compliance wall:

- Training and nutrition structure: **allowed**
- Dose, cycle, compound, or supplement guidance: **banned**, no exception
- Any medical framing, marker interpretation, or outcome promise: **banned**
- Where a reader's question is clinical, the document routes to a clinician

## What already works in our favour

`captureLead` (`src/lib/acquisition/leads.ts`) writes to a `lead_captures` table with
source, referral code and affiliate code, and fires a `leadCaptured` analytics event.
Funnel B's capture mechanism is partly built. What is missing is the document, the landing
page, and the consent language.
