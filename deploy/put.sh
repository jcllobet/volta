#!/bin/bash
# Sends a built public copy to the bucket: everything first, the page last, so that nobody meets a page whose files are missing. bash deploy/put.sh [dist]
# Files with a fingerprint in their folder or name never change, so those in deploy/.sent are not sent again. Old ones stay, for people who are playing.
set -u; D=$(cd "${1:-dist}" && pwd); cd "$(dirname "$0")"; node ../tools/open-check.mjs "$D" || exit 1; F=$(mktemp); S=$PWD/.sent; touch "$S"; export D F S
one() { for t in 1 2 3 4; do wrangler r2 object put "barcelona-by-bike/$1" --file "$D/$1" --remote >/dev/null 2>&1 && { case $1 in data-*|assets/*) echo "$1" >> "$S";; esac; return; }; sleep $((t * 3)); done; echo "$1" >> "$F"; }; export -f one
(cd "$D" && find . -type f ! -name index.html | sed 's#^\./##') | grep -vxFf "$S" | xargs -P 14 -I{} bash -c 'one "$1"' _ {}
if [ -s "$F" ]; then echo "NOT SENT: $(wc -l < "$F")"; head "$F"; exit 1; fi
one index.html; [ -s "$F" ] && { echo "the page was not sent"; exit 1; }; echo "all sent $(date +%T)"
