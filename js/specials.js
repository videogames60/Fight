// specials.js: signature specials (Square / C / K) and traits, per boxer.
//
// Every boxer can have: a TRAIT (a passive rule, characters.js `trait:`), and a SPECIAL (characters.js
// `special:`), paid for with METER. Meter is points (default max 100) split into bars (default 3); a boxer can
// have their own max / bar count (`meter: { max, bars }`): a 150-max boxer fills each bar slower, a 4-bar boxer
// stores more. A special costs whole bars.
//
// Specials fire on press. A two-level special also has a FULL version: keep holding Square through the basic
// windup and, if you can afford the extra bars, it keeps charging into the full version (glowing, committed).
// Release before then and the basic goes off on time.
//
// Meter is earned by landing punches (more for medium / heavy), parries, wall splats, knockdowns (big), hit
// STREAKS (hits close together multiply the gain), and SHOWBOATING (d-pad / T / O: stand still and play to
// the crowd; capped per round, and you take counter-hit damage if you're punched mid-taunt). It drains slowly
// when you're passive, but never below your last full bar. It carries over between rounds.

const TRAITS = {
  ironChin: { name: 'Iron chin', text: 'Knockdowns don\'t lower his max health.' },
  heavyHands: { name: 'Heavy hands', text: 'His heavies hit harder (+1 damage).' },
};

const SPECIALS = {
  // The Mask. Basic: a quick heavy. Full (hold): a charged blow that finishes a hurt opponent.
  haymaker: {
    name: 'Haymaker', cost: 1, fullCost: 3,
    text: 'A heavy with a quick windup. Hold for the full version (3 bars): a slow charged blow that drops a hurt opponent (40% health or less) in one hit.',
    start(f) {
      const c = f.cfg;
      return f.startSpecialAttack('heavy', {
        startup: c.haymakerStartup,
        upgrade: { extraStartup: c.haymakerFullExtra, damage: 2, finisher: true },
      });
    },
  },
  // Bruno. Walks forward behind his guard, shrugging off jabs (armor), and can punch out of it.
  bullrush: {
    name: 'Bull rush', cost: 1,
    text: 'Charges forward through jabs (armored like a heavy windup), and can throw any punch out of it.',
    start(f) { f.setState('bullrush'); return true; },
  },
};

const specialOf = id => { const c = CHARACTERS[id]; return c && c.special ? SPECIALS[c.special] : null; };
const traitOf = id => { const c = CHARACTERS[id]; return c && c.trait ? TRAITS[c.trait] : null; };
const hasTrait = (f, t) => CHARACTERS[f.charId] && CHARACTERS[f.charId].trait === t;
