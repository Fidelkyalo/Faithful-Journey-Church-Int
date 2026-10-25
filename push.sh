#!/bin/sh
# Usage: ./push.sh            (pushes to the repo as currently named, with the trailing dot)
#        ./push.sh <repo-url> (use this if you rename the repo, e.g. https://github.com/Fidelkyalo/Faithful-Journey-Church-Int.git)
URL="${1:-https://github.com/Fidelkyalo/Faithful-Journey-Church-Int..git}"
git init -b main 2>/dev/null
git remote remove origin 2>/dev/null; git remote add origin "$URL"
git add -A && git commit -m "Faithful Journey Church International website and admin" 2>/dev/null
git pull origin main --allow-unrelated-histories --no-edit -X ours 2>/dev/null || true
git push -u origin main
