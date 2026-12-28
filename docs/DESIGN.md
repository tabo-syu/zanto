# 残灯 ZANTO — design notes

They grew with the game: each part below overrides the parts before it where they differ. The newest rules are at the end.


Top-down souls-like action game, one full stage up to and including its boss. Runs in a browser
(index.html + dist/zanto.js, built from src/, no libraries). Must play well on an Android
phone (touch, portrait AND landscape), keyboard/mouse and gamepad.

Above all stands the feeling of a shortcut opening ("ここがここにつながるのか!"). The brief, in order of weight:
1. Level design is the star. Height differences like DS1. Surprising shortcuts are a MUST.
2. The road to the boss (exploration + difficulty) matters more than the boss.
3. Mood and graphics take Hyper Light Drifter as the reference (NOT its characters or assets).
4. No compromise on feel. Verify, iterate, use third-party opinions.
Constraints on us: original characters/world only. Very little on-screen text, plain natural Japanese.

## Fiction (told almost without words)
The whole story is under "Story" at the end; this is the short of it.
The great lamp on top of the tower went out and the cliff city below sank into dusk. The player is the keeper of
that lamp (火守り), who went down into the gorge to look for fire. His own light went out there and he forgot who he is; all he
still knows is that he lights lamps. A small figure with a wide conical hat, a long red scarf and an amber lamp.
The townsfolk became 提灯頭: they put paper lanterns over their heads so as not to lose each other in the dark, and forgot
who they were when those went out. The lantern is dark while they are unaware, and lights up MAGENTA when they notice you
(that is the aggro indicator).
Boss: 火喰鳥 (Hikuidori — "fire-eating bird", the real Japanese name of the cassowary): a giant armoured
flightless bird that the keeper's daughter raised. It swallowed the great lamp's last flame to save it; its belly glows through the feathers.

Colour language (strict): AMBER = safe / lamp / player. MAGENTA = hostile, danger telegraph.
CYAN = mechanism, things you can operate. WHITE = slashes and hits.

## Engine idea
Real 3D heightfield world (columns of solid spans per tile, so bridges/tunnels/multi-storey work) drawn in an
oblique orthographic projection at a very low resolution (~480x270) with hand-made pixel textures:
screen_x = x, screen_y = y - z (1 z-unit = 1 tile = 16px). South faces and tops are visible.
Real-time sun shadow map, point lights, height fog, bloom, pixel sprites as billboards with correct depth.
When the player goes under a roof / underground the world is SLICED at the ceiling with a radial wave
(cut-away view), so any vertical stacking is readable. Structures in front of the player open a dithered hole.
Because a walkway at height z is drawn z rows further up, a bridge that passes SOUTH of a place overlooks it
on the same screen.

## Verbs
Run, dash (i-frames, crosses 2-tile gaps), 3-hit combo, charged heavy (guard break, big knockback — can push
enemies off ledges), dash thrust, PLUNGE attack from height (huge damage), pistol-like light shot (ammo refills by
hitting things; can hit remote switches; slashes reflect arrows), heal (雫, 3 charges), ladders.
Stamina governs attack/dash. Walking never slips off an edge: you must keep pushing for 0.25s to hop down;
a landing marker shows where you will land and its colour says free / hurts / lethal. Dash can throw you off.
Fall damage = 14*(h-3.2); h>=~10.4 is lethal at base HP.
Death: respawn at the lamp, enemies respawn, 火の粉 (currency) left where you died, one chance to recover.
Lamp (bonfire): rest, refill, level up, enemies respawn. There is exactly ONE lamp in the stage: the plaza's.

## Topology — everything folds around ONE lamp
Coordinates are tiles; x→east, y→south, z=height. Map about 136 x 108.

PLAZA (hub) x60-88 y62-80 z0. The lamp at (74,66). On the very first screen with the lamp, left to right, the
player sees four sealed things on the tower's foot:
  a rolled-up LADDER (x60), a pair of CHAINS with a square mark on the ground (x65-67), the GREAT GATE (x72-76,
  5 wide, 5 tall, no keyhole), a WELL covered by an iron grate with faint light below (x81-83).
  Grooves in the floor run from the lamp to each of them. When one opens, amber light flows along its groove to the lamp and
  the plaza's music gains one instrument. An aqueduct crosses overhead (y77-79, z8), its shadow falls on the plaza, and
  someone is walking up there.
  South edge: a cliff falls 12 units into the canyon (visible, fogged). Exits open at the start: only the west stairs.

ARRIVAL causeway: x24-59 y74-75 z0, from the west, one enemy with its back turned (teaches backstab/first hit).

ZONE 1 TOWN (z2 → z7 → z5), x10-58 y40-70:
  west stairs → main street (soldiers; a pot-thrower on a roof) → fountain court (shield-bearer; a door barred from the
  inside = S5) → long stair street going north and up, burning barrels roll down it, alcoves for cover, their thrower on top
  → terrace z7 → rooftops back east with dash gaps, an archer across, an ambusher climbing over an edge
  → gatehouse roof z5 above the plaza → S1 LADDER kicked down to the lamp.
  Optional: back alley hidden behind houses (whetstone, shield+ambush); a balcony reachable only by dropping.

ZONE 2 AQUEDUCT (z5 → z8): from the gatehouse roof a wall-walk goes SOUTH over the arch you walked under at the start, then
  the aqueduct crosses EAST above the arrival causeway and right over the plaza: the lamp is visible just below.
  A sniper at the far end with a laser telegraph, broken pillars as cover, soldiers in between, a 2-tile gap (dash; or shoot the
  catch of a hanging footbridge to drop it for good). Dropping through the gap lands on a small shrine roof in the plaza
  that is unreachable from below: a flask shard you could see from the very beginning.

ZONE 3 WATERWORKS (z8 → z-12), the cliff's south face at x96-126: wooden scaffolds and ladders zig-zag down past a giant water
  wheel. Narrow boards, shield-bearers that bash, pot-throwers below/above, timed water jets, one lift platform.
  Hidden cave behind the waterfall (max-HP wick).

ZONE 4 CANYON & CAVES (z-12): riverbed with a giant's skeleton, glowing fungi, mud that eats your dash, "anglers": beasts whose
  lure looks like an item glint. Go WEST again, under everything you crossed. Cave mouth in the cliff right below the plaza.
  In the dark: a lit stone lantern — a lamp at last! — it stands up: a stone-lantern golem (mini boss) pretending to be one.
  Behind it: a round chamber with a shaft of real sunlight from above and the faint chime of the plaza lamp:
  S2 WELL lift → you rise through the grate next to the lamp.
  Optional west tunnel: moths, a whetstone, a very long stair going up… and a barred door you open from the inside: S5, the fountain
  court of the first street. A side exit leads to the west canyon floor (body of a townsman, 3 beasts).

ZONE 5 CISTERN & GREAT STAIR (z-10/-15 → 0), under the tower: flooded pillar hall, only your lamp lights it (moving shadows). Walk the
  high walkways, moths attracted to your lamp, archers across the water. Turn the valve: the water drains, a giant face and the
  lower floor appear. Down, across, then a tall shaft with zig-zag stairs seen from the side, things thrown from above → up into the
  tower lobby (z0) from behind → fight → lever → S3 the GREAT GATE opens from the inside, sunlight floods the dark lobby, and the lamp is
  straight ahead.

ZONE 6 TOWER (z0 → 6 → 12 → 18): lobby → gear room (rotating gears over the open pit to the lobby; falling hurts and costs progress)
  → bell loft (beams, archers, elite "night watch") → roof balcony z18. S4 the ELEVATOR: rides down the tower's south face, past the
  aqueduct, all the way onto the square mark beside the lamp.

BOSS: fog gate on the balcony → roof arena with the dead great lamp in the centre (bait the boss's charge into it to stun it).
After the kill: relight the lamp, dusk turns to dawn, the camera pulls out until the WHOLE stage is one diorama, and the
player's route is drawn on it.

So each shortcut replaces everything before it, and each comes back to the same lamp along a different axis:
  S1 from above-left (ladder) · S2 from below (well) · S3 from behind (gate) · S4 from the sky (elevator) · S5 (optional) deepest cave → first street.
Run from the lamp to the next unknown after each: about 10–25 s.

## Collectibles
See v3 below: 16 finds that each change one rule, 雫の器 (+1 heal) x3, the sluice handle, 11 bundles of 火の粉. All hidden by line of sight, drops, or height.

## Numbers (start)
Player HP 100, stamina 100, run 5.8 tiles/s, dash ~3.1 tiles in 0.17s, 0.2s i-frames, light 20/20/28, heavy 52, plunge 90, shot 12 x4 ammo.
Soldier HP 42 dmg 24, shield 60/26, archer 28/22, thrower 30/20, moth 10/10, angler 48/28, golem 260/40, night watch 170/32, boss ~900.
Enemy melee telegraph 0.45–0.6 s with a white glint 0.15 s before the strike. At most 2 simultaneous melee attackers.
Target: first playthrough 30–50 minutes for somebody who knows the genre.


# v2 — after the first outside critique (this overrides v1 where they differ)
- No more "flower": zones touch each other, not only the lamp.
  * CAUSEWAY → CANYON: broken parapet at x36-38, ledges (37,78,-4) with the body of a townsman who went out for fire before the keeper did and fell, from there over a mushroom to the canyon floor. Open from minute one, one-way.
  * CAVES → TOWN: S5 is the DRY POOL in the fountain court (stairs under its floor), opened from below. Only hint: moths circling a dry basin. The court's
    barred door is a decoy that the back yard opens minutes earlier, so the court feels "solved".
  * BELL LOFT → TOWN: west window (60,50,12) drops to a balcony (56,50,9) over the gatehouse roof, seen but unreachable since zone 1.
  * LIFT → secret sill (68,62,6) half way: step off while it moves.
- Only LADDER and GREAT GATE are honest promises. The WELL has a plain wooden lid (no light, no cyan). The LIFT is a dull slab with slack chains on the
  plaza floor: it is the great gate's counterweight, so opening the gate hoists it out of sight. The elevator later answers "where did it go?".
- Floor grooves are invisible until light first runs through them.
- Cave mouth moved west under the town: (46,70,-12). West = stairs to the pool. East = 30 dark tiles to the false lamp, then the well. Players believe they are
  under the town when the well surfaces next to the lamp.
- The cistern valve needs its handle (水門の把手) from the pump room on the critical path of zone 3, so the early drop is a real but bounded sequence break.
- Golem: stone skin (reduced damage) until a plunge from the 4-high gallery (or enough heavies) cracks it.
- Waterworks has catch-decks 6 units apart: falling costs 39 HP and advances you.
- Boss is seen early: from the terrace (50,42,7) the arena rim (62,52,18) is on the same screen row; the bird leans over and watches.
- Shooters: laser always fully drawn, nobody winds up off-screen, ordinary hits never push you over an edge (only telegraphed bashes/heavies do),
  火の粉 from fatal falls stay on the last solid ground.
- Everything outside the current interior is blacked out; on the well lift the slice height follows the platform so the plaza assembles around you.


# v3 — after the second outside critique (overrides v1 and v2 where they differ)

## Numbers grow at the lantern, finds change rules
"レベル上げで意味がない気がする" / "アイテムの取得がレベル上げと重複してる": growth and finds share nothing any more.
- Lantern: 体力 +12, 持久力 +17, 剣の威力 +8 %. Nothing else in the stage raises these.
- Finds (src/rules/player/belongings.ts ITEM, icons in src/view/art/icons.ts, listed under 一時停止 → 持ち物, partly worn by the hero). Each lies where its rule can be tried out at once:

| find | rule | place, and why there |
|---|---|---|
| 鈴 | rings three times near something not yet found, sparks fly the way; silent for lures | first roof of the town; rings for the next one behind the ridge |
| 長い筒 | shots go through bodies and knock a shield aside for a second | behind the ridge; the shield bearer stands in the yard below |
| 火打ち石 | a full charge sends a wave of fire along the ground (7 tiles, over gaps, breaks guards) | the yard; crates and someone among them |
| 足袋 | noticed at about half the distance, running is not heard, ambushers can be ambushed | ledge under the plaza, reached by a ladder |
| 大鳥の羽 | falls up to 8.2 cost nothing, deeper ones little; long falls glide | broken end of the aqueduct: its railing's gaps are now a way down to the lantern |
| 濃い雫 | one heal gives 80 instead of 50 | the shrine roof, seen from the first minute |
| 竹筒 | drink in half the time, almost at walking pace | the grove above the waterworks |
| 懐中時計 | a dodge at the last moment slows everything but you to 22 % for 1.9 s | behind the great wheel |
| かんじき | mud neither slows nor holds you, and a bash no longer throws you off an edge | the stranded boat, before the first mud |
| 鉄の下駄 | plunge: shock 3.2 wide, never costs life | behind the cracked wall, six above the well chamber |
| 巾着 | half of the sparks stay with you when you die | niche under the plaza, in plain view behind a pit; the mud before it forbids the dash until the boat has given かんじき |
| 数珠 | every kill refills stamina | under the giant's face, before the great stair |
| 銅の鏡 | whatever arrow or pot meets you while you dodge goes back to its sender | the graves of the lanterns; a straight passage with two archers follows |
| 身代わり人形 | once per rest you get up again with half of your life, even from the depths | the balcony seen since the first hour |
| 重い石 | a charge is not broken by blows | the false lantern (golem) |
| 長い柄 | reach + 28 % | first night watchman, whose pole it was |
| お守り | a dodge at the last moment heals 12 | second night watchman, before the boss |

A record from before this change is converted when it is loaded (`loadGame`, `v` < 2).

## Stamina is counted in actions
Full bar without growth: 5 cuts, or 4 dodges, or one exchange (three cuts and a dodge) and one last action. Every step of 持久力 adds one to at least one of these counts, and the menu says so
("剣 5→6　回避 4→5"). An action is allowed while anything is left (floor −20); at zero the next one takes 1.3 s. Away from enemies breath returns twice as fast.
Between two dodges and one a ring closes in front of the feet; with less than one left a tiny bar stands there until a dodge is back.

## The stage, changes
- The basin in the fountain court is FULL of water; the plug at the bottom of the long stair from the caves drains it (the water shows on a rim, a gutter and a fall beside the first torii, all of which run dry).
- The gap beside the first house is walled up (since v1.3): the back yard is entered from above only, and left by its barred door only.
- A fallen, cracked bell on the upper terrace teaches what a hard blow does to the bell in the loft.
- What spans the plaza (aqueduct, stairs) is taken out of the picture while the hero walks beneath or behind it; its shadow stays.
- Railings with collision wherever a drop hides behind the platform's own edge.


# v4 — after the third outside critique (two critics with patches, two newcomers in their second sitting)

## New ways ("ここがここにつながるのか")
- **Waterfall → shrine beside the lantern.** Three moths and a glow speak of the cave behind the great fall; rungs behind the water lead up into it from the pool;
  turning the cistern's valve stops the fall for good. From the cave a ladder goes up into the little lit house on the plaza, whose barred door has been in sight since minute two.
- **The graves of the lanterns (灯籠の墓場), the one real side road.** The paved road of the gorge goes on over the river and ends at the brink; two dead lanterns glow up when your own light comes near, a ladder
  goes down into the haze and is three too short. z -20: ledge, fore-room, the field of dead lanterns, the room of the mirror, a straight passage with two archers, and a ladder of twenty-two.
  * `mem` lanterns glow while the hero is near, each adds the next note of the plaza's song (sfx `memo`). Beside a lure they stay dark: that is how to tell the four false glints from the true one.
  * While he climbs, the world is cut open at his own height (`game.slice` with `onLadder`): moth cave, slope, basin stairs, first torii and the first street slide past before the floor of the lit house closes under him.
  * The house: a hearth, a note (「あの人が 帰るまで 火を 絶やさないこと」), a cat that can be stroked. Its door opens to the first street and stays open. Smoke from the vent on its roof, right over the hearth, is the promise from outside.
- Barrel stairs always have an alcove (long stair 3, great stair 1).

## Fairness and depth of the fights
- Every blow is announced by the same white glint .24 s before it lands. Soldiers and watchmen sometimes hold the arm up (.92 s instead of .56): who dodges by rhythm is caught, who reads the glint is not.
- A light cut stops a blow only in its first .2 s. After a dodge at the last moment ONE cut bites x2.2 (amber).
- The bird's head can be hit when it is down (x1.25); the dead lamp in the middle is cover against ring, flame, beak and claw; the ring of the second phase comes 1.5 s after the scream.
- Neighbours of a struck foe wake up (5 tiles, with 足袋 3.2). Nobody notices you from a floor that you do not see.

## Second round
After the ending 「二周目へ」: finds, levels and sparks stay, short cuts close again, enemy life x(1+.55n), damage x(1+.3n), sparks x(1+.5n).

## Reading the picture
- Standing at an edge shows where you would land (pale: free, amber: costs, red cross: death) and the camera leans over it. Holes in the tower's floors are framed by beams.
- Pushing up anywhere within a tile of a ladder's foot is enough to take hold of it.
- 画質 (低/中/高/自動) in the settings; 自動 measures and remembers.


# v1 (27 Dec)

DIFFICULTY. Aim: a first-time player falls about 20 times before the bird is dead. Learnt by dying: what is unfair stays if it (a) always
happens at the same place, (b) can be avoided the second time, (c) can be noticed by whoever looks. Complaints about such places are not fixed;
complaints about not seeing or not being able to act are.
- being hit: stagger .46 s (dodge from .3), heavy blows (push >= 8) throw you down for .9 s (dodge from .5). `PLAYER_CONFIG.flinch`, `PLAYER_CONFIG.down`
- a blow that lands is followed by the second one half as often as a miss is.
- every blow x1.18 (`PLAYER_CONFIG.blow`), breath 44/s in a fight and 84/s away from it
- eight ambushes: six round a corner (`camp`, a trigger area each, .36 s of warning, breath and dust before), two from a roof (`roof`)
- the false lantern offers 休む like the real one. Sitting down costs 66. Striking first leaves it half cracked

FOUR THINGS, each can do something new and has a price. No find raises a number any more.
| 帰りの火種 | back to the great lantern with all sparks, three times in a journey; takes 1.5 s, a blow ends it | on the body of a townsman who went to look for fire and fell before he could use it |
| 敵の灯籠 | ordinary husks take you for one of them; 3 life a second, walking pace, no button but it comes off; the watch, beasts and golem are not fooled | left where memory 11 was seen |
| 火打ち石 | a full charge sends a flame that lights lamps and burns dry creepers; it startles, 5 damage | the back yard |
| 銅の鏡 | the first .075 s of a dodge turn arrows and pots | the graves |
Three vessels (雫の器) and the sluice handle stay.

MEMORIES (src/view/art/folk.ts the figures, src/stage/memories.ts the scenes, src/view/scene/memories.ts how they are drawn). Fourteen places where the first moment of a scene stands still as embers. Two tiles away it goes on:
5-8 s, the evening darkens, one line of text or none, 120 sparks. 持ち物 → 町の記憶 shows them in the order in which they happened, each as a small play.
Order: egg, chick eats the flame, learns to glide, festival, oil, last boat (in the great cold that froze the source), sluice, lights put out, she feeds the bird, she stands before the watch,
lanterns put on, names forgotten, the keeper leaves, the bird swallows the last fire to save it. With all fourteen the ending has one more scene.
Creepers (`vine`) close a store in the yard and the mouth of the stone face. The niche below the plaza is reached from the plaza's edge over the mushroom on the stump.


# v1.1 (27 Dec, after the first complete run of v1: 34 min, 11 falls, at most two of them by the bird)
- Heavy blow: standing in the stance used to give breath back (14/s), so waiting in it was free. Now it costs 22/s, the blow itself 40, and it reaches the front half only
  (half 1.62). When the breath is gone the arm comes down. A ring round the feet shows what is left.
- Waiting enemies turned a little all the time and never back: after some minutes many had their backs to the way. Now they look left and right and return to where they were told to look.
  Whoever comes along the usual way is looked at; backs are for those who come from a side way or through a short cut (exceptions: the first soldier, the one at the ladder, the patrol).
- The bird: hiding behind the dead lamp was the best thing one could do (10 crashes in a fight, 95 % of all harm). Now he does not charge while the lamp is between the two: he comes over it (leap),
  spits fire over it (`spit`), or runs round it (`round`). To make him run into it, stand in front of it and dodge at the last moment.
- The end: the table no longer covers the picture; the way is drawn darker the longer ago it was.
- The autoplay script never charged a blow (a bug of the tool, not of the game). All numbers of falls measured before 16:30 on 27 Dec are those of somebody who never uses the heavy blow.

# v1.2 (27 Dec)
The idea, in short: the way on is under your feet where the bridge breaks off; from everywhere else the gorge must not look like a place one can get down to; no wider view of the camera there;
once the bridge is down one cannot descend there any more, but a short cut is open, so nobody is stuck; from the bottom of the gorge two ways part. No signpost there.
- **The split.** Between plaza and bank the rock is open: x 87-92, y 70-80, floor -2.6 in the north, -4 in the south (`level.split`), overgrown with big mushrooms. The bridge (five wide, 87-91) spans it, drawn up on the far side.
  Whoever stands within 4.5 tiles of the broken end sees the mist in it part (`uSplitK.x`, sound `part`, spores rise). From the plaza and the lane it stands full of mist (`uSplitK.y`).
  Every fall in there is soft (`level.soft`, also the ledge in front of it and the basin under the fall); 540 ways to step or leap off end unhurt in it, none on the other side (e2e/rules/broken_bridge.test.ts).
  From the ledge (z -4) one leaps on to a mushroom at the bottom. No ladder down from the lane any more, and the railings along lane and causeway hold.
- **The gorge as a sea of mist.** plaza, town: `mist: 1`, short `fogRange`. On the ledges under the causeway and under the start (`ledge`) nothing below shows, nothing glints through, and the mark at the edge is grey
  and says nothing (`isHiddenByMist`) until one has been in the gorge once. The mushrooms below the causeway are still there: a way for those who know.
- **From the bottom of the gorge.** East: the scaffold, machine room, ramps, to the far side of the bridge (handle, stone about the catch, meadow with a memory and the lantern of the husks). West: valley of bones, cave, golem, well.
  Either first; both are needed (the handle opens the sluice that empties the cistern, the well leads to it).
- **Bridge.** The catch can be shot from both sides. The stone that tells it stands on the far side; before one has read it nothing glimmers and no shot bends towards it. Down, its ropes hold: no way into the split.
- **The landing stage under the start** (was: a bare rock 8 x 18 with one vessel). Six deep now, a broken pier runs out from it, the vessel lies on it. Pale lines on the cliffs show how high the river once stood. The memory of the last boat (m6) is told here:
  the boat lies in the air where the water was, and glides away over the mist. Its old place in the east of the gorge holds sparks (i_boat).
- **The bird learns.** Hiding close behind the lamp had stopped to pay in v1.1, waiting ten steps behind it had not (10 of 24 fights won by a stand-in that only waits, 8 crashes each). Now each crash dazes him shorter (3.4, 2.7, 1.8 s),
  and after two of them he counts the lamp as an obstacle from any distance. In his second half he forgets half of it. Same stand-in: 0 of 24. The open fight did not change.
  Where the hero stands behind the bird a window opens in it (`view.overBird`).
- **Marks and lines that said something wrong**: the red cross at walls is gone; the line about striking while falling comes when there is somebody below; a drink asked for while a memory begins is not lost; the hatch in the shrine is climbed from every side;
  a place is named once, never over a verse and never in the middle of a fight; the lantern lights also when he stands at a wall.
- **The well lift.** The cut through the ground begins below the pavement and no longer opens the hall, the houses or the shrine on the way; rooms he has not been in stay earth (`game.seen.r_*`). The shaft of light thins out where he stands behind it.
  While a lever shows what it has moved, the foes stand still too (`stepFoes`, not in the fight with the bird). From the stair one sees the landing of the cistern before stepping on it.
- The great lamp is lit from every side.
- Saves of v1.1 go on: whoever saved on ground that is gone falls softly, whoever saved where rock stands now wakes at the lantern (checked for all 257 places).
- **First complete run of v1.2**: 28 min 36 s, 3 falls (v1: 34 min 25 s, 11), memories 13/14, finds 8/8, ways 9/9, lights 5/13. Order, read from the colours of the line on the last picture: town, bridge end, gorge west (well, golem), gorge east (works),
  over the lowered bridge to the shelf behind the wheel (m5), cistern, tower, first fight with the bird; then the long ladder and the deep places; second fight won. Fell on the shelf behind the wheel (131.7, 83.6, -6: a drop from the works' top deck), once at (78.2, y-z 54.6: hall or cistern below it),
  once with the bird, three steps south of the lamp. Not found: m9 (76.5, 80.2, -12) under the cliff of the plaza. Eight full heals of the road lights left unused.
- **To mend**: from the east edge of the meadow over the works (x 131, y 73-80, z 6) a dash leap reaches the outermost strip (x 136-139, z 4), outside the stage. No dead end (a step west costs 95), but the strip should be out of reach.
- **Open** (from two test players, both stopped before their end): the ring of the bird's landing is half hidden by the bowl of the lamp. The boss tester played the bird from before it learned (six crashes, 137 s, all six drinks, won): nobody but the stand-in has fought the learning bird yet.
- A charged blow that breaks a guard gives back 28 of the 40 it cost; the first watchman of the hall walks between gate and far wall.
- Falls of the stand-in (skill .5, without the bird), eight journeys: 6 6 7 11 12 26 and two that did not get past the third loop within 25 tries. Median 11.5, as before.

# v1.2.2 (28 Dec): the picture says what is there
- Nothing goes through anything: the great wheel stands clear of the deck and of the rock in the east. Water comes out of a hole in the rock (`mouth`), smoke out of a vent on the ridge (`smokevent`).
- **The first gate stands across the road**: the first thing on the way is walked through, not past. Its beams are cut into strips, each at its own depth.
- **The bridge falls as one piece** (`addLeaningFloor`, `bridge_side0..13`): slowly at first, then faster, and it jumps once where it lands. Railing, ropes and posts are the same ones before, during and after. It takes 0.8 s.
- What spans the plaza is taken away while one walks beneath it: the walls it leans on have a face behind it (`isOverhead` in `mesh.ts`), or one looks through them.
- The stump of a board before the cave of the great fall is gone: the ladder shows through the water, and one still leaps in from the deck.

# v1.2.3 (28 Dec): how a bell hangs, what a deck stands on
- **Bells.** Two stout posts on foundation stones, a beam across them, an iron strap round the beam, a hook through the loop of the bell. In the loft it hangs whole (`bellpost`, `bellbeam`, `bellhook`), and nobody has to be told what the ruin
  on the upper terrace was: four posts and a small roof, the beam broken in the middle (`bellbeam_hanging`, `bellbeam_fallen`), the hook still in the loop of the fallen bell. Both bells are where they were and do what they did.
- **The wheel turns by the water.** An overshot wheel: the trough (`trough`, `flume`) ends over its top, a little past the crown, and the water falls into the buckets of the left side (`wheelwater`). They stand open towards the sky, grow heavy and go down;
  low on the left they tip over and pour it into a brook that runs to the river. So the left side goes down (`spinSpeed` is negative), once around in ten seconds. Before, the water fell two tiles behind the wheel and touched nothing.
  A shaft (`wheelshaft`) goes from the hub into the rock: that is where the pumps are. The new end of the trough can be walked on and leads nowhere new: over the edge is the lower deck, which has its stairs and its ladder.
- The first gate: its lower beam goes through the posts, the upper one lies on them. So there are two rows of strips, one behind the posts (`torii_beam`) and one before them (`torii_top`). In one row the posts stood before the roof they carry.
- The decks of the works stand on posts (`mast`: in the level from the beginning, but never painted). One walks around the three that stand on the lower deck. A post is a row of pieces, five tiles each, the last one as long as is left (`Prop.down`).
- Whoever leans over the edge of a side wall in a room is no longer sliced by it (`addFigure`, `Sprite.wallTop`: the strip over the wall comes just before the cut of the wall in the order of depth. The light still falls on it where he stands).
- A wall that reaches to his chest opens a small round hole, no longer a square window with half a flag missing beside it.
- A cut through the ground never lies exactly on the seam between two layers (`findSeams`): there the ground was missing for a moment on the way down the well.
- The clouds round the roof have no straight seams, and light from outside the picture no longer glows in at its edge.

# v1.3 (28 Dec): no short cut without a reason
All 25 ways that leave out a part of the road were listed and gone through one by one. A short cut stays when it is a find, a reward or a risk; what only happened to be there is gone.
- **Gone**: the mushroom under the landing stage; the three broken steps from the south end of the bank down to the works (the bank ends in a dike); the rock below the lower boards; the gap in the parapet of the
  first street, above the boat (and nobody leaps over the parapet from the rim of the basin); the alley out of the back yard; the lower ledge under the causeway.
- **Under the causeway** three mushrooms stand in a loose group and look like nothing but mushrooms. From the ledge one leaps on to the nearest, south-east; whoever leaps down beside it loses two thirds of his life.
- **Under the landing stage** stand the broken piles of the pier (`level.stakes`, `isOnStakes`). A fall on to them costs at least 100, also with the plunging blow: at first that is death,
  with one more vessel one gets up again with 12. The tall ones reach out of the mist, so that one can see from above why.
- **The basin under the fall** is dug out: up to the chest in the middle (-12.6), dark where it is deep (`PLACES.deepPool`). That is why nobody is hurt who leaps into it.
- Kept on purpose: the gaps in the railing of the aqueduct. Only a blow that throws (`edge: 1`: the charge of the shield bearer) sends the hero through them; it makes the fight up there harder.
- e2e/rules/ledge_falls.test.ts leaps from every edge at these places in eight directions.

# Story: why each thing is where it is
Whatever stands in the stage has a reason in this story. A new prop, scene or line is checked against it first.

## What happened
1. The gorge was once shut in ice. A giant carried a fire down into it and died there: its bones lie in the gorge, and fire still sits in its eyes. The ice melted, and there was a river.
2. The town was built at the river. It put the giant's fire into a bowl on a tower, right above the source of the river: the great lamp (大灯). As long as it burns, the source does not freeze.
   The river turns the wheel, the wheel presses the oil, the oil feeds the great lamp and every light in the town.
3. The keeper (火守り) looked after the great lamp with his wife and daughter. The daughter found an egg. The bird that came out of it eats fire.
4. Then came the great cold (大寒波). Not even the great lamp could keep the source from freezing, and the river sank. The last boats left. The town shut the sluice to keep what water there was, so the wheel stood still. There was no more oil, the lights were put out one by one, and the great lamp burned low.
5. In the dark people put their lanterns over their heads so as not to lose each other. When a lantern went out, whoever wore it forgot who he was. Those are the husks. The daughter did not put hers on.
6. The keeper went down into the gorge to look for fire; his daughter wound her red scarf round his neck. His light went out down there and he forgot who he was. The bird swallowed the last fire of the great lamp before the wind could put it out, and has guarded it on the tower since: it never
   took the fire for itself. The cold is long over, but with the great lamp dark the ice in the rock has stayed.
7. The game begins: the keeper wakes. All he knows is that he lights lamps. He follows the lights his daughter has kept burning, up to the tower. The bird, beaten, gives the fire back.
8. The great lamp burns. The townspeople know themselves again, the ice melts, the river comes back, the wheel turns, and there is oil again. His daughter comes up the stairs and he is home.

## How it is told
The picture tells it. Words are only for what no picture shows: who somebody is, why, and what goes on inside a head. A scene that is understood by looking at it has no words (m2, m3, m4, m9, m10), the others have one line. The giant and the ice before the town are never spoken of.
- **First flame in the plaza's lamp**: the look up the tower ends on the dark great lamp and the bird beside it, with 「覚えているのは 灯をともす仕事だけ」 (`stepTowerPan`). That is his reason to go up.
- **Memories** (`src/stage/memories.ts`): m6 the great cold (it snows, `snow`) and the source freezes, m7 the sluice, m8 the lights. m10 is what the watch believes (the bird steals fire), m14 what is true (it keeps it safe). m11 the daughter only holds her lantern: it is the one that lies there afterwards. m12 the same people as in m11.
  m13 she gives him the red scarf that the hero has worn from the first minute.
- **The source** (`frozen` in `level.falls`, `springmouth`, `icefall`): a fall of ice in the rock under the plaza, beside the giant's bones. Everybody who goes west in the gorge passes it.
- **The wheel** stands still, and there is no water in its trough or its buckets, until the hero opens the sluice (`after: 'drain'` in `level.falls`, `game.flags.drain` in `drawWheel`).
- **The bird** turns its head to the bowl before it fades, and the fire goes there from its beak (`giveFireBack`).
- **Dawn** (`showDawn` in `src/rules/ending.ts`): the town, where the lanterns turn from red to amber; the source, where the ice glows, melts and falls as water; the landing stage, where the river lifts the boats up to the pale lines on the cliffs. The full river is water body 4.
- **The last scene**, for whoever has found every memory: the figure of the keeper, with the scarf, walks up to the hero and becomes one with him (`joinsHeroAt`).
