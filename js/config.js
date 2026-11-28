// config.js: every tunable number lives here.
// CONFIG_SCHEMA drives the Tuning menu; CONFIG holds the live values.

// Fixed world constants (not exposed as sliders).
const WORLD = {
  w: 1280, h: 720,                              // logical canvas size
  arena: { x: 60, y: 110, w: 1160, h: 570 },    // walled fighting area
  radius: 22,                                   // fighter circle radius
  reach: 16,                                    // how far the "blade tip" sticks out past the body
  step: 1 / 120,                                // fixed simulation step (seconds)
};

const CONFIG_SCHEMA = [

  { group: 'Match' },
  { key: 'arena',         label: 'Arena', type: 'hidden', def: 'ring' },
  { key: 'cfgVersion',    label: 'Settings version', type: 'hidden', def: 31 },
  { key: 'matchMode',     label: 'Match mode', type: 'hidden', def: 'boxing' },
  { key: 'punchLayout',   label: 'Punch layout', type: 'hidden', def: 'jab' },     // see REACH_LAYOUTS
  { key: 'streetFeel',    label: 'Street feel on', type: 'hidden', def: false },   // 'boxing' (knockdowns, judges) | 'rounds' (first to N, K.O. wins the round)
  { key: 'hpFixed',       label: 'Health',                       min: 1,   max: 30,  step: 1,    def: 15 },
  { key: 'rounds',        label: 'Boxing: rounds',               min: 1,   max: 15,  step: 1,    def: 3 },
  { key: 'knockdownsTKO', label: 'Boxing: knockdowns for a T.K.O.', min: 1, max: 9,  step: 1,    def: 3 },
  { key: 'countTime',     label: 'Boxing: knockdown count (s)',  min: 2,   max: 10,  step: 0.5,  def: 5 },
  { key: 'kdMaxLoss',     label: 'Boxing: max health lost per knockdown', min: 0, max: 5, step: 1, def: 1 },
  { key: 'getupHpMin',    label: 'Boxing: get up with (share of max) at 0 stamina', min: 0.05, max: 1, step: 0.05, def: 0.5 },
  { key: 'getupHpMax',    label: 'Boxing: ... at full stamina',  min: 0.05, max: 1,  step: 0.05, def: 0.8 },
  { key: 'roundsToWin',   label: 'Rounds mode: rounds to win',   min: 1,   max: 5,   step: 1,    def: 3 },
  { key: 'roundTime',     label: 'Round time (s)',               min: 15,  max: 180, step: 5,    def: 60 },
  { key: 'standingTest',  label: 'Test: standing boxers (3/4 sprites on the flat ring)', type: 'bool', def: false },
  { key: 'standingSize',  label: 'Test: standing boxers size', min: 3, max: 10, step: 0.2, def: 6.2 },
  { key: 'gameSpeed',     label: 'Game speed (everything in the fight, x)', min: 0.5, max: 1.5, step: 0.05, def: 1 },
  { key: 'autoLock',      label: 'Auto-lock aim (both players)', type: 'bool',                   def: false },
  { key: 'aiLevel',       label: 'CPU skill',                    min: 0,   max: 1,   step: 0.05, def: 0.6 },
  { key: 'koReplay',      label: 'Slow-mo replay after a K.O. (A / Enter skips)', type: 'bool', def: true },
  { key: 'soundVolume',   label: 'Master volume (M mutes in a match)', min: 0, max: 1, step: 0.05, def: 0.7 },
  { key: 'sfxVolume',     label: 'Sound effects volume', min: 0, max: 2, step: 0.05, def: 1 },
  { key: 'crowdVolume',   label: 'Crowd volume', min: 0, max: 2, step: 0.05, def: 1 },

  { group: 'Movement' },
  { key: 'momentum',        label: 'Momentum movement (off = classic)', type: 'bool',                def: true },
  { key: 'moveSpeed',       label: 'Move speed (px/s)',              min: 100, max: 500, step: 10,  def: 260 },
  { key: 'backSpeedMult',   label: 'Speed walking away from opponent (x)', min: 0.3, max: 1, step: 0.05, def: 0.7 },
  { key: 'accelTime',       label: 'Momentum: time to reach full speed (s)',        min: 0.02, max: 2,  step: 0.02, def: 0.4 },
  { key: 'brakeTime',       label: 'Momentum: time to stop when reversing (s)',     min: 0.02, max: 2,  step: 0.02, def: 0.4 },
  { key: 'coastTime',       label: 'Momentum: time to stop after letting go (s)',   min: 0.02, max: 8,  step: 0.02, def: 0.9 },
  { key: 'slideTime',       label: 'Momentum: time to stop while committed (s)',    min: 0.02, max: 8,  step: 0.02, def: 1.0 },
  { key: 'retreatDrag',     label: 'Momentum: drifting away from opponent dies off fast', type: 'bool', def: true },
  { key: 'turnRateIdle',   label: 'Turn rate (rad/s)', min: 2,   max: 40,  step: 1,   def: 14 },

  { group: 'Attacks: light (R1) / medium (R2) / heavy (L2)' },
  { key: 'lightTravel',   label: 'Light: lunge travel (px)',     min: 0,  max: 400, step: 5,    def: 80 },
  { key: 'lightTip',      label: 'Light: fist reach (px)',       min: 5,  max: 260, step: 1,    def: 70 },
  { key: 'lightStartup',  label: 'Light: windup (s)',            min: 0,  max: 0.4, step: 0.01, def: 0.07 },
  { key: 'lightRecovery', label: 'Light: recovery (s)',          min: 0.02, max: 1, step: 0.01, def: 0.15 },
  { key: 'lightDamage',   label: 'Light: damage',                min: 0,  max: 6,   step: 1,    def: 1 },
  { key: 'lightCost',     label: 'Light: stamina',               min: 0,  max: 80,  step: 1,    def: 12 },
  { key: 'lightKnock',    label: 'Light: knockback (px/s)',      min: 0,  max: 2500, step: 25,  def: 850 },
  { key: 'lightSpeed',    label: 'Light: lunge speed (px/s)',    min: 300, max: 5000, step: 50, def: 1500 },
  { key: 'lightAdv',      label: 'Light: hit advantage (s)',     min: -0.2, max: 0.5, step: 0.01, def: 0.02 },
  { key: 'lightWhiffExtra',  label: 'Light: extra recovery on a whiff (s)',  min: 0, max: 0.5, step: 0.01, def: 0.07 },
  { key: 'mediumTravel',   label: 'Medium: lunge travel (px)',   min: 0,  max: 300, step: 5,    def: 60 },
  { key: 'mediumTip',      label: 'Medium: fist reach (px)',     min: 5,  max: 150, step: 1,    def: 46 },
  { key: 'mediumStartup',  label: 'Medium: windup (s)',          min: 0,  max: 0.5, step: 0.01, def: 0.13 },
  { key: 'mediumRecovery', label: 'Medium: recovery (s)',        min: 0.02, max: 1.2, step: 0.01, def: 0.28 },
  { key: 'mediumDamage',   label: 'Medium: damage',              min: 0,  max: 6,   step: 1,    def: 2 },
  { key: 'mediumCost',     label: 'Medium: stamina',             min: 0,  max: 80,  step: 1,    def: 20 },
  { key: 'mediumKnock',    label: 'Medium: knockback (px/s)',    min: 0,  max: 2500, step: 25,  def: 1000 },
  { key: 'mediumSpeed',    label: 'Medium: lunge speed (px/s)',  min: 300, max: 5000, step: 50, def: 1800 },
  { key: 'mediumAdv',      label: 'Medium: hit advantage (s)',   min: -0.2, max: 0.5, step: 0.01, def: 0.08 },
  { key: 'mediumTurn',     label: 'Medium: turning during windup (rad/s)', min: 0, max: 30, step: 0.5, def: 8 },
  { key: 'mediumWhiffExtra', label: 'Medium: extra recovery on a whiff (s)', min: 0, max: 0.5, step: 0.01, def: 0.05 },
  { key: 'mediumWidth',   label: 'Medium: extra hitbox width (px)', min: 0, max: 30, step: 1,   def: 4 },
  { key: 'heavyTravel',   label: 'Heavy: lunge travel (px)',     min: 0,  max: 400, step: 5,    def: 30 },
  { key: 'heavyTip',      label: 'Heavy: reach (px)',            min: 5,  max: 200, step: 1,    def: 30 },
  { key: 'heavyStartup',  label: 'Heavy: windup (s)',            min: 0,  max: 0.8, step: 0.01, def: 0.24 },
  { key: 'heavyRecovery', label: 'Heavy: recovery (s)',          min: 0.02, max: 1.5, step: 0.01, def: 0.45 },
  { key: 'heavyDamage',   label: 'Heavy: damage',                min: 0,  max: 8,   step: 1,    def: 4 },
  { key: 'heavyCost',     label: 'Heavy: stamina',               min: 0,  max: 100, step: 1,    def: 35 },
  { key: 'heavyKnock',    label: 'Heavy: knockback (px/s)',      min: 0,  max: 3000, step: 25,  def: 1250 },
  { key: 'heavySpeed',    label: 'Heavy: lunge speed (px/s)',    min: 300, max: 5000, step: 50, def: 2200 },
  { key: 'heavyAdv',      label: 'Heavy: hit advantage (s)',     min: -0.2, max: 0.6, step: 0.01, def: 0.15 },
  { key: 'heavyTurn',     label: 'Heavy: turning during windup (rad/s)', min: 0, max: 30, step: 0.5, def: 3 },
  { key: 'heavyWhiffExtra',  label: 'Heavy: extra recovery on a whiff (s)',  min: 0, max: 0.5, step: 0.01, def: 0.05 },
  { key: 'heavyWidth',    label: 'Heavy: extra hitbox width (px)',  min: 0, max: 30, step: 1,   def: 8 },
  { key: 'showRanges',    label: 'Show attack range rings (learning aid)', type: 'bool',        def: false },

  { group: 'Body, getting hit' },
  { key: 'size',           label: 'Body size (x; per boxer: hitbox, pushing, art)', min: 0.6, max: 1.6, step: 0.05, def: 1 },
  { key: 'weight',         label: 'Weight (x; per boxer: less knockback, wins pushing)', min: 0.5, max: 2, step: 0.05, def: 1 },
  { key: 'hitStaminaDrain', label: 'Getting hit: stamina lost per point of damage', min: 0, max: 10, step: 0.5, def: 2 },
  { key: 'countRest',      label: 'Boxing: the standing boxer rests during a count (stamina /s)', min: 0, max: 40, step: 1, def: 10 },

  { group: 'Meter, specials, showboat' },
  { key: 'meterMax',       label: 'Meter: max (points; boxers can have their own)', min: 10, max: 400, step: 5, def: 100 },
  { key: 'meterBars',      label: 'Meter: bars (boxers can have their own)', min: 1, max: 6, step: 1, def: 3 },
  { key: 'meterLight',     label: 'Meter: landing a jab',         min: 0, max: 50, step: 0.5, def: 5 },
  { key: 'meterMedium',    label: 'Meter: landing a medium',      min: 0, max: 50, step: 0.5, def: 10 },
  { key: 'meterHeavy',     label: 'Meter: landing a heavy',       min: 0, max: 50, step: 0.5, def: 15 },
  { key: 'meterParry',     label: 'Meter: a parry',               min: 0, max: 50, step: 0.5, def: 12 },
  { key: 'meterSplat',     label: 'Meter: a wall splat',          min: 0, max: 50, step: 0.5, def: 8 },
  { key: 'meterKnockdown', label: 'Meter: scoring a knockdown',   min: 0, max: 150, step: 1, def: 35 },
  { key: 'streakWindow',   label: 'Streak: next hit within (s)',  min: 0.2, max: 4, step: 0.1, def: 1.2 },
  { key: 'streakStep',     label: 'Streak: meter bonus per hit in the streak (x)', min: 0, max: 1, step: 0.05, def: 0.15 },
  { key: 'streakMax',      label: 'Streak: max meter multiplier', min: 1, max: 5, step: 0.25, def: 1.5 },
  { key: 'meterDrainDelay', label: 'Meter: starts draining after (s) without landing anything', min: 0, max: 20, step: 0.5, def: 4 },
  { key: 'meterDrain',     label: 'Meter: drain (/s, never below the last full bar)', min: 0, max: 30, step: 0.5, def: 3 },
  { key: 'showboatRate',   label: 'Showboat: meter per second',   min: 0, max: 60, step: 1, def: 12 },
  { key: 'showboatCap',    label: 'Showboat: max meter from it per round', min: 0, max: 200, step: 5, def: 40 },
  { key: 'haymakerStartup', label: 'Haymaker (The Mask): basic windup (s)', min: 0.05, max: 0.5, step: 0.01, def: 0.16 },
  { key: 'haymakerFullExtra', label: 'Haymaker: full version extra windup (s)', min: 0, max: 1, step: 0.01, def: 0.3 },
  { key: 'finisherHp',     label: 'Haymaker full: finishes at this share of health or less', min: 0, max: 1, step: 0.05, def: 0.4 },
  { key: 'bullrushTime',   label: 'Bull rush (Bruno): duration (s)', min: 0.1, max: 1.5, step: 0.05, def: 0.55 },
  { key: 'bullrushSpeed',  label: 'Bull rush: speed (x walk)',     min: 0.5, max: 4, step: 0.05, def: 1.8 },
  { key: 'bullrushCancel', label: 'Bull rush: can punch out after (s)', min: 0, max: 1, step: 0.01, def: 0.12 },

  { group: 'Slip (Circle / B, V, J)' },
  { key: 'slipCost',       label: 'Slip: stamina',                         min: 0, max: 40, step: 1, def: 8 },
  { key: 'slipStartup',    label: 'Slip: before it dodges (s)',            min: 0, max: 0.2, step: 0.01, def: 0.04 },
  { key: 'slipInvuln',     label: 'Slip: dodging window (s)',              min: 0.02, max: 0.6, step: 0.01, def: 0.2 },
  { key: 'slipRecovery',   label: 'Slip: recovery if nothing came (s)',    min: 0, max: 0.6, step: 0.01, def: 0.2 },
  { key: 'slipCounterWindow', label: 'Slip: after a successful slip, next punch is a counter hit within (s)', min: 0, max: 1.5, step: 0.05, def: 0.4 },
  { key: 'meterSlip',      label: 'Meter: a successful slip',              min: 0, max: 50, step: 0.5, def: 10 },

  { group: 'Clinch (Triangle / Y, R, L)' },
  { key: 'clinchCost',     label: 'Clinch: stamina',                       min: 0, max: 60, step: 1, def: 10 },
  { key: 'clinchStartup',  label: 'Clinch: reach-out time (s)',            min: 0.05, max: 0.6, step: 0.01, def: 0.22 },
  { key: 'clinchReach',    label: 'Clinch: reach beyond touching (px)',    min: 0, max: 100, step: 1, def: 34 },
  { key: 'clinchTime',     label: 'Clinch: held for (s), then the ref breaks it', min: 0.3, max: 3, step: 0.05, def: 1.2 },
  { key: 'clinchWhiff',    label: 'Clinch: recovery when it misses (s)',   min: 0, max: 1, step: 0.01, def: 0.4 },
  { key: 'clinchRegain',   label: 'Clinch: stamina the clincher gets back (/s)', min: 0, max: 100, step: 1, def: 30 },
  { key: 'clinchDrain',    label: 'Clinch: stamina the held boxer loses (/s)',   min: 0, max: 100, step: 1, def: 15 },
  { key: 'clinchBreakSpeed', label: 'Clinch: ref pushes them apart (px/s)', min: 0, max: 2000, step: 25, def: 700 },
  { key: 'clinchBreakRecovery', label: 'Clinch: both recover after the break (s)', min: 0, max: 0.6, step: 0.01, def: 0.2 },
  { key: 'clinchWarnAt',   label: 'Clinch: ref warns at this many in a round (then -1 point each)', min: 1, max: 10, step: 1, def: 3 },

  { group: 'All attacks' },
  { key: 'attackBuffer',       label: 'Input buffer: attack press remembered (s) (0 = off)', min: 0, max: 0.3, step: 0.01, def: 0.1 },
  { key: 'stepBuffer',         label: 'Input buffer: step press remembered (s) (0 = off)',   min: 0, max: 0.3, step: 0.01, def: 0.1 },
  { key: 'hitRecoveryMult',    label: 'Recovery when you land the hit (x)',   min: 0,   max: 1,   step: 0.05, def: 0.5 },
  { key: 'counterBonus',       label: 'Counter-hit bonus damage',             min: 0,   max: 3,   step: 1,    def: 1 },
  { key: 'armor',              label: 'Armor on heavy windup (a light can\'t interrupt it)',          type: 'bool',                   def: true },
  { key: 'armorDamage',        label: 'Damage taken through armor',           min: 0,   max: 2,   step: 1,    def: 1 },
  { key: 'armorBounce',        label: 'Attacker bounce off armor (px/s)',    min: 0,   max: 800, step: 25,   def: 0 },
  { key: 'lungeMomentum',      label: 'Momentum lunge: reach change = your speed toward (+) / away from (−) your aim × this (s)', min: 0, max: 0.6, step: 0.02, def: 0.2 },
  { key: 'lungeMomentumMax',   label: 'Momentum lunge: max extra reach (px)',  min: 0,   max: 300, step: 5,    def: 80 },
  { key: 'lungeMomentumPenaltyMax', label: 'Momentum lunge: max reach LOST moving away from aim (px)', min: 0, max: 200, step: 5, def: 40 },
  { key: 'lungeCarry',         label: 'Momentum: slide after a whiffed lunge (x speed)', min: 0, max: 0.8, step: 0.01, def: 0.16 },
  { key: 'whiffOverextend',    label: 'TEST Overextend: a missed punch stumbles you forward and leaves you open', type: 'bool', def: false },
  { key: 'overCounter',        label: 'Overextend: hitting a stumbling boxer is a counter hit (PUNISH)', type: 'bool', def: true },
  { key: 'overLightDist',      label: 'Overextend: light stumble (px)',       min: 0, max: 120, step: 1, def: 12 },
  { key: 'overMediumDist',     label: 'Overextend: medium stumble (px)',      min: 0, max: 120, step: 1, def: 28 },
  { key: 'overHeavyDist',      label: 'Overextend: heavy stumble (px)',       min: 0, max: 160, step: 1, def: 50 },
  { key: 'overLightRecovery',  label: 'Overextend: light extra recovery (s)', min: 0, max: 0.5, step: 0.01, def: 0.03 },
  { key: 'overMediumRecovery', label: 'Overextend: medium extra recovery (s)', min: 0, max: 0.5, step: 0.01, def: 0.08 },
  { key: 'overHeavyRecovery',  label: 'Overextend: heavy extra recovery (s)', min: 0, max: 0.6, step: 0.01, def: 0.15 },
  { key: 'overStumbleTime',    label: 'Overextend: stumble lasts (s)',        min: 0.03, max: 0.4, step: 0.01, def: 0.14 },

  { group: 'Block / parry (L1 · E)' },
  { key: 'blockMoveMult',     label: 'Move speed while blocking (x)',        min: 0,   max: 1,   step: 0.05, def: 0.4 },
  { key: 'blockTurn',         label: 'Turning while blocking (rad/s)',       min: 0.5, max: 30,  step: 0.5,  def: 6 },
  { key: 'blockAngle',        label: 'Guard covers ± this many degrees',     min: 20,  max: 180, step: 5,    def: 70 },
  { key: 'blockDrain',        label: 'Stamina drain while holding block (/s)', min: 0, max: 40,  step: 1,    def: 4 },
  { key: 'blockCostLight',    label: 'Stamina lost blocking a light',       min: 0,   max: 60,  step: 1,    def: 8 },
  { key: 'blockCostMedium',   label: 'Stamina lost blocking a medium',      min: 0,   max: 60,  step: 1,    def: 14 },
  { key: 'blockAdvLight',     label: 'Blocker acts first after a blocked light by (s)',  min: -0.3, max: 0.5, step: 0.01, def: 0.03 },
  { key: 'blockAdvMedium',    label: 'Blocker acts first after a blocked medium by (s)', min: -0.3, max: 0.5, step: 0.01, def: 0.12 },
  { key: 'blockPush',         label: 'Pushback on block (px/s)',             min: 0,   max: 1500, step: 25,  def: 350 },
  { key: 'heavyBreaksGuard',  label: 'Heavy breaks guard',                   type: 'bool', def: true },
  { key: 'guardBreakDamage',  label: 'Guard break damage',                   min: 0,   max: 4,   step: 1,    def: 1 },
  { key: 'guardBreakKnock',   label: 'Guard break knockback (px/s)',         min: 0,   max: 2000, step: 25,  def: 700 },
  { key: 'guardBreakAdv',     label: 'Guard break: attacker acts first by (s)', min: 0, max: 1,  step: 0.01, def: 0.25 },
  { key: 'parryWindow',       label: 'Parry window after pressing block (s), tap or hold', min: 0, max: 0.4, step: 0.01, def: 0.12 },
  { key: 'parryCooldown',     label: 'Anti-mash: pressing again within this gives no parry (s)', min: 0, max: 1.5, step: 0.05, def: 0.4 },
  { key: 'parryStun',         label: 'Parried attacker is stunned for (s)',  min: 0,   max: 1.5, step: 0.05, def: 0.5 },

  { group: 'Step (X · Shift) and plant (O · F)' },
  { key: 'stepDist',       label: 'Step distance (px)',                   min: 20,  max: 250, step: 5,    def: 70 },
  { key: 'stepDur',        label: 'Step duration (s)',                    min: 0.04, max: 0.4, step: 0.01, def: 0.12 },
  { key: 'stepRecovery',   label: 'Step recovery (s)',           min: 0,   max: 0.6, step: 0.01, def: 0.15 },
  { key: 'stepCost',       label: 'Step cost',                            min: 0,   max: 60,  step: 1,    def: 18 },
  { key: 'stepCancel',     label: 'TEST Step-cancel: punch straight out of a step (skips its recovery)', type: 'bool', def: false },
  { key: 'stepCancelAt',   label: 'Step-cancel: punches allowed from this far into the step (share, 1 = at its end)', min: 0.3, max: 1, step: 0.05, def: 0.7 },
  { key: 'fwdStepMult',    label: 'Forward step distance (x, stepping toward opponent)', min: 1, max: 1.6, step: 0.05, def: 1.1 },
  { key: 'backStepMult',   label: 'Backstep distance (x, stepping away from opponent)', min: 0.3, max: 1, step: 0.05, def: 0.8 },
  { key: 'stepSpeedCap',   label: 'Momentum: steps can push you up to (x walk speed)', min: 1, max: 5, step: 0.1, def: 2.2 },
  { key: 'stepCarry',      label: 'Momentum: speed kept after a step (x)', min: 0,  max: 1,   step: 0.05, def: 0.4 },
  { key: 'feintCostBase',    label: 'Feint cost, base',                min: 0,  max: 60,  step: 1,    def: 6 },
  { key: 'feintCostFrac',    label: 'Feint cost, + share of cancelled attack cost', min: 0, max: 1, step: 0.05, def: 0.4 },
  { key: 'feintRecovery',    label: 'Feint (same button) recovery (s)', min: 0, max: 0.5, step: 0.01, def: 0.15 },
  { key: 'feintMoveMult',    label: 'Feint recovery move speed',       min: 0, max: 1,   step: 0.05, def: 0.6 },
  { key: 'feintGrace',       label: 'Feint ignores a re-press in the first (s)', min: 0, max: 0.2, step: 0.01, def: 0.06 },
  { key: 'plantInRecovery', label: 'Plant during recovery stops your slide (recovery still runs)', type: 'bool', def: true },
  { key: 'plantCostBase',  label: 'Plant cost, base',            min: 0,   max: 50,  step: 1,    def: 4 },
  { key: 'plantCostSpeed', label: 'Plant cost per walk-speed of motion',  min: 0,   max: 50,  step: 1,    def: 8 },
  { key: 'plantRecovery',  label: 'Plant recovery (s)',                   min: 0,   max: 0.5, step: 0.01, def: 0.12 },

  { group: 'Stamina' },
  { key: 'staminaMax',       label: 'Max stamina',                     min: 30, max: 300, step: 5,    def: 100 },
  { key: 'regenRate',        label: 'Regen per second',                min: 0,  max: 120, step: 1,    def: 28 },
  { key: 'regenDelay',       label: 'Regen delay after any action (s)', min: 0, max: 2,   step: 0.05, def: 0.6 },
  { key: 'advanceRegenMult', label: 'Regen when moving forward (x)',   min: 0,  max: 3,   step: 0.05, def: 1.4 },
  { key: 'retreatRegenMult', label: 'Regen when backing off (x)',      min: 0,  max: 2,   step: 0.05, def: 0.35 },
  { key: 'hitRefundShare',   label: 'Landing a hit refunds this share of the punch\'s stamina cost', min: 0, max: 1, step: 0.05, def: 0.5 },

  { group: 'Tag team' },
  { key: 'tagBruise',     label: 'Share of each hit that is recoverable (heals while resting)', min: 0, max: 1, step: 0.05, def: 0.5 },
  { key: 'tagHealTime',   label: 'Resting: seconds to heal 1 recoverable health', min: 0.5, max: 10, step: 0.25, def: 3 },
  { key: 'tagRestStamina', label: 'Resting: stamina regen (x normal)', min: 0, max: 5, step: 0.25, def: 2 },
  { key: 'tagZone',       label: 'Tag zone: how close to your corner (px)', min: 30, max: 250, step: 5, def: 90 },
  { key: 'tagInRecovery', label: 'Tagged-in fighter can\'t act for (s)', min: 0, max: 1, step: 0.05, def: 0.3 },
  { key: 'tagKODelay',    label: 'After a K.O., partner comes in after (s)', min: 0.3, max: 3, step: 0.1, def: 1.2 },
  { key: 'noDQ',          label: 'No DQ rules: a waiting partner\'s jab can hit the opponent in the ring', type: 'bool', def: false },
  { key: 'apronBrawl',    label: 'Apron brawl: waiting partners can jab each other', type: 'bool', def: false },
  { key: 'cheapShotDamage', label: 'Jab from outside the ring: damage', min: 0, max: 3, step: 1, def: 1 },
  { key: 'cheapShotStun', label: 'Jab from outside the ring: stagger (s)', min: 0, max: 1, step: 0.05, def: 0.35 },
  { key: 'cheapShotCooldown', label: 'Jab from outside the ring: one every (s)', min: 0.5, max: 10, step: 0.5, def: 2.5 },

  { group: 'Hits and walls' },
  { key: 'knockFriction',  label: 'Knockback friction',          min: 1,    max: 20,   step: 0.5,  def: 7 },
  { key: 'wallBounce',     label: 'Momentum: wall bounce (share of speed kept, 0 = walls just stop you)', min: 0, max: 1, step: 0.05, def: 0.6 },
  { key: 'wallSplatSpeed', label: 'Wall splat speed threshold',  min: 50,   max: 1500, step: 25,   def: 350 },
  { key: 'wallSplatStun',  label: 'Wall splat stun (s)',         min: 0,    max: 1.5,  step: 0.05, def: 0.5 },
  { key: 'wallSplatReset', label: 'Wall splat again after (s of control)', min: 0, max: 2, step: 0.05, def: 0.5 },
  { key: 'hitstop',        label: 'Hitstop (s)',                 min: 0,    max: 0.3,  step: 0.01, def: 0.08 },
  { key: 'armClash',           label: 'A fist meeting an extended arm = a clash', type: 'bool', def: true },
  { key: 'armOffset',          label: 'Arms: how far to the side each hand punches from (x body radius)', min: 0, max: 1.5, step: 0.05, def: 0.75 },
  { key: 'armRadius',          label: 'Arms: thickness for arm contact (px)', min: 0, max: 20, step: 0.5, def: 5 },
  { key: 'clashRecovery',      label: 'Recovery after a clash (s)',           min: 0,   max: 1,   step: 0.02, def: 0.3 },

];

// Movement presets (picked from the main menu). Classic = no momentum at all.
const MOVE_PRESETS = {
  balanced: { label: 'Balanced (default)',     accelTime: 0.4,  brakeTime: 0.4,  coastTime: 0.9, slideTime: 1.0,  lungeCarry: 0.16, stepSpeedCap: 2.2 },
  grounded: { label: 'Grounded (light slide)', accelTime: 0.3,  brakeTime: 0.3,  coastTime: 0.5, slideTime: 0.5, lungeCarry: 0.15, stepSpeedCap: 1.8 },
  skating:  { label: 'Skating',                accelTime: 0.55, brakeTime: 0.6,  coastTime: 1.6, slideTime: 1.4,  lungeCarry: 0.3,  stepSpeedCap: 2.6 },
  zerog:    { label: 'Zero-G (drift)',         accelTime: 0.9,  brakeTime: 1.1,  coastTime: 6,   slideTime: 6,    lungeCarry: 0.45, stepSpeedCap: 3 },
};

// "Street (fully grounded)": a Street Fighter-like feel. No momentum (instant starts and stops), punch reach
// moved from the body lunge into the arm (same total reach: you travel less per punch), and less knockback /
// pushback that stops quickly, so positions after an exchange are predictable. The other presets put these
// numbers back to their defaults.
const STREET_FEEL = {
  lightKnock: 550, mediumKnock: 700, heavyKnock: 950, knockFriction: 12, blockPush: 250, lungeCarry: 0, wallSplatSpeed: 250,
};
const schemaDef = k => (CONFIG_SCHEMA.find(s => s.key === k) || {}).def;

// Punch layouts (main menu → Punches): each punch's lunge (travel) and fist reach (tip), for the normal feel and
// for Street (where reach comes from the arm, not the lunge). Total reach = travel + tip.
//   jab:      the jab is longest (150), medium 106, heavy 60: the original boxing layout.
//   overhand: tight ranges, fastest = shortest: jab 140, medium 155 (cross / hook), heavy 160 (an overhand
//             right with a committed lunge, its windup armored against jabs: "ignore the jab and explode in").
const REACH_LAYOUTS = {
  jab: {
    normal: { lightTravel: 80, lightTip: 70, mediumTravel: 60, mediumTip: 46, heavyTravel: 30, heavyTip: 30 },
    street: { lightTravel: 40, lightTip: 110, mediumTravel: 25, mediumTip: 81, heavyTravel: 15, heavyTip: 45 },
  },
  overhand: {
    normal: { lightTravel: 70, lightTip: 70, mediumTravel: 70, mediumTip: 85, heavyTravel: 110, heavyTip: 50 },
    street: { lightTravel: 35, lightTip: 105, mediumTravel: 30, mediumTip: 125, heavyTravel: 45, heavyTip: 115 },
  },
};
function reachTable() { return REACH_LAYOUTS[CONFIG.punchLayout] || REACH_LAYOUTS.jab; }
function applyReach() { Object.assign(CONFIG, reachTable()[CONFIG.streetFeel ? 'street' : 'normal']); }
function currentLayout() {
  const t = reachTable()[CONFIG.streetFeel ? 'street' : 'normal'];
  return Object.keys(t).every(k => CONFIG[k] === t[k]) ? (REACH_LAYOUTS[CONFIG.punchLayout] ? CONFIG.punchLayout : 'jab') : 'custom';
}

function applyMovePreset(name) {
  for (const k in STREET_FEEL) CONFIG[k] = schemaDef(k);   // every preset starts from the normal feel
  CONFIG.streetFeel = name === 'street';
  applyReach();
  if (name === 'classic') { CONFIG.momentum = false; return; }
  if (name === 'street') { CONFIG.momentum = false; Object.assign(CONFIG, STREET_FEEL); return; }
  const p = MOVE_PRESETS[name];
  if (!p) return;
  CONFIG.momentum = true;
  for (const k in p) if (k !== 'label') CONFIG[k] = p[k];
}

// Which preset the current settings match ('custom' if tweaked in Tuning). (Punch reach is the layout's job.)
function currentMovePreset() {
  const feelIs = vals => Object.keys(STREET_FEEL).every(k => Math.abs(CONFIG[k] - vals(k)) < 1e-6);
  if (CONFIG.streetFeel && !CONFIG.momentum && feelIs(k => STREET_FEEL[k])) return 'street';
  if (!feelIs(schemaDef)) return 'custom';
  if (!CONFIG.momentum) return 'classic';
  for (const name in MOVE_PRESETS) {
    const p = MOVE_PRESETS[name];
    if (Object.keys(p).every(k => k === 'label' || Math.abs(CONFIG[k] - p[k]) < 1e-6)) return name;
  }
  return 'custom';
}

// Max health.
function maxHp(cfg = CONFIG) { return cfg.hpFixed; }

// The three fixed attacks, read from CONFIG. Triangle: light beats medium (faster),
// heavy beats light (armored windup), medium beats heavy (faster + breaks armor).
const ATTACK_KINDS = ['light', 'medium', 'heavy'];
const ATTACK_BEATS = { light: 'medium', medium: 'heavy', heavy: 'light' };
function fixedAttack(kind, cfg = CONFIG) {
  const c = k => cfg[kind + k];
  return {
    kind,
    travel: c('Travel'), tip: c('Tip'), startup: c('Startup'), recovery: c('Recovery'),
    damage: c('Damage'), cost: c('Cost'), knock: c('Knock'), speed: c('Speed'), adv: c('Adv'), whiffExtra: c('WhiffExtra'),
    turn: kind === 'light' ? cfg.turnRateIdle : c('Turn'),
    width: kind === 'light' ? 0 : c('Width'),
    tier: kind === 'light' ? 0 : kind === 'medium' ? 0.5 : 1,   // used for effects scaling
  };
}

const CONFIG = {};
const CONFIG_STORAGE_KEY = 'lunge-config-v12';   // bumped so older saved values don't override new defaults

function resetConfig() {
  for (const s of CONFIG_SCHEMA) if (s.key) CONFIG[s.key] = s.def;
}

function saveConfig() {
  try { localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(CONFIG)); } catch (e) { /* storage unavailable */ }
}

function applyConfigObject(obj) {
  for (const k in obj) if (k in CONFIG && typeof obj[k] === typeof CONFIG[k]) CONFIG[k] = obj[k];
}

function loadConfig() {
  resetConfig();
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const obj = JSON.parse(raw);
      // v18: the v17 long-arm jab (travel 60 / tip 136) was reverted. Move saved v17 defaults to the new ones.
      if (obj.lightTravel === 60 && obj.lightTip === 136) { obj.lightTravel = 140; obj.lightTip = 56; }
      // v19: buffer defaults went 0.15 / 0.2 -> 0.1 / 0.1. Move saved old defaults to the new ones.
      if (obj.attackBuffer === 0.15) obj.attackBuffer = 0.1;
      if (obj.stepBuffer === 0.2) obj.stepBuffer = 0.1;
      // v26: the old 'Square' is now 'Rectangle', and the new square Ring is the default arena.
      if (!(obj.cfgVersion >= 26)) { if (obj.arena === 'square') obj.arena = 'ring'; obj.cfgVersion = 26; }
      // v40: knockdowns; default health 8 -> 15.
      if (!(obj.cfgVersion >= 27)) { if (obj.hpFixed === 8) obj.hpFixed = 15; obj.cfgVersion = 27; }
      // v42: less lunge, more arm: jab travel 140 -> 80 and fist 56 -> 70, medium travel 80 -> 60.
      if (!(obj.cfgVersion >= 28)) {
        if (obj.lightTravel === 140) obj.lightTravel = 80;
        if (obj.lightTip === 56) obj.lightTip = 70;
        if (obj.mediumTravel === 80) obj.mediumTravel = 60;
        obj.cfgVersion = 28;
      }
      // v43: heavy damage 3 -> 4 (power punches should decide fights; health is 15 now).
      if (!(obj.cfgVersion >= 29)) { if (obj.heavyDamage === 3) obj.heavyDamage = 4; obj.cfgVersion = 29; }
      // v47: meter curve: more from punches, less from knockdowns, less from streaks.
      if (!(obj.cfgVersion >= 30)) {
        const moved = { meterLight: [4, 5], meterMedium: [8, 10], meterHeavy: [12, 15], meterKnockdown: [50, 35], streakStep: [0.25, 0.15], streakMax: [2, 1.5] };
        for (const k in moved) if (obj[k] === moved[k][0]) obj[k] = moved[k][1];
        obj.cfgVersion = 30;
      }
      // v50: the Street preset now tracks itself with a flag (its reach moved into the punch layouts).
      if (!(obj.cfgVersion >= 31)) { if (obj.lightTravel === 40 && obj.lightTip === 110) obj.streetFeel = true; obj.cfgVersion = 31; }
      applyConfigObject(obj);
    }
  } catch (e) { /* storage unavailable or corrupt */ }
}

resetConfig();
