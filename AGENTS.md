# Whetstone — agent notes

Rust to Mirror: a tiny Blood game compiled to a zero-import `wasm32-unknown-unknown` module, drawn by the native `ui` toolkit over `ui.web`, with CSS plate layers driven by a packed stage word.

- `app/` is the game (`namespace whetstone`): `model.blood` (state + fixed 60 Hz step), `paint.blood` (transparent `ui.canvas` overlay), `view.blood` (`ui.View`), `host.blood` (`@export` wasm surface), `whetstone_tests.blood`.
- `site/` is the deployable output. `site/js/` and `site/ui.wgsl` are copied from `pkg/ui/web/js/` and `pkg/ui/linux/shaders.wgsl.inc` by `tools/build.sh` — edit the `pkg` copies, not `site/js`.
- `pkg/` is vendored from anomalyco/blood at `0ed0e82205b42b6cf210c167bbde569a01d082d4`. Two local bridge edits live in `pkg/ui/web/js/window.js` (`stage()`) and `pkg/ui/web/js/host.js` (`__whetstoneStage`). Treat the rest as read-only.
- `tools/build.sh` builds wasm with `--release --opt 2` (not `z`: 0.0.26 misses `memcmp` in its wasm runtime under `-Oz`). `BLOOD_WASM_LD` must point at `wasm-ld`.
- Plates: `tools/baku/hero.js` + `tools/baku/build-hero.sh` (Baku/Blender); finale card: `film/rust_to_mirror.blood` + `tools/render-card.sh` (Bloodshot). Re-render after changing the scene or film.
- Gate before calling work done: `blood test app/whetstone_tests.blood`, `blood check app`, `blood lint app`, `tools/build.sh`, then `bun js/serve.mjs site 4188` and play it.
- Style: Blood idioms from anomalyco repos — explicit `pub`/`priv`, fieldless enums (`Phase`, `Toast`), fixed-size pools, no wall-clock in the model, `ui.Cmds.after` for the tick.
