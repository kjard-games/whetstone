#!/bin/sh
# Build the Blood wasm module and stage the ui.web browser host in site/.
# Usage: tools/build.sh
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
lld_bin="${BLOOD_WASM_LD:-/opt/homebrew/opt/lld@22/bin/wasm-ld}"
blood_bin="${BLOOD:-$HOME/.blood/bin/blood}"
export BLOOD_WASM_LD="$lld_bin"
mkdir -p target
"$blood_bin" build whetstone --cdylib --target wasm32-unknown-unknown --release --opt 2 -o target/surface.wasm
cp target/surface.wasm site/surface.wasm
cp pkg/ui/web/js/abi.js pkg/ui/web/js/trap.js pkg/ui/web/js/host.js \
   pkg/ui/web/js/window.js pkg/ui/web/js/render.js pkg/ui/web/js/editor.js site/js/
cp pkg/ui/linux/shaders.wgsl.inc site/ui.wgsl
printf 'built site/surface.wasm (%s bytes)\n' "$(wc -c < site/surface.wasm | tr -d ' ')"
