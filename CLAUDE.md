# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — run the Vite dev server at http://localhost:3000
- `npm run build` — type-check (`tsc -b`) then produce a production build into `dist/` (the artifact deployed to GitHub Pages)
- `npm run preview` — serve the built `dist/` locally to sanity-check the production output

There is no test runner or separate lint command configured.

## Architecture

This is a Vite + React 19 + TypeScript single-page app that generates a red circular Japanese name stamp ("hanko") image client-side. The entire app is essentially one file:

- `src/App.tsx` — contains all rendering and drawing logic:
  - `cropCanvas(text, angle)` builds an offscreen `<canvas>`, draws the red outer circle, rotates the context by `angle` degrees, and renders the name. The canvas is converted to a data URL via `toDataURL()` for both the preview `<img>` and the download `<a href>`. Note: the canvas is created fresh on every render — there is no caching.
  - `App` holds the `name` and `angle` state. The angle slider passes `-value` (negation is intentional — the slider goes 0→90 but the stamp tilts the opposite way).
  - `card` and `input` are plain render helper functions (not components) called inline from `App`.
- UI is built with MUI v7 (`@mui/material`, `@mui/icons-material`) on Emotion. No router, no backend, no global state library.

## Deployment

`.github/workflows/pages.yml` deploys to GitHub Pages on every push to `main` (`npm ci && npm run build`, then upload `dist/` as a Pages artifact). The Vite `base` is set to `/hanko-generator/` in `vite.config.ts` so emitted asset paths work under that subpath — keep this in sync if the repo is renamed or forked. `homepage` in `package.json` is informational only.
