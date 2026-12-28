#!/bin/sh
# Render the Bloodshot finale card into site/mirror-card.png (1280x720).
# Installs film/rust_to_mirror.blood into the checkout's flagship examples, verifies, renders f88.
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
bs="${BLOODSHOT:-$root/../bloodshot}"
[ -d "$bs/src/examples/flagship" ] || { echo "set BLOODSHOT=/path/to/bloodshot checkout" >&2; exit 1; }
cp "$root/film/rust_to_mirror.blood" "$bs/src/examples/flagship/rust_to_mirror.blood"
cd "$bs"
./scripts/bloodshot verify rust_to_mirror
./scripts/bloodshot frame rust_to_mirror f88 target/r2m-card.png
sips -z 720 1280 target/r2m-card.png --out "$root/site/mirror-card.png" >/dev/null
printf 'wrote %s\n' "$root/site/mirror-card.png"
