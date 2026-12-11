#!/bin/bash
# Wartet, bis der aktuelle Stand von main über GitHub Pages veröffentlicht ist – ohne die Live-Seite abzurufen
# (die ist aus manchen Umgebungen gesperrt). Prüft den Lauf „pages build and deployment“ für den neuesten main-Commit.
# Aufruf nach dem Mergen: bash tools/test/live.sh
cd "$(dirname "$0")/../.."
git fetch -q; SHA=$(git rev-parse origin/main); V=$(git show origin/main:VERSION)
for i in $(seq 1 60); do
  R=$(gh api "repos/elektroirrgang/webapp/actions/runs?head_sha=$SHA" --jq '[.workflow_runs[]|select(.name=="pages build and deployment")][0]|(.status+" "+(.conclusion//""))' 2>/dev/null)
  case "$R" in "completed success") echo "live: $V (Commit ${SHA:0:7})"; exit 0;; "completed "*) echo "Veröffentlichung fehlgeschlagen: $R"; exit 1;; esac
  sleep 10
done
echo "Nach 10 Minuten noch nicht veröffentlicht (Stand: ${R:-kein Lauf gefunden})"; exit 1
