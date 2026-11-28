# TITLE FIGHT: design doc

*Hit and don't get hit.* (Working title was LUNGE; the folder, code and replay files still use that name.)

The current state of the game: rules, the reasons behind them, and what to watch. Update it when rules change.

## Vision
A top-down 1v1 spacing game, like UFC or boxing: live at the edge of each other's reach, get in, land, get out without getting hit. It's built on visible commitment (windups, recoveries) and reads, not on combos or execution.

## Core loop
1. **Neutral:** hover around each other's ranges. Walking backward is slower than walking forward, and stamina regen rewards moving in.
2. **Commit:** throw an attack, step in, or put the guard up. Every action has a windup and/or recovery you can see.
3. **Punish:** whiffs, blocked mediums, missed parries and broken guards each leave a window.
4. **Reset:** hits knock players apart, so no combos except off a wall splat.

## The triangle (main rock-paper-scissors)
| | Beats | Loses to |
|---|---|---|
| **Light** (jab) | medium (faster) | heavy (armor), block, parry |
| **Medium** | heavy (faster, breaks armor) | light, block, parry |
| **Heavy** (power shot) | light (armored windup), **block** (guard break) | medium, parry, stepping out |
| **Block** (hold) | light, medium | heavy, being circled (front only) |
| **Parry** (press timing) | everything | bad timing: you're unguarded (tap) or just blocking (hold, so a heavy breaks you) |

Same attack at the same moment = clash.

## Attacks (boxing layout: jab longest, power shot shortest)
| | Reach | Windup | Recovery (hit / block / whiff) | Damage | Stamina |
|---|---|---|---|---|---|
| Light | ~240 (140 lunge + 56 fist) | 0.07 | 0.07 / 0.15 / 0.22 | 1 | 12 |
| Medium | ~170 | 0.13 | 0.14 / 0.28 / 0.33 | 2 | 20 |
| Heavy | ~104 | 0.24 (reactable) | 0.23 / 0.45 / 0.50 | 3 | 35 |

- Reach = lunge travel + fist reach + both body radii. The dashed arcs in game show it.
- **The jab's reach comes from the body lunge, not a long arm.** A whiffed jab carries you 187px, straight into their heavy range, and leaves you stuck 0.40s. A step moves 111px but gives control back in 0.28s, so stepping in and then jabbing beats a double jab. v17 tried a long arm (60 lunge + 136 fist) and reverted it: it looked odd, and only bodies can be hit, so a long arm let you jab with no risk to your body.
- **Input buffer:** an attack or step press is remembered for 0.1s (Tuning → All attacks; 0 = off). Between Street Fighter 6 (~0.07s) and Smash Ultimate (0.15s): forgiving enough that you don't need frame-perfect timing, short enough that a stale press doesn't fire after you've changed your mind. Only the last press counts. Holding a button does not repeat it or extend the buffer. **Block/parry is never buffered:** a block held or pressed during recovery comes out as a plain block with no parry window. A parry needs a fresh press on a frame where you can act, otherwise it becomes an automatic wake-up parry.
- **Momentum lunge:** moving toward your aim adds up to +80px reach (green on the line), and moving away loses up to 40px (red).
- **Counter hit:** hitting someone during their windup = +1 damage.
- **Hit advantage:** the hitter acts first by 0.02 / 0.08 / 0.15s. **No true combos:** after any hit, a defender holding block blocks the fastest follow-up (checked in tests). After a light hit the players end up ~143px apart, still inside jab range (240), so the hitter has a small "turn": jab again (beats their medium or jab), but block, parry and a sidestep beat it. Knockback barely changes that gap (1450 knock only gets to 187px), so if jab pressure feels oppressive, the lever is the light's hit advantage (`lightAdv`, 0 = even), not knockback. Medium and heavy hits do separate the players (197 / 251px).
- **Wall splat:** knockback into a wall at speed = extra stun, the one guaranteed follow-up. **Once per combo:** after a splat you can't be splatted again until you've had control. Before this, a pinned player could be looped to death (7 splats in a row in testing). Now it's splat + 1 follow-up, then the victim gets control (holding block through it guards immediately). **v37 fix:** "had control" used to mean one free frame, so a punch already on its way re-splatted the moment the stun ended; in a corner a CPU managed 100+ splats in one combo. Now the victim must have had control for **0.5 s** (Tuning: "Wall splat again after") before another splat. Tested with a 95% CPU in a corner: at most 1 splat per combo.
- **Feint:** two ways to cancel a medium or heavy windup, both costing stamina (6 + 40% of the punch's cost; 20 for a heavy). A light has no feint; it's too fast to fake.
  - **Step-feint:** press step during the windup: cancel straight into a step.
  - **Feint in place (v38, heavy only since v39):** press heavy again during its windup (the medium's 0.13 s windup left only ~0.07 s to re-press, too fiddly; the medium keeps the step-feint): cancel, then a short **feint recovery** (0.15 s): you can walk at 60% speed but can't punch, block or step, so a good read still punishes it (it shows as punishable). A re-press in the first 0.06 s of the windup doesn't count, so a double-tap isn't a feint. Tuning: feint recovery / move speed / grace.
- HP 8.

## Defense
- **Block** (hold L1): front ±70°, 0.4× move speed, stamina drain plus a cost per blocked hit. The blocker acts first after a blocked light (+0.03) or medium (+0.12). Heavy = guard break (1 damage, the attacker is +0.25s, close enough for a medium follow-up). Out of stamina = guard breaks.
- **Parry:** every press of block = 0.12s parry window, tap or hold. A parried attacker is stunned 0.5s. A press within 0.4s of the last one gives no parry (no mashing). No artificial whiff penalty: the risk is being unguarded or blocking a heavy.
- **Step** (X): about 70px, 0.12s, recovery 0.15s, 18 stamina. **Not invulnerable.** Forward steps go 1.1×, backsteps 0.8×. In momentum modes a step adds to your velocity (capped at 2.2× walking speed).
- **Plant** (Circle): stop dead; costs more the faster you're moving. During a recovery it only stops your slide.

## Movement and stamina
- Walk 260 px/s, backward 0.7×. **Balanced** momentum preset (accel 0.4s, coast 0.9s, slide 1.0s). Walls bounce at 60% if you hit them faster than walking.
- Stamina 100. Regen 28/s after a 0.6s delay, ×1.4 moving in, ×0.35 backing off. Landing a hit refunds half the punch's cost (v49; it was a flat +20, so a landed jab, cost 12, gained 8 stamina and jab spam paid for itself).

## Characters (Exhibition → character select)
- v31: **The Mask** (heavy hitter, placeholder name and the Ladder boss): heavies do +1 damage; slower heavy windup, +3 step cost, slower backing up. Has full art (faces, hero, victory, defeat). The plan is 20+ boxers, many of them non-human (e.g. a shark), so top-down sprites will replace most drawn looks.
Each character = Standard (your Tuning values) + explicit trades (`characters.js`). Each strength is paid for, and **reach is traded sparingly**: without projectiles, reach is the main currency of the game.

| Character | Gets | Pays | CPU personality |
|---|---|---|---|
| **Mack Moreno** (All-rounder, was Standard) | — | — | balanced |
| **Eli Vance** (Out-boxer) | +10px jab reach, −3 step cost | +0.03s heavy windup, −1 HP | jabs, stays long, steps a lot |
| **Bruno Kade** (Pressure fighter) | +0.2 block walk speed, +1 HP | −10px jab reach, −0.1 backward walk | guard-walks in, heavies |
| **Ray Sato** (Counter-puncher) | +0.03s parry window, +0.1s parry stun | −15% stamina regen, −10px step | waits, parries a lot |
| **Jojo Reyes** (Dancer) | +15px step, −3 step cost | +4 stamina to block lights and mediums | steps in and out, step-in attacks |

**Reach trades are small (±10px).** The Out-boxer pays for range by being worse up close (slower heavy), not by having a worse jab. A jab specialist with a bad jab made no sense.

**Matchup sims** (CPU vs CPU, both with the Standard brain so only stats differ, 160 rounds per pair, `tools/tests/matchups.js`):
v19 (with scorecards): overall Standard 53%, Out-boxer 51%, Dancer 51%, Pressure 49%, Counter 46%. No single matchup is worse than 44/56. v18: 48–53%. Sample noise is about ±5% per pair. Earlier: v17 45–53%, and the first version (±15px jab) 39–61%.
These are smoke tests, not human balance.

**CPU style:** in Exhibition the CPU uses the Standard brain unless "CPU uses this character's fighting style" is ticked. Personalities are mainly for the Ladder.

## Match modes (v40): Boxing (default) and Rounds
- **Boxing** (Exhibition → Mode; the Ladder always uses it): a **fixed number of rounds** (1-15, default 3, 60 s each). Health 0 is a **knockdown**, not the end of the round:
  - **The count:** 5 s (Tuning), **the clock keeps running** (at real speed, even during the slow-mo). Knocked down with 2 s left = saved by the bell.
  - **"DOWN!"** with slow-mo, the crowd roars (no bell), then the **replay** plays inside the count, ending ~1 s before the boxer gets up, with the count still shown in the replay's top bar. A / Enter skips to the live count.
  - **Corners:** the standing boxer walks to their corner (P1 top-left, P2 bottom-right, just inside the ropes). The downed boxer gets up where they fell, pushed at least 300 px clear of that corner, so the fight restarts from range: no choosing where to stand up and no invulnerability needed (the user's idea). **"BOX!"** and it's live.
  - **Getting up:** with 50-80% of their (new) max health, depending on their **stamina when they went down** (spamming and getting dropped costs more). Stamina is topped up to at least half.
  - **Max health -1 per knockdown for the rest of the fight** (refills between rounds only up to the new max). The HUD shows lost segments dark red and struck through.
  - **The 3rd knockdown is a T.K.O.** (Tuning: knockdowns for a T.K.O.; per fight via setup.kdLimit, e.g. tougher Ladder bosses), even near the bell: slow-mo, crowd, replay, triple bell, match over.
  - **Scoring:** every round goes to the judges' cards; each knockdown costs the downed boxer a point on every card (an otherwise even round with a knockdown = 10-8; 10-9 rounds become 10-8). After the last round the three judges' **totals** decide: unanimous / majority / split decision, or a **draw**. The stats screen shows "T.K.O. in round N" or the decision and the three totals (e.g. 29-28 30-27 29-28), plus knockdowns suffered.
  - HUD: beside the timer, red diamonds = knockdowns suffered (of the T.K.O. limit); "ROUND 2 / 3".
  - **Health default 8 -> 15** (saved settings at 8 move to 15). CPU-vs-CPU sims (30 fights each): with 12 health and getting up with 25-50%, every fight was a T.K.O., mostly in round 1 (~1 min); with 15 health / 50-80%, fights last ~1.5-2 min and most T.K.O.s come in rounds 2-3. CPUs trade a lot; humans spacing carefully should reach the cards more often. Watch this in playtests.
- **Rounds** (the old mode, kept as an option): first to win N rounds (1-5), a K.O. ends the round, time-outs go to the judges. Tag team always plays Rounds.

## Clinch (v41; Triangle / Y, keyboard R, arrows-keyboard L)
- **Reach out** (0.22 s, you can still turn and creep at half speed), then grab whoever is **close (within 34 px of touching) and in front** (within ~57°). It **beats block and armor** and catches a windup (cancelling it). Costs 10 stamina. **Misses** (out of range, behind you, or they stepped away): 0.4 s punishable recovery.
- **Held 1.2 s** chest to chest: the clincher **regains 30 stamina/s**, the held boxer **loses 15/s**. Then **"BREAK!"**: the ref pushes them apart (to ~250 px) and both recover 0.2 s.
- It's slow, so a jab thrown at the same time beats it.
- **The ref:** the 3rd clinch by one boxer in a round gets a **warning**; every one after that **costs a point** on all three cards (just -1, unlike a knockdown's 10-8).
- **CPU:** clinches sometimes when it's close and cornered, tired (<30% stamina) or hurt (<30% health): about once a minute at low skill, once every ~3 minutes at high skill in tests; no point deductions seen.
- Uses: escape a corner, catch your breath, survive after a knockdown. All numbers in Tuning → Clinch.

## Knockdown count details (v41)
- The downed boxer now **stands up during the count** (after 2-3.4 s: sooner with more stamina, +0.4 s per earlier knockdown in the fight) and **walks to their own corner** (P1 top-left, P2 bottom-right), arriving just before "BOX!". The standing boxer goes to theirs, so every restart is corner to corner. No randomness (replays must replay exactly).

## Settings (v41)
- Main menu / pause → **Settings**: master volume, sound effects volume, crowd volume, K.O. replay, range rings. **Tuning (advanced)** is one button further (every number in the game).
- **Game speed** (Tuning → Match, 0.5-1.5x): scales the whole fight (movement, punches, windups) for feel testing; the round clock stays real time.

## Reach rebalance (v42)
- **Less lunge, more arm:** jab lunge 140 -> 80 px and fist 56 -> 70 (max reach from center 218 -> 172 px); medium lunge 80 -> 60. You travel less per punch (more control), and the jab's threat zone shrinks ~20%. Saved settings at the old defaults move to the new ones.
- **CPU data (8 matches per skill, before -> after):** jab share of damage 49/50/58% -> 58/51/56%, fight length unchanged. The CPU picks punches by range and is weighted ~50% toward the jab, so with less reach it just walks closer; CPU-vs-CPU fights measure the CPU's habits more than the jab's strength. Other jab levers tried at CPU 0.75 (windup 0.09, cost 16, recovery 0.2, and all three) moved its share only 48-59%. Not applied: judge the jab by human play. The CPU throwing more heavies is a CPU-personality job.
- **Character trades rescaled for 15 health:** with health 8 -> 15 (v40), a ±1 health trade was worth half as much. Bruno had dropped to 33% overall and Eli rose to 59-69%. Now Eli is -2 health / +7 jab reach (was -1 / +10) and Bruno +2 health / -7 jab reach (was +1 / -10). Matchups (40 rounds per pair): everyone 45-55%.
- **Clinch ties (v42):** a clinch that grabs on the same frame a punch would land wins (the punch is cancelled); clinches resolve before punches. Simultaneous starts: jab and medium beat the clinch (they land at ~0.07-0.18 s, it grabs at 0.22 s); the clinch catches a heavy (0.24 s windup) by ~0.02 s, a read, not a reaction.
- **Accuracy:** the stats screen shows each punch as landed / thrown (accuracy %), plus overall accuracy.
- **v43: heavy damage 3 -> 4** (power punches should decide fights; boxing / fighting-game target: the jab is the most thrown, ~35-45% of damage, power punches do most of the damage and score most knockdowns). Saved settings at 3 move to 4. The Mask's heavy is now 5; matchups still 46-55% everyone.
- **Knockdown cause stat:** the stats screen shows knockdowns scored by light / medium / heavy (in the copied stats JSON too). CPU fights (16 at 0.75): jab ~50% of knockdowns, medium ~40%, heavy ~8%, because the CPU rarely throws heavies; heavy 3 vs 4 barely changed CPU numbers. Watch it in human games.

## Meter, traits, specials, showboat (v45: framework + 2 test boxers; js/specials.js)
- **Each boxer: Body / Style / Signature.** Body = 2-3 stat trades (size, speed, reach, health). Style = one **trait** (a passive rule). Signature = one **special** on **Square / X** (keyboard C, arrows-keyboard K), paid with meter. The select screens list the trait and special (gold) above the stat trades.
- **Meter = points** (default max 100, 3 bars; a boxer can set their own `meter: { max, bars }`: a 150-max boxer fills each bar slower, a 4-bar one stores more). Costs are whole bars. **It carries over between rounds.**
  - **Earned:** jab 4, medium 8, heavy 12 (points), parry 12, wall splat 8 (for whoever put them there), scoring a knockdown 50.
  - **Streaks:** a hit within 1.2 s of your last one counts as a streak and multiplies the gain (+25% per hit in the streak, up to x2). "3 HIT STREAK" shows from the 3rd.
  - **Drain:** after 4 s without landing anything, slowly (3/s), but never below your last full bar.
  - **HUD:** segmented gold bar under the stamina bar (every boxer since v46; "NO SPECIAL YET" if they have none), with "□ SPECIAL NAME" when you can afford it (and "FULL" when you can afford the full version).
- **Specials fire on press.** A **two-level** special has a full version: keep holding Square through the basic windup and, if you can afford the extra bars, it keeps charging (glowing orange, longer, committed). Release before then: the basic goes off on time. No input delay.
- **Showboat (d-pad, keyboard T / O):** stand still, gloves up to the crowd, build meter (12/s, max 40 per round). Any action (move, punch, block, step...) or letting go ends it. Getting punched mid-showboat is a **counter hit**.
- **Test kits:**
  - **Bruno: Iron chin** (knockdowns don't lower his max health). **Bull rush** (1 bar): charges forward at 1.8x walk speed for 0.55 s, armored vs jabs like a heavy windup, and can throw any punch out of it after 0.12 s.
  - **The Mask: Heavy hands** (his +1 heavy damage, now named). **Haymaker:** basic (1 bar) = a heavy with a 0.16 s windup; full (3 bars, hold) = +0.3 s windup, +2 damage, and it **drops a hurt opponent (40% health or less) in one hit**.
  - **CPU:** Bruno rushes from just outside jab range and throws a medium out of it; The Mask throws Haymakers up close and holds for the full one when he has 3 bars and you're at 45% health or less.
- **Numbers from CPU fights (0.75):** first bar after ~10-17 s; Bruno rushes ~4 times a fight, The Mask throws ~1-2 Haymakers (about a third full). Matchups (40 rounds per pair): Bruno 55%, The Mask 57%, the rest 43-54%: slightly ahead, watch it.
- **Training:** meter is always full. All numbers in Tuning → Meter, specials, showboat.

## Body, stamina, meter curve (v47)
- **Body size and weight per boxer** (Tuning → Body, or a boxer's `mul: { size, weight }`; everyone 1.0 for now):
  - **Size:** scales the hitbox, body pushing, corner spacing and the art. Punch reach is still measured from the body's edge, so a bigger boxer's fist reaches further from his center, but body-to-body ranges are unchanged (reach stays its own stat).
  - **Weight:** divides knockback (a lighter boxer flies further, so he's splatted more easily: no special rule), the heavier boxer moves less in body contact, and the ref's clinch break pushes him less.
  - Both show on the select screen (size in neutral grey, since it's a trade-off).
- **Getting hit costs stamina:** 2 per point of damage (jab 2, heavy 8), so pressure can wear you down, not only your own spending.
- **The standing boxer rests during a count:** +10 stamina/s in his corner (Boxing rounds run ~55 s on one tank; the old Rounds mode refilled at every K.O.).
- **Meter curve:** more from punches (jab 4 -> 5, medium 8 -> 10, heavy 12 -> 15), less from knockdowns (50 -> 35) and streaks (+15% per hit, max x1.5; was +25%, x2). CPU fights: first bar after ~11-14 s.
- **K.O. rules tried and removed (user: a bit unintuitive):** a heavy dropping an open boxer, or being dropped nearly out of stamina, = K.O. Still open: how a real K.O. could exist next to the T.K.O.
- Matchups (40 per pair): 41-60%; Bruno has been high twice (55%, 60%), watch him.

## Slip and the Street preset (v48)
- **Slip (Circle / B; keyboard V, arrows-keyboard J):** a quick head-movement dodge in place, from an open stance. 8 stamina.
  - **Timing:** 0.04 s startup (not a panic button), then **0.2 s dodging window**, then 0.2 s recovery.
  - **Success:** any punch, heavies included, that would really have landed during the window goes straight past. Only real hits count; a punch that wouldn't have reached doesn't. The puncher carries on into his whiff (and its recovery) and **ghosts through** (no body collision until they've separated). The slipper's recovery is **cancelled**, they get +10 meter and "SLIP!" with an afterimage, and for **0.4 s their next punch is a counter hit (+1 damage)**, shown by a green ring.
  - **Failure:** slip into nothing and you're stuck in the recovery, shown red as punishable. It doesn't dodge a clinch (a grab).
  - **CPU:** sometimes slips punches it sees early in the windup (more at higher skill), and counters straight after a successful slip. CPU fights: ~4-5 slips per fight, 30-56% successful.
  - **Plant moved to L3 only** (it was Circle or L3).
  - **Design reasoning:** block = safe but costly; slip = the risky read with the big reward (a counter); step = movement; clinch = a grab. Heavies already have answers (parry, clinch, a jab in their windup), so slip dodges everything.
- **Parry is under review:** safe to attempt (a mistimed tap is a normal block) **and** a big reward (a 0.5 s stun) breaks risk-vs-reward. Options discussed: a modest "perfect block" (no stamina cost, act first, a heavy doesn't break the guard, no stun); Smash-style release-parry; or removing it. Decide after playing slip.
- **Movement: "Street (fully grounded)" preset** (main menu → Movement), a Street Fighter-like feel:
  - **No momentum.**
  - **Reach moved from the lunge into the arm,** same total: jab travel 40 + fist 110, medium 25 + 81, heavy 15 + 45.
  - **Less knockback:** light 550, medium 700, heavy 950.
  - **Crisper stops:** knock friction 12, block pushback 250, no lunge slide.
  - **Splat threshold** 250.
  - **Result:** positions after an exchange are predictable. After a block the boxers end ~25-30 px further apart than they started (10 -> 37, 60 -> 87, 120 -> 133), where the default feel pulls everything to ~110 px.
  - Any other preset restores those numbers.

## Arms and punch layouts (v50)
- **Arm contact = a clash:** while both punches are out, if a fist meets the other's extended arm (before either reaches a body), both punches cancel, nobody is hurt, back to neutral (the existing clash). A body hit always wins over arm contact. Arms being pulled back after a miss can't be hit, so whiff-punishing still lands on the body.
  - **Hands:** each arm sits on its hand's side (Tuning: armOffset 0.75 x body radius): the jab is the lead hand, medium / heavy the rear hand. Head-on, same-hand punches pass each other on opposite sides (jab vs jab, cross vs cross). A jab vs a cross meet on the same line and clash, like real punches crossing.
  - **Effect:** in CPU fights clashes went from 2.0 to 2.4 a minute, so it's not flooding. Tuning: arm contact on/off, armOffset, armRadius.
- **Punch layout** (main menu → Punches), works with every movement preset including Street (which takes the same totals from the arm instead of the lunge):
  - **Jab longest (original):** jab 150, medium 106, heavy 60 (reach from the body edge).
  - **Overhand (tight):** fastest = shortest. Jab 140; medium 155 (the cross / hook); heavy 160 (an overhand right with a committed lunge, its windup armored vs jabs: "ignore the jab and explode in").
  - **History:** the jab-shortest layout failed before because the ranges were far apart (walk through two ranges to use the jab), and a long-arm jab was reverted in v17 because arms couldn't be hit. Tight ranges plus hittable arms answer both.
- **CPU fights can't judge layouts:** the CPU throws whatever punch can reach, so the longest punch dominates in either layout. Jab layout: jab 55% of damage. Overhand (heavy at 175): heavy 60-68%. At 160: ~49%; longer whiff recovery or no armor barely moved it. Decide by human play.

## Standing-boxer view test (v44, Settings → "Test: standing boxers")
- Prototype of a Zelda / Stardew-style look: the ring and everything on the floor stay straight overhead (spacing reads exactly the same), but each boxer is a tall 3/4 sprite standing with their feet on their position. Lower on screen = drawn in front. They flip left / right to face the opponent, lean back when hit, lean into a windup / forward on a punch, and bob when moving; a downed boxer shows their defeat pose lying down. Code-drawn arms and gloves at chest height, behind the body when on the far side. Size setting (x hitbox radius, default 6.2).
- Uses each boxer's hero.png for every direction (everyone borrows The Mask's), so the hero's own gloves show alongside the code-drawn punching gloves. A real version needs arm-less bodies in 5 directions (front, front-3/4, side, back-3/4, back; mirrored for the other 3) and maybe separate heads with expressions (normal / effort / hurt), about 16 images per boxer.

## Rounds and scorecards
- A round ends by K.O. or when time runs out. **Time-outs go to three judges**, scored like boxing: each judge gives 10-9 (10-8 if one-sided, 10-10 if even) and the majority wins the round (unanimous, split or majority decision; all even = draw, no point).
- What they score: **damage and clean hits** (counts most), **effective pressure** (your share of the time spent moving forward), **ring control** (your share of time holding the center), **defense** (blocks + parries, small, capped). Each judge weighs these a little differently (one likes clean punching, one is balanced, one likes aggression), so close rounds can split.
- **Why:** without it, a one-hit lead plus running away won every time-out. Pressure + control are capped at about three hits' worth, so one hit and running loses the decision, but a clear damage lead still wins. Both are checked in tests with real fighters.
- The cards show on screen after the decision (each card in the color of the fighter it went to).

## Sound
- All synthesized in `sound.js` (Web Audio, no files), panned left/right by position. Volume in Tuning; **M** mutes during a match.
- **Sounds are tells:** every windup has a sound. The heavy's is a low rising groan that lasts exactly as long as its windup, so you can react by ear. The medium's is a short inhale. The light's is near-silent on purpose (it's meant to be hard to react to).
- Loudness follows the stakes: heavy hit > medium > light; parry is a bright ring, guard break a crunch, clash a clang, wall splat the biggest thud. Bells: see Recorded sounds below. Clock ticks in the last 5 seconds.

## Replays
- **Every match is recorded** as the inputs each fighter got on every frame. The simulation is deterministic (fixed time step; the only randomness is in CPU decisions and visual effects), so replaying the inputs reproduces the match exactly: positions, hits, every stat. Inputs are rounded to values a replay can reproduce (sticks to 1/1000, aim to 1/10000 rad) as they're read, so live play and replay use identical numbers. Checked in tests.
- **K.O. replay:** after each K.O., the last 3 seconds replay with a big REPLAY marker (v36: solid bars over the HUD, blinking red dot, red frame, so it never looks live), slowing down just before the hit (A / Enter / Space skips). Tuning → Match can turn it off. Built by re-running the match so far silently (takes a few milliseconds), so it costs nothing while you play.
- **Save:** S / (Y) on the end-of-match screen downloads a replay file (~100–400 KB). **Replays** on the main menu opens one: Space / (A) pause, ← → / LB RB speed (¼× to 4×), N / (Y) next round, Esc / (B) exit. The file carries its own settings, so it plays correctly whatever your Tuning is now (yours is put back afterwards).
- A replay is only saved if Tuning wasn't changed during the match (the stored settings would be wrong).
- Replay files are version 2: tag matches also store the waiting partners' inputs (their movement, aim and punches outside the ring). Tag replays saved with v21 won't play back correctly.
- Code: `replay.js`. Groundwork for the training room's record-and-play dummy, the Ladder's mirror boss, and possibly online play later.

## Training room (main menu → Training)
- You (your controls and character from the Exhibition screen) vs one dummy, in the square arena. No timer, no rounds.
- **Change the dummy by punching the pads on the walls** (no menu, on purpose: it's aim practice too). Each punch cycles that pad: **MOVE** still · back & forth · stepping · random. **ACTION** nothing · block · parry · block, then jab back · random attacks (always facing you; parry practice). **DISPLAY** hitboxes + recovery bars on/off. **KNOCKBACK** normal / none (your hits don't push the dummy, so you can keep practicing at one distance). **HEALTH** infinite (HP and stamina) / normal (a K.O. just resets). **RESET** positions.
- **Readout** after every exchange: who could act first and by how much, from your side ("light blocked · you −0.03s"). Matches the rules within one frame (1/120 s).
- **Hitboxes:** body circles (the only thing that can be hit), the attack's hit line at its real width (yellow during windup, red while it can hit), and a bar with the time left in any windup (yellow), recovery (red) or stun (purple).
- Code: `training.js` (pads, the dummy's brain, the readout).

## Tag team (Exhibition → tick "Tag team")
- Two fighters per side, **one in the ring at a time**, so all the 1v1 spacing rules stay as they are. The partner waits **outside the ring and roams freely** there (anywhere between the wall and the edge of the screen; never inside). They start at your corner (the middle of the wall behind your side). The camera zooms out a little in tag matches to show the outside.
- **Their tag zone moves with them** (a half-circle reaching into the ring from the nearest bit of wall), so they can come to a teammate who's stuck. If the teammate runs away from them, that's on the teammate. A CPU partner follows you around the outside (walking around the ring, not through it).
- **Waiting partners aim** (right stick / mouse; the arrow-keys player auto-faces the nearest target) and can:
  - **Tag** button: shout **"TAG ME IN!"** (speech bubble). If the one in the ring is a CPU, it also heads over to tag them in. A CPU partner shouts it when it's 2+ health ahead of you.
  - **Medium or heavy: shove** the other waiting partner. Only if you're aiming at them and right next to them. They slide away, no damage, 1s cooldown (CPU: 2s, and only when they're in its way).
  - **Light: jab from outside the ring.** A real punch with a hitbox along your aim (the fist reaches 60px; the body stays outside), one every 2.5s. It only hurts anyone with a toggle on:
    - **No DQ rules** (Exhibition checkbox): it can hit the **opponent in the ring** if they're close enough to the ropes: 1 damage + 0.35s stagger. A guard facing the ropes blocks it.
    - **Apron brawl** (Exhibition checkbox): it can hit the **other waiting partner**: 1 damage (half of it a bruise that heals) + a short stagger. A partner K.O.'d outside is out for the round.
  - Damage, stagger and how often: Tuning → Tag team. A CPU partner jabs when a target is in reach, after a 0.25s delay.
- **Waiting partners can't walk through each other** (a K.O.'d one can be stepped past), so the other team's partner can stand in your way.
- **Tag:** walk into your partner's zone (the half-circle lights up when you can) and press **Select / Share** (keyboard **Q**, arrows player **]**). Only when you're free (idle or blocking), not during an attack, recovery or stun. The incoming fighter **can't act and can't be hit** for 0.3s (they flicker), so a tag is neither an escape nor a free punish for the opponent.
- **Recoverable health:** half of every hit is a **bruise** (dim pips). It heals one pip every 3s while that fighter rests on the apron (green ring), and resting refills stamina 2× as fast. Only bruises heal, so a match can't go on forever.
- **K.O.:** your partner comes in automatically after 1.2s. The round ends when a whole team is down. Every round starts fresh (both healed, first fighter in).
- **Who controls the partner** (Exhibition, per side): the same controller (you play both), a CPU partner (uses that side's CPU skill), or another player's controller. A CPU tags out when it's 2+ health behind its partner or out of stamina. 
- Stats and scorecards count the whole team (both members share a side).
- Tuning → Tag team: recoverable share, heal time, rest stamina, zone size, tag-in delay, K.O. delay. Replays and K.O. replays work with tags.
- Free-for-all: later, maybe. With several opponents the "toward/away from the opponent" rules (backwalk, regen, step distance) would be turned off.

## Look and feel (v25 polish pass)
- **Boxing ring at night:** canvas mat under a spotlight (lit in the middle, darker toward the ropes), the TITLE FIGHT logo in the center circle, a dark crowd all around that bobs and fires camera flashes on big moments, and a vignette.
- **Ropes** (white / red / white) follow the arena's outline on every shape, and **wobble** when someone is splatted or lunges into them. Square ring: 4 corner posts, the left two in P1's color and the right two in P2's (the tag partners' corners). Round rings: posts all around like a cage, with the far left/right ones in the sides' colors. Pillars are padded posts.
- **Boxers from above** (`looks.js`): head, shoulders, arms bent ~90° in the guard (elbows tucked; the arm straightens on a punch), gloves with cuffs, lit from above. A ring on the floor in the side's color shows who's who (needed for mirror matches). The hitbox is still the same circle; only the drawing changed.
- **Per-character looks** are data, not code: each character has a `look:` in `characters.js` (skin, build, hair, hat, jaw, beard, colors, tank top). Parts library in `looks.js`: builds slim/normal/broad; hair bald/buzz/mohawk/afro/flattop/ponytail/cornrows/slick; hats headband/cap/capBack/headgear/beanie/bandana; jaw normal/big/pointed; beards full/goatee/stubble. A new part = one small function. The same drawing makes the **portraits** on the character select screen, so they always match.
  - Standard: buzz cut, red gloves. Out-boxer: slim, slicked hair, white headband, blue gloves. Pressure: broad, bald, big jaw, stubble, orange gloves. Counter-puncher: flat-top, goatee, pointed jaw, teal gloves. Dancer: slim, pink mohawk, tank top, purple gloves.
- **Crowd sound (v28):** a murmur bed (6 s of noise with slow random swells, so it sounds like many voices) plus a separate roar layer that swells with excitement (big hits, splats, parries) and on a K.O.; quiet in menus. Only the two layers' volumes move. The old version swept a filter up and down with the excitement, which made the 'wailing'.
- **Recorded sounds (v35):** `sounds/*.mp3`, packed into `js/sounds-data.js` by `python3 tools/pack_sounds.py` (a page opened from a file can't load audio files for Web Audio, so they're embedded as base64). `FILE_SOUNDS` in sound.js sets each one's volume / loop points; anything without a file stays synthesized.
  - Bells (v36): **triple** (`bell_triple`) to start the fight, when a round goes to the judges, and when the match ends on a K.O. (the stats screen); **single** (`bell_single`) to start rounds 2+. **No bell on a K.O.**: the crowd roars instead (most rounds end that way). The K.O. replay doesn't repeat the bells or the roar.
  - `crowd_murmur` (a seamless 40 s loop cut from the 90 s recording) is the crowd bed; `crowd_excited` (9 s loop of the steady cheering from the K.O. recording) swells with excitement on top. Only their volumes move.
  - `crowd_ko`: the K.O. roar (v36: the user's trimmed CrowdKo2, ~18 s, dying down into cheering).
  - `crowd_excited` isn't a separate recording: it's the steady cheering cut from the first K.O. roar recording.
  - **Crowd volume** setting (0-2, default 1) next to Sound volume; it also covers the menu crowd.
  - Still synthesized: windup tells (their length must match the windup), punches, blocks, parries, whooshes, UI.
- **HUD:** dark band behind it; segmented health bars (one segment per point; a lost segment flashes; tag bruises dim); thin stamina bar with step/medium/heavy cost marks; boxed timer. ROUND / FIGHT! / K.O. **slam in** (K.O. in red). The controls line only shows at the start of a match (it's on the Controls screen). Range rings now default to off (Tuning → Show attack range rings).
- **Menus:** main menu on the left with a **silent CPU vs CPU fight playing behind it** (attract mode, random characters). Restyled panels and buttons. **Gamepad navigation everywhere**: D-pad / stick to move (stick repeats), A select, B back, left/right change dropdowns and sliders; the focused control gets a gold ring.
- Big text uses Impact where the computer has it (Windows, Mac), otherwise the heaviest system font.
- **v26:** boxers have names (playstyle shown under the name; in code the ids are still standard / outboxer / pressure / counter / dancer). **Gamepad dropdowns** open a list under the dropdown (up/down, A picks, B cancels): browsers don't let a script open the real one. **Menu sounds:** a punch thump on buttons, a tick when moving, a crowd pop on Fight / Training, and a quiet crowd murmur behind the menu that follows the background fight. **Transitions:** screens fade and slide in, buttons pop when pressed, a match fades in from black.

## Character art (v28, `js/art.js`, files in `art/<boxer id>/`, see `art/README.md`)
- PNG art drops in by file name, with no code changes: `hero` (character select, faded behind their side), `vs1-3` (VS screen), five HUD faces (`face_start / flinch / hurt / ko / win`), `win` / `lose` (stats screen), `bg` (their background).
- **VS screen** before every match (not training): diagonal split with each boxer's background, boxers slide in from their sides, VS slams in, frames cycle; about 3 s, A / Enter / click skips. The match hasn't started during it, so replays are unaffected.
- **HUD face** left of each health bar, outlined in the side's color: flinch for a moment after losing health (shakes, red tint), hurt at 40% health or less, K.O. when down or beaten, win on a round or match win. With no art it shows the drawn portrait.
- **Top-down sprites (v31):** `top.png` replaces the drawn boxer in the ring. It faces UP (the top of the image is the front), square, transparent; it's rotated with the boxer and drawn ~2.6x the hitbox radius (`look.spriteScale` changes that). The arms (skin color, skip with `look: { arms: false }`) and gloves are still drawn by code, because they move with every punch and the gloves are the hitboxes. Hit flash / punishable tint apply to the sprite. Never borrowed from another boxer. Per-boxer fitting in `look`: `spriteShoulder: [across, back]` (where the arms attach, as a fraction of the image from its center), `armWidth`, `armLength` (x hitbox radius, default 0.55), `armOutline`, `spriteScale`, `arms: false`, `spriteRotate` (degrees; 180 for art drawn facing the viewer, like The Mask), `spriteShift` (move the sprite back/forward so the shoulders sit near the drawn boxer's, about 0.12 x radius behind center). The arms bend at the elbow like the drawn boxers, with a black outline to match the comic art. The Mask's sprite (v34) is a true overhead view: top of the hood forward, shoulders behind, no face. That's the look to aim for (a front-view bust, even flipped, looks like the boxer is leaning back).
- Art faces right; Player 2 is mirrored. Missing files fall back (face → face_start → hero; no art → the drawn boxer). A boxer with no folder **borrows** the first folder that has art (duplicates until everyone has their own); `art: '<folder>'` in characters.js picks one.

## Ladder (v31, main menu → Ladder; `js/ladder.js`)
- Pick a boxer and controls, then climb **8 fights**. CPU skill rises every fight: 30, 38, 46, 54, 62, 70, 78%, then **95% for the title fight**. Each CPU fights in its character's style.
- Opponents: everyone else in a shuffled order, repeating when the roster is small (never back-to-back), **The Mask** last as the boss (if you play The Mask, a random boxer takes the title spot).
- The board shows the 8 rungs (title at the top), what's done, and what's next. Each fight gets the VS screen ("LADDER · FIGHT 3 OF 8" / "TITLE FIGHT"); after the stats screen, Enter / A goes back to the board.
- **Lose:** Retry (free for now), **Drop a tier** (back one rung, an easier CPU), Back to fight 1, or New run. Quitting from the pause menu goes back to the board with no result.
- **Saved in the browser**, so a run continues later. Beaten boxers are recorded (for unlocks later; everyone is unlocked for now). Winning the title gives that boxer a ★ on the ladder select screen.
- Later: tag-team ladder, a light story / corner-man tips, unlocks, and the full-screen select rework (waiting until the ladder's flow is settled).

## Modes
- **Exhibition:** pick controls, character and CPU skill for each side, then the arena.
- **Training**, **Replays**, **Tag team:** see above.
- **Ladder:** placeholder. Story ladder of CPU opponents (see Backlog).

## Arenas (Exhibition screen) and camera
- **Ring (default):** a square ring (680×680, zoomed to about 0.84×), the closest to a real boxing ring. Tighter than the rectangle: about 2.8 jab-lengths across.
- **Rectangle:** the original wide arena (was called Square before v26; old saved settings move to the Ring). Corners make pressure strong. The training room uses it.
- **Rounded (no corners):** the same width with semicircle ends, like a cage. No corner traps, but walls still splat.
- **Circle (small):** tight, at about 2.4 jab-lengths across. Very aggressive, with lots of wall splats.
- **Rectangle + 2 pillars / + 4 pillars:** pillars block bodies, lunges (a lunge into a pillar bounces like a wall) and attack lines (no hits through a pillar).
- **Big rectangle / Big circle / Big rectangle + 4 pillars:** bigger worlds; the camera zooms out to fit (about 0.6×). Same rules, more room. Good for testing how arena size changes passivity and pressure.
- **Camera:** positions are in world units and each arena has its own size. The camera fits the arena onto the play area; default-size arenas sit at exactly 1× (unchanged). The HUD isn't scaled, and mouse aim converts screen → world. Zoom is a real camera rather than shrinking fighters, because every distance (reach, steps, speeds, knockback) would otherwise need rescaling too.
- All of them go through `arena.js`: walls, bounce and splat use each surface's normal. The CPU avoids walls and pillars and steers around a pillar that's between it and you.

## Controls (gamepad / keyboard + mouse)
R1 / LMB light · R2 / RMB medium · L2 / Space heavy · L1 / E block-parry · X / Shift step · Circle / F plant · Select / Q tag · right stick / mouse aim. Arrow-key player: `/ . ,` attacks, `'` block, Right Shift step, `;` plant, `]` tag.

## Key decisions and why
- **Fixed attacks over charge-to-extend:** UFC footwork needs fixed, known reach. With charging, the edge kept moving and the threat line told the defender everything. (Charge mode was removed in v19; it's in the v18 zip and earlier.)
- **Boxing layout (jab longest):** with the jab shortest, you had to walk through two ranges to use it, so it was useless in neutral. In boxing the jab is the long, safe tool, and power shots need you inside.
- **Block + parry on one button:** the risk comes from timing. Separate buttons would need a free shoulder button, and there isn't one with dual-stick aim.
- **Steps not invulnerable:** invulnerable rolls let you pass *through* threats. In a spacing game you should have to go *around* them.
- **Hit advantage small, knockback separates:** no combos. Every hit resets to neutral with the hitter slightly ahead. Wall splat is the only exception, which makes corners matter.
- **Armor bounce 0:** with a short heavy, bouncing the jabber off the armor pushed them out of heavy range and broke "heavy beats light."
- **Actions that don't need aim go on face buttons:** with dual stick the right thumb aims, so held actions sit on the shoulders and quick actions (step, plant) on face buttons.

## Watch list (test with humans, use the stats screen)
- **Jab spam ("jab wall"):** in CPU matches the light is ~75% of attacks thrown and ~55% of damage, but it's the *least* rewarding per attempt (about 0.45 damage per jab vs 1.2 per medium, 1.6 per heavy) and per stamina. Its edge is range and safety, like a real jab. The skew is mostly the CPU hovering at jab range. Not changed; watch human stats. Levers: light stamina, light whiff extra, block speed.
- **Heavy's effective range** with momentum and step-ins.
- **Block strength:** passive blocking vs. pressure. Levers: block move speed, stamina costs, guard break.
- **Parry frequency:** is it too easy or too hard? Lever: parry window.
- Does medium earn its place as the armor breaker and mid-range tool?
- **Jab-reach trades** (±10): watch the Out-boxer in human play.
- **Jab as movement:** the jab carries you further than a step, but slower and into heavy range. If jab-walking feels cheap, raise the light's stamina cost rather than moving reach into the arm.
- **Scorecards:** do decisions feel fair? Levers: the JUDGES table at the top of `game.js`.
- **Heavy windup sound:** does hearing it make heavies too easy to react to? It's the main audio tell.
- **No DQ jab from outside:** is 1 damage + stagger a fair threat, or does it decide matches? Try 0 damage (stagger only) too.
- **Tag team:** is resting worth the walk to the corner? Levers: Tuning → Tag team (bruise share, heal time).
- **Wall splat:** once per combo now. Watch whether corners are still rewarding enough, or too strong.

## Removed systems (v19)
Charge attacks (glide, pressure-walk curve, charge-step), sprint and running lance, wall kick, the old invulnerable charged dash, and the block on/off and charge-mode toggles were removed to keep the code small for the Ladder. They're in the v18 zip (and earlier) if ever needed. The movement presets (Classic, Balanced, Grounded, Skating, Zero-G) stay on the menu.

## Code map
`config.js` all settings plus the attack table and presets · `characters.js` roster, trades, CPU personalities · `arena.js` arena shapes, collision, pillars, CPU steering helpers · `input.js` devices → per-frame input · `fighter.js` one fighter's state machine · `game.js` rounds, scorecards, tag team, hits, block, walls, events · `ai.js` CPU brain + personalities · `stats.js` match stats and judge totals · `sound.js` synthesized sounds · `replay.js` recording, K.O. replay, replay files · `training.js` training room · `render.js` all drawing (ring, crowd, HUD) · `looks.js` boxer drawing + parts library · `effects.js` particles and text · `menu.js` menus and Tuning · `main.js` loop.

## Testing notes
- The CPU is only for sanity checks. Balance questions need human matches.
- **Tests live in `tools/tests/`** (they ship in the zip but the game never loads them). Need Node.js (a free program from nodejs.org), or ask Claude to run them. From the game folder:
  - `node tools/tests/checks.js`: 118 pass/fail checks (they run on the Rectangle arena unless a check picks another) of the core rules. Run after every change. A FAIL means a rule changed: a bug, or an intended change that needs the check and this doc updated.
  - `node tools/tests/report.js`: how CPU matches play out (attack usage, hit rates, damage share, blocks, parries).
  - `node tools/tests/matchups.js stats 160` (or `full`): character win-rate table.
- **Post-match screen:** press **C** to copy the stats as JSON, to compare sessions or share them.
- Tuning → **Copy as JSON** saves a tuning setup. **Reset defaults** returns to the values in this doc.

## Backlog / future ideas
**Done in v19:** tests moved to `tools/tests/`, legacy systems removed, buffer 0.1, jab check, sound, judges' scorecards.
**Before the Ladder:** make sure CPU difficulty works through reaction and reading, not perfect inputs.

**Done in v20:** replays (K.O. replay, save/load, viewer), training room. **v21:** tag team. **v22:** partner walks the apron, TAG ME IN!, tag-in invulnerability, training KNOCKBACK pad, jab-back dummy fix, partner pros/cons on the select screen. **v23:** apron blocking, shove, No DQ cheap shots. **v24:** free roam outside the ring, aimed jab with a real hitbox, aimed shove, Apron brawl toggle. **v25:** polish pass (see Look and feel); fix: a waiting partner who got hit stayed white. **v26:** square Ring as the default arena, boxer names, gamepad dropdowns, menu sounds, transitions.
**Next:** the Ladder.

- **Determinism:** keep randomness out of the core fight logic. That makes input-based replays, a KO replay with range rings, and later rollback online play possible.
- **Scenario puzzles** ("cornered at 2 HP, get out"), and a **mirror boss** for the Ladder that learns the player's habits.
- Outside-the-box ideas to think about: fatigue across rounds, lasting damage (a swollen eye that narrows vision on one side), a facing-based vision cone, weight classes, a crowd meter that boos passivity and shrinks the ring, a weapons spin-off (dagger/spear/greatsword), 2v2 tag or a three-way free-for-all.
- **Dynamic camera** (follow + zoom with the action), if fixed zoom isn't enough.
- **Story mode (Punch-Out style):** a ladder of CPU opponents, each a readable puzzle with a style, tells and a weakness. Archetypes: Jabber (out-boxer), Brawler (guard-walk + heavies), Counter-puncher (parries), Slugger (armored heavies), Dancer (steps/feints), Wall Bully (corner pressure), bosses with gimmicks.
  - Groundwork done: per-fighter stats (characters) and CPU personalities. Still needed: scripted tells and per-opponent gimmicks.

## Test toggles (v51): making a miss cost something
Problem found in testing: whiffing a long punch at max range cost almost nothing, so the longest punch
controlled neutral whatever its speed. Two Tuning toggles (both off by default) to try:
- **Overextend** (All attacks → "TEST Overextend"): a whiffed punch stumbles you forward (light 12 / medium 28 /
  heavy 50 px over 0.14 s) and adds extra recovery (0.03 / 0.08 / 0.15 s). A punch that lands on a stumbling boxer
  is a counter hit, shown as PUNISH. This is the boxing version of whiff punishing: the body overcommits, no arm
  hitboxes. Works in every movement preset (Street has no lunge slide, so this is its only whiff carry).
- **Step-cancel** (Step → "TEST Step-cancel"): a punch pressed during a step comes out from 70% of the way
  through it (stepCancelAt) and skips the step recovery. In momentum modes the step's speed carries into the
  lunge's reach. Makes step-in jab a real way to cross neutral and reach a stumbling whiffer.
