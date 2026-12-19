# SPEC — ParityDesk (Clone Hackathon qualifier lab)

## Event facts (verified 20 Dec 2026, official haX.baby page)
- Clone Hackathon by haX.baby: Round 1 idea/architecture proposal + builder profile due
  30 Dec 2026 23:59 IST; shortlist 31 Dec; Round 2 sealed target unseals 3 Jan 2027
  17:17 IST, 72h finale to 6 Jan 17:17 IST. Solo or 1–3 builders, free entry.
- Prizes ₹1,80,000 cash across top 5 (₹80k/50k/30k/15k/5k) per Unstop/Internshala listings.
- Rules: clean-room code only, no scraped bundles/assets, AI tools allowed with disclosure,
  replicas labelled as Clone Hackathon builds, no phishing lookalikes.
- Round 1 rubric emphasis: architectural clarity (component decomposition, routes, data models).

## Honest scope
ParityDesk is a Round-1 qualifier/prep tool built 20 Dec 2026, BEFORE the sealed target
exists. It is NOT a clone of any product and must never be presented as the Round 2 entry.
Round 2 code must be written fresh in the 3–6 Jan window against the unsealed target.
All reference archetypes in the app are generic/synthetic (no brand names, logos, or copied UI).

## Product
One-page interactive studio that turns "how I would rebuild a flagship product" into an
inspectable artefact:
1. Archetype picker — 3 generic synthetic archetypes (board / player / editor).
2. Component tree + layer view; selecting a node shows responsibility, props/state, risks.
3. State model table per archetype (entity, fields, owner, persistence).
4. Parity checklist (layout, interaction, keyboard, responsive, edge cases) — toggleable,
   persisted in localStorage, drives a computed readiness score (never hard-coded).
5. Breakpoint simulator — 1440 / 768 / 390 generic wireframe preview that reflows.
6. Keyboard shortcut tester — captures real key presses, logs matched/unmatched.
7. Edge-case & test plan list per archetype.
8. Proposal export — generates a Round-1 proposal markdown from current state; copy + download.
9. Timeline strip with live countdowns to 30 Dec proposal and 3 Jan unseal.

## Non-goals
No backend, no login, no real product assets, no analytics, no invented metrics/users.
Synthetic data labelled synthetic on screen.

## Acceptance
- `npm test` passes (pure-logic tests: scoring, export, breakpoint class, toggle).
- `npm run build` passes; deployed live URL returns HTTP 200.
- Mobile 390px: no horizontal overflow; controls reachable.
- AI disclosure + "prep tool, not the Round 2 clone" visible on page and in README.
