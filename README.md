# Whetstone — Rust to Mirror

A tiny browser game written in [Blood](https://github.com/anomalyco/blood): drag a rusty knife across a wet slate whetstone until the edge turns to mirror steel. Zero-import WebAssembly, drawn by Blood's native `ui` toolkit through its `ui.web` browser host. The photographic stage and knife are pre-rendered plates built with [Baku](https://github.com/anomalyco/baku) (headless Blender 5.3); the finale title card is composed and graded with [Bloodshot](https://github.com/anomalyco/bloodshot).

**Play:** drag on the stone (or press Start, then Space for an even stroke). Ten clean strokes finish the run; sloppy strokes still take rust off, just less.

## How it works

- **`app/`** — the game in Blood (`namespace whetstone`):
  - `model.blood`: state machine (Intro → Honing → Mirror), fixed 60 Hz step, stroke quality from leg speed, spark / rust-dust / ember pool, the 960 × 540 board coordinates.
  - `paint.blood`: the native `ui.canvas` overlay — legibility scrims, direction chevrons, contact glow, sparks and embers. Drawn on top of the rendered plates.
  - `view.blood`: the native `ui.View` — masthead, copy overlays, RUST/EDGE meters, toast verdict, buttons and keyboard shortcuts.
  - `host.blood`: the thin `@export` wrapper binding the model to `ui.web.Surface`.
  - `whetstone_tests.blood`: unit tests for quality, drags, reversals, the ten-stroke run and readouts.
- **`pkg/`** — vendored Blood packages from [anomalyco/blood](https://github.com/anomalyco/blood) at `0ed0e82` (`ui`, `ui.web`, `ui.*`, `abi`, `color`, `gpu`, `motion`, `verify`), trimmed to what the build and tests need. `ui` supplies layout, controls, accessibility and vector canvas; `ui.web` supplies the zero-import wasm surface and browser host.
- **`site/`** — the deployable static site: `index.html`, `styles.css`, the wasm module, `ui.wgsl`, the `ui.web` host modules in `js/`, and the plates in `plates/`.
- **`tools/baku/hero.js`** — the Psychoscript scene for Blender: bench, wet slate, beads, rust flakes, walnut handle, brass bolster, and a blade whose material is driven from rust to mirror across seven renders. One camera for stage and sprites so the layers align 1:1.
- **`film/rust_to_mirror.blood`** — the Bloodshot film that renders the finale card (crimson halation grade, blurred ember atmosphere, diagonal gold glint, `RAZOR SHARP.` in two acts).

### The Baku → CSS plate pipeline

`ui.web` does not yet paint `View.image`, so the photographic art lives in CSS layers inside `#surface` while `ui` draws the HUD, copy, controls and effects above it:

1. `tools/baku/build-hero.sh` resets the Baku session, runs `tools/baku/hero.js`, and renders nine plates:
   - `site/plates/stage.png` — bench + stone + beads + flakes, no knife.
   - `site/plates/knife-0.png … knife-6.png` — the knife alone on transparent film, polishing from rust to steel. The world is lifted to a cool studio sky during the sprite pass so mirror steel has something to reflect.
   - `site/hero-knife.png` — the combined hero still in the page gallery.
2. The model exports a packed `stage_state(handle) -> u64` (phase, knife position `u`, polish). A small documented bridge in `pkg/ui/web/js/host.js` + `window.js` hands that word to `site/js/stage.js`, which sets `data-phase`, `data-stage` and `--u` on `#surface`.
3. CSS moves the knife layer with `translateX((--u - 0.5) * 30%)`, crossfades the seven stage images, adds a contact shadow and a cool glow as the edge brightens, and swaps the scene for the Bloodshot finale card on a win.

Strokes are in stone-lengths per second, so the tuning is resolution-independent: ideal `0.95`, tolerance `1.9`, clean at quality ≥ `0.72`, each pass adds `0.105 × quality` polish.

## Build

Requirements: Blood `0.0.26` (`~/.blood/bin/blood`), `wasm-ld` (`/opt/homebrew/opt/lld@22/bin/wasm-ld` or set `BLOOD_WASM_LD`), and `bun` to serve. `blood build` with `--opt z` currently hits a missing `memcmp` libcall in the 0.0.26 wasm runtime, so the build uses `--release --opt 2` (838 KB, ~305 KB gzipped).

```sh
tools/build.sh                 # wasm -> site/surface.wasm, copies ui.web host + ui.wgsl into site/
blood test app/whetstone_tests.blood
blood check app && blood lint app
bun js/serve.mjs site 4188     # or any static server
```

### Re-render the plates

```sh
# Baku (needs the `ba` CLI; renders straight into site/plates and site/hero-knife.png)
tools/baku/build-hero.sh

# Bloodshot (needs a bloodshot checkout; defaults to ../bloodshot)
BLOODSHOT=/path/to/bloodshot tools/render-card.sh
```

`tools/render-card.sh` installs `film/rust_to_mirror.blood` into the checkout's `src/examples/flagship/`, runs `bloodshot verify`, renders frame 88 at 1920×1080 and downsizes it to `site/mirror-card.png` (1280×720).

## Deploy

`wrangler.jsonc` serves `site/` as static assets on a Worker named `whetstone`:

```sh
npx wrangler deploy            # after `npx wrangler login`
```
Or `npx wrangler dev` locally.

## Credits

Game, plates and card by Kjard Games. Built on Blood, Baku and Bloodshot (MIT, Anomaly). Vendored package licenses are in `THIRD-PARTY-NOTICES.md`.
