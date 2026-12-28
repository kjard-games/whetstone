#!/bin/sh
# Rebuild all plates from scratch: reset the Baku session, build the scene, render stage + sprites.
set -eu
root="$(cd "$(dirname "$0")/../.." && pwd)"
export PATH="$HOME/.local/bin:$PATH"
mkdir -p "$root/site/plates"
ba session.reset --width 1280 --height 720 >/dev/null
ba script.run --path "$root/tools/baku/hero.js" --root "$root" --params "{\"dir\":\"$root/site/plates\"}" | tail -1
