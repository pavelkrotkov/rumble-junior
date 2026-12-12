#!/bin/zsh
set -eu
cd "${0:A:h}"
if [[ ! -d '/Applications/Google Chrome.app' ]]; then
  print 'Install Google Chrome in Applications, then open this launcher again.'
  read '?Press Return to close.'
  exit 1
fi
if [[ -f "$PWD/tv-address.txt" ]]; then
  export RJ_TV_IP="$(<"$PWD/tv-address.txt")"
fi
arch_name="$(uname -m)"
export RJ_OUTPUT_MONITOR="$PWD/runtime/output-$arch_name"
if [[ ! -x "$PWD/runtime/node-$arch_name" ]]; then
  print "No bundled runtime for $arch_name."
  exit 1
fi
exec "$PWD/runtime/node-$arch_name" scripts/imac.mjs
