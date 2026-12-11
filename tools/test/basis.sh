#!/bin/bash
# Baut den Stand von origin/main (oder einem anderen Zweig) in einem eigenen Ordner – als „vorher“ für Vergleiche.
# Aufruf: bash tools/test/basis.sh [/tmp/basis] [origin/main]     danach z. B.: WURZEL=/tmp/basis node tools/test/ansichten.cjs /tmp/vorher
set -e
ZIEL=${1:-/tmp/basis}; REF=${2:-origin/main}
cd "$(dirname "$0")/../.."
git fetch -q; git worktree remove --force "$ZIEL" 2>/dev/null || rm -rf "$ZIEL"; git worktree prune
git worktree add -q "$ZIEL" "$REF"
(cd "$ZIEL" && python3 tools/build.py >/dev/null && rm -rf tools/__pycache__)
echo "Vergleichsstand $REF gebaut in $ZIEL"
