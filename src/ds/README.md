# DS Integration Kit (vendored in `src/ds/`)

This folder is a drop-in kit from the Desired Solutions public-tools suite. It
turns CanvasForge into a lead-generating node of the DS ecosystem without
changing CanvasForge's own branding, UX, state, or data model.

## What it adds

1. **DSFooter** — a minimal brand bar under the existing CanvasForge footer:
   "A tool by Desired Solutions · DFV·RRSS·ARM Scorecard · What should DS help
   me with?". Opens the routing quiz when clicked.
2. **RoutingQuizModal** — 3 questions → recommends the right DS venture
   (QDefence, ProductizeYou, Clow, SkatteForge, DeepTechX, or Funding Dashboard).
3. **EmailCaptureModal + useDSExportGate** — the first PDF/JSON export per
   session opens a one-field modal: email in exchange for the export. Skippable,
   fail-open.
4. **useDSEvents** — fires `tool_opened`, `completed`, `exported`, `routed`,
   `captured` via `sendBeacon` to one shared DS endpoint, so ARM is one SQL view
   across every tool in the suite.
5. **ventures.ts** — single source of truth for the routing map; edit here,
   propagates to every DS tool.

## How it's wired

- `src/App.tsx` wraps the app with `<DSProvider tool="bmc-agent"
  ventureHints={["gtm","team"]}>` and mounts `<DSFooter />` under the existing
  footer.
- `handleExportJSON` and `handleExportPDF` go through `gate()` from
  `useDSExportGate` — one line change per handler.
- Nothing else in CanvasForge is touched.

## Env vars

See `.env.example` at the repo root. Fail-open: missing vars → DS footer still
renders (attribution + routing quiz), capture + analytics no-op.

## Updating the kit

The canonical copy lives in the DS public-tools suite. To update here:

```
cp -R <path-to-kit>/src/* src/ds/
```

The ventures map in `ventures.ts` can be edited here if CanvasForge wants a
CanvasForge-specific override; prefer upstreaming so every DS tool stays in sync.
