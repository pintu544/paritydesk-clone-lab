# ParityDesk — Clone Hackathon Prep Lab

**Live demo:** https://paritydesk-clone-lab.vercel.app

**Honest scope:** ParityDesk is a Round-1 qualifier prep tool built 20 Dec 2026, **BEFORE** the Clone Hackathon sealed target exists. It is **NOT** a clone of any product and must never be presented as the Round 2 entry. Round 2 code must be written fresh in the 3–6 Jan window against the unsealed target.

## What it does

An interactive studio for turning "how I would rebuild a flagship product" into an inspectable architecture artefact for Clone Hackathon Round 1 proposals:

- **Archetype picker:** 3 generic synthetic archetypes (Kanban Board, Music Player, Docs Editor) — no brand names, logos, or copied UI
- **Component tree + inspector:** Select nodes to view responsibilities, props/state, and risks
- **State model table:** Entity definitions with owner and persistence strategy per archetype
- **Parity checklist:** 25 items across layout/interaction/keyboard/responsive/edge categories, persisted to localStorage, drives computed readiness score (never hard-coded)
- **Breakpoint simulator:** 1440/768/390px generic wireframe preview that reflows
- **Keyboard shortcut tester:** Captures real key presses and logs matched shortcuts
- **Edge-case & test plan list:** Per-archetype failure scenarios
- **Proposal export:** Generates Round-1 proposal markdown from current state; copy to clipboard + download .md file
- **Timeline strip:** Live countdowns to 30 Dec proposal deadline and 3 Jan unseal

All reference archetypes are **synthetic/generic** (labelled on screen). No backend, no login, no analytics, no invented metrics.

## Stack

- **Vite** + **React 18** + **TypeScript**
- Hand-written CSS (no UI library, no Tailwind)
- Pure logic in `src/lib/parity.ts` with node:test tests via `tsx`
- localStorage persistence key `paritydesk:v1`

## Architecture

```
src/
├── lib/
│   ├── parity.ts        # Pure logic: archetype data, checklist, scoring, breakpoint, export, toggles
│   └── parity.test.ts   # node:test suite (12 passing)
├── App.tsx              # Main UI: header, tabs, tree+inspector, state table, checklist, simulator, keyboard tester, export
├── styles.css           # Blueprint/precision instrument design (dark, grid, amber accent)
└── main.tsx             # React entry point
```

**Key logic:**
- `computeScore(checkedIds, items)` → percent + per-category breakdown (weighted by item.weight)
- `breakpointClass(width)` → 'mobile' | 'tablet' | 'desktop'
- `toggleId(set, id)` → immutable Set toggle helper
- `buildProposal(archetype, checkedIds)` → markdown string for Round-1 submission

## How to run

```bash
npm install
npm test          # Run tests (tsx --test)
npm run dev       # Dev server (Vite)
npm run build     # Production build
npm run preview   # Preview production build
```

## Verification checklist

- ✅ `npm test` passes (12 tests, 1 suite)
- ✅ `npm run build` passes (TypeScript + Vite)
- ✅ Mobile 390px: no horizontal overflow, controls reachable
- ✅ AI disclosure visible in footer
- ✅ "Prep tool, not the Round 2 clone" badge in header

## Design language

**Precision instrument / blueprint aesthetic:**
- Dark ink background (`#0a0e14`) with subtle 24px grid
- Signal amber accent (`#f5a623`) for scores, active states, CTAs
- Mono labels (px measurements) + generous type scale
- Flat cards with hairline borders + corner tick markers
- Twin-window motif in breakpoint simulator (reference vs rebuild wireframes side by side)
- Accessibility: real buttons, aria-pressed, focus-visible outlines, prefers-reduced-motion respected, AA contrast

## AI disclosure

Built with AI coding assistance (Claude via Kiro). Disclosed per Clone Hackathon rules.

## License

MIT © 2026 Pintu Kumar. For educational/hackathon use. All synthetic archetype data is generic and does not represent any real product.
