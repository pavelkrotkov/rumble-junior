#!/bin/bash
# Build a portable kit using verified Node archives and the current macOS SDK.
set -euo pipefail
cd "$(dirname "$0")/.."
release_dir=${1:?Pass an absolute release directory}
mkdir -p "$release_dir"
stage=$(mktemp -d)
kit="$stage/Rumble Junior Studio"
mkdir -p "$kit/runtime" "$kit/scripts/tv-music"
npm run build
cp -R dist package.json package-lock.json "$kit/"
cp scripts/{imac,wireless}.mjs "$kit/scripts/"
cp scripts/tv-music/{player.mjs,start.mjs,output.swift} "$kit/scripts/tv-music/"
cp 'scripts/Start Rumble Junior.command' "$kit/"
cp docs/imac.md "$kit/READ ME FIRST.md"
(cd "$kit" && npm ci --omit=dev --ignore-scripts --no-audit --no-fund)
base=https://nodejs.org/dist/v22.24.0
curl -fsSL "$base/SHASUMS256.txt" -o "$stage/checksums"
for arch in x64 arm64; do
  tarname="node-v22.24.0-darwin-$arch"
  archive="$tarname.tar.gz"
  if [[ ! -f "$release_dir/$archive" ]]; then curl -fsSL "$base/$archive" -o "$release_dir/$archive"; fi
  (cd "$release_dir" && awk -v file="$archive" '$2==file {print; found=1} END {if (!found) exit 1}' "$stage/checksums" | shasum -a 256 -c -)
  machine=$arch
  if [[ $arch == x64 ]]; then machine=x86_64; fi
  tar -xOzf "$release_dir/$archive" "$tarname/bin/node" > "$kit/runtime/node-$machine"
  tar -xOzf "$release_dir/$archive" "$tarname/LICENSE" > "$kit/runtime/Node-LICENSE.txt"
  chmod 755 "$kit/runtime/node-$machine"
  xcrun swiftc -O -target "$machine-apple-macos13.0" scripts/tv-music/output.swift -o "$kit/runtime/output-$machine"
done
chmod 755 "$kit/Start Rumble Junior.command"
(cd "$kit" && "runtime/node-$(uname -m)" --input-type=module -e 'await Promise.all(["sirv","ws","playwright-core"].map(p=>import(p)))')
"$kit/runtime/output-$(uname -m)" --once
file "$kit"/runtime/{node,output}-*
ditto -c -k --keepParent "$kit" "$release_dir/Rumble Junior - iMac.zip"
unzip -tq "$release_dir/Rumble Junior - iMac.zip"
