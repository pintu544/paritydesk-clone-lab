# DESIGN — ParityDesk

Audience: Clone Hackathon Round-1 judges scoring architectural clarity; also the builder
using it during the 72h finale as a parity checklist.

Visual language: precision-instrument / blueprint. Dark ink background, blueprint grid,
one accent (signal amber), mono labels for measurements (px, pts), generous type scale.
No generic purple-gradient SaaS look. Cards are flat with hairline borders and corner ticks,
like a drafting sheet. Twin-window motif: reference wireframe vs rebuild wireframe side by side
in the breakpoint simulator.

Layout (desktop): header (title, honest-scope badge, countdowns) → archetype tabs →
two-column: left = component tree + node inspector; right = state model + parity checklist
with score dial → breakpoint simulator (full width) → keyboard tester + edge cases →
proposal export. Mobile: single column, tabs scroll horizontally, simulator scales down.

Stack: Vite + React + TypeScript, no UI library, hand-written CSS. Pure logic in
src/lib/parity.ts (scoring, export, breakpoints) with node:test via tsx or vitest-free
plain tests compiled by tsx. localStorage persistence key paritydesk:v1.

Accessibility: real buttons, aria-pressed on toggles, focus-visible outlines,
prefers-reduced-motion respected, contrast AA on dark.
