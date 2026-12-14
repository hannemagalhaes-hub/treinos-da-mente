# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

BrainBooster (by BrainWorks, formerly "Treinos da Mente"): a patient-facing PWA of cognitive/emotional exercises, in Brazilian Portuguese. It is a static site with **no build, no dependencies, no tests, no server**. All UI text, commit messages and `LEIA-ME.txt` are written in Portuguese.

## Run / deploy

- Run locally: `python3 -m http.server` in the repo root, then open `http://localhost:8000/`. The service worker only registers over HTTPS, so locally you always get fresh files.
- Deploy: pushing to `main` triggers `.github/workflows/pages.yml`, which copies only `index.html manifest.webmanifest sw.js icon-192.png icon-512.png logo.png` to GitHub Pages. A new public file must be added to that `cp` line (and to `F` in `sw.js` if it should work offline). `LEIA-ME.txt` and `CLAUDE.md` are intentionally not published.
- `sw.js` is network-first with cache fallback; cache name `V='bw-treinos-v1'`.

## Architecture (all in `index.html`)

It has to stay a single HTML file (the installed mobile app depends on it). Many `<style>` blocks, then one big `<script>` made of IIFEs, then a small routing `<script>` at the end. Lines are very long and minified-looking: use `grep -n` and `cut -c` to find your way around instead of reading whole lines.

- **`CFG`** (search `var CFG=`): WhatsApp number, patient price (`precosPac`), payment link (`pagamentoPac`), and `codigos`, a list of SHA-256 hashes of `'bw1:'+CODE` that act as patient access codes. The gate ("Acesso por código" IIFE near the end) hides `#hubBox` until a valid code is entered and stores it in `localStorage['bw_acesso_v1']`.
- **Records (`window.BWREC`)**: training history lives only in `localStorage` (`bw_registros_v1`, etc.). Exports are encrypted with AES-GCM 256 + PBKDF2 (250k iterations) from a patient password (`window.BWC`, `.bwenc` files). The hidden clinic panel (`#painel`) decrypts and charts them. Old plain CSV imports still need to keep working.
- **Training session (`window.BWRUN`)**: `SEC` lists the menu sections/modules (`{id,t,d,w,h}`). `MOD[id]=(stage,data,api)=>cleanupFn` implements each interactive module (`api.end()`, `api.note()`, `api.beep(freq,dur,side)`). `guidedMod(steps)` builds step-by-step guided practices; `binMod(hz,name)` builds binaural-beat modules (Web Audio, generated on the device).
- **Catalog**: `EX` holds tuples `[areaIndex, title, description, ageLetters 'C'/'A'/'S', minutes]`, and the area index matches `AREAS` and the `#tabs` buttons. `PUR` is a **positional array parallel to `EX`** ("Serve para"). `PLAY` maps an **EX index** to a module id. `GD` maps an exercise title to guided steps `[title, text, seconds, promptForNote]`, and the IIFE after it registers every titled `GD` entry without a `PLAY` as a guided module `gp<index>` via `BWRUN.guided`. So **append new exercises at the end of `EX`/`PUR`**: inserting in the middle shifts every index in `PLAY`. The total count shows up in user-facing text and in `LEIA-ME.txt`.
- **Search (`window.BWSEARCH`)**: matches needs and synonyms. The `N` map holds accent-free stems that expand to related stems. It is used by both the catalog and the training menu.
- **Pages**: every `<section data-pg="...">` is a "page". The final script shows one at a time based on `location.hash` (`NOMES` lists the valid ids; `window.irPara(id)` navigates). `#painel` is intentionally left out of the nav menu.
- **Patient area**: a valid code (entered on `#entrar`) puts the `logado` class on `<body>`. Elements marked `.so-pub` only show when logged out, and `.so-pac` only when logged in. `mostra()` redirects `#demo`/`#progresso` to `#entrar` when logged out, and every other page except `#painel` to `#demo` when logged in. Training-menu cards reuse the catalog's `exCard()`, finding their catalog row through the inverse of `PLAY`.

## Conventions

- Add an entry to `LEIA-ME.txt` (in Portuguese, dated) for user-visible changes. It works as the project changelog and owner's manual.
- Guided practices adapted from books (TCC techniques, Kristin Neff) must be rewritten in our own words, never copied. Keep the existing safety notices (binaural/epilepsy, "stop if it hurts", talk to a professional).
- Features that need a server (online sessions, Google Sheets sync, multi-day programs) were deliberately removed. Don't bring them back without asking.
