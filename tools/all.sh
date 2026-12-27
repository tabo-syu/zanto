#!/bin/bash
# every check that needs no picture, one line each. Ends with 1 if one of them fails
cd "$(dirname "$0")/.."; bad=0
r() { local name=$1 want=$2; shift 2; local out; out=$(timeout 290 node "$@" 2>&1); if grep -qE "$want" <<<"$out" && ! grep -qE "^FAIL|^BAD|[1-9][0-9]* FAILED|no way back to the lamp from [1-9]" <<<"$out"; then echo "ok    $name"; else echo "FAIL  $name"; tail -5 <<<"$out" | cut -c1-300; bad=1; fi; }
r "the whole way from the start to the boss" "ALL OK" tools/bot.js
r "ladders" "ladders ok" tools/laddertest.js
r "road lights" "posts ok" tools/posttest.js
r "finds" "ALL OK" tools/itemtest.js
r "rules of the fight" "ALL OK" tools/combattest.js
r "waterfall to shrine" "ALL OK" tools/shrinetest.js
r "graves of the lanterns" "ALL OK" tools/gravetest.js
r "niche below the plaza" "^ok" tools/nichetest.js
r "mushrooms" "ALL OK" tools/mushtest.js
r "broken end of the bridge" "ALL OK" tools/splittest.js
r "no place without a way back" "no way back to the lamp from 0 nodes" tools/reach.js
exit $bad
