# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm start` — run the dev server at http://localhost:3000
- `npm run build` — production build into `build/` (the artifact deployed to GitHub Pages)
- `npm test` — run Jest in interactive watch mode (react-scripts/CRA test runner). Run a single test with `npm test -- --testPathPattern=<file>` or `npm test -- -t '<test name>'`

There is no separate lint command; ESLint runs as part of `npm start` / `npm run build` via the CRA `react-app` config in `package.json`.

## Architecture

This is a Create React App + TypeScript single-page app that generates a red circular Japanese name stamp ("hanko") image client-side. The entire app is essentially one file:

- `src/App.tsx` — contains all rendering and drawing logic:
  - `cropCanvas(text, angle)` builds an offscreen `<canvas>`, draws the red outer circle, rotates the context by `angle` degrees, and renders the name. The canvas is converted to a data URL via `toDataURL()` for both the preview `<img>` and the download `<a href>`. Note: the canvas is created fresh on every render — there is no caching.
  - `App` holds the `name` and `angle` state. The angle slider passes `-value` (negation is intentional — the slider goes 0→90 but the stamp tilts the opposite way).
  - `card` and `input` are plain render helper functions (not components) called inline from `App`.
- UI is built with MUI v5 (`@mui/material`, `@mui/icons-material`) on Emotion. No router, no backend, no global state library.

## Deployment

`.github/workflows/pages.yml` deploys to GitHub Pages on every push to `main` (`npm ci && npm run build`, then upload `build/` as a Pages artifact). `homepage` in `package.json` is set to `https://k-omotani.github.io/hanko-generator` so CRA emits relative asset paths that work under that subpath — keep this in sync if the repo is renamed or forked.
