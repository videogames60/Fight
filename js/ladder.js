// ladder.js: the Ladder (single-player run): 8 fights against CPUs that get tougher, the last one a boss.
// Only menu-level state lives here (who's next, progress, unlocks); the fights themselves are ordinary
// matches started with setup.ladder. Progress is saved in the browser (localStorage), so a run can be
// continued later.
//
// Lose a fight: Retry (same fight), Drop a tier (back one rung, an easier CPU), or start over at fight 1.
// Beating a boxer marks them beaten (for unlocks later; everyone is unlocked for now). Winning all 8 = champion.

const LADDER_KEY = 'title-fight-ladder-v1';
const LADDER_FIGHTS = 8;
const LADDER_BOSS = 'masked';                       // final fight (if you're playing as the boss, a random boxer takes the spot)
const LADDER_LEVELS = [0.3, 0.38, 0.46, 0.54, 0.62, 0.7, 0.78, 0.95];   // CPU skill per fight

const Ladder = {
  data: { run: null, beaten: {}, champs: {} },
  //   run: { char, dev, fight (0-based), opponents: [{ id, level }], losses, last: null | 'win' | 'loss' | 'champion' }

  load() {
    try { const raw = localStorage.getItem(LADDER_KEY); if (raw) Object.assign(this.data, JSON.parse(raw)); } catch (e) {}
    const r = this.data.run;   // a run saved with boxers that no longer exist: drop it
    if (r && (!CHARACTERS[r.char] || r.opponents.some(o => !CHARACTERS[o.id]))) this.data.run = null;
    return this;
  },
  store() { try { localStorage.setItem(LADDER_KEY, JSON.stringify(this.data)); } catch (e) {} },

  get run() { return this.data.run; },

  // The 8 opponents: everyone else in a shuffled order (repeating when there are fewer than 7), boss last.
  newRun(char, dev) {
    const ids = Object.keys(CHARACTERS);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const others = ids.filter(id => id !== char);
    const boss = char !== LADDER_BOSS && CHARACTERS[LADDER_BOSS] ? LADDER_BOSS : shuffle(others.slice())[0];
    const pool = others.filter(id => id !== boss);
    const order = [];
    while (order.length < LADDER_FIGHTS - 1) {
      const pass = shuffle((pool.length ? pool : others).slice());
      if (order.length && pass.length > 1 && pass[0] === order[order.length - 1]) pass.push(pass.shift());   // no back-to-back repeats
      order.push(...pass);
    }
    order.length = LADDER_FIGHTS - 1;
    order.push(boss);
    this.data.run = { char, dev, fight: 0, losses: 0, last: null, opponents: order.map((id, i) => ({ id, level: LADDER_LEVELS[i] })) };
    this.store();
  },

  opponent() { const r = this.run; return r && r.opponents[Math.min(r.fight, LADDER_FIGHTS - 1)]; },
  isBoss(i = this.run && this.run.fight) { return i === LADDER_FIGHTS - 1; },

  // Match setup for the current fight. The CPU fights in its character's style.
  setup() {
    const r = this.run, o = this.opponent();
    return { chars: [r.char, o.id], levels: [0.6, o.level], aiChars: [r.char, o.id],
             mode: 'boxing', ladder: { fight: r.fight + 1, total: LADDER_FIGHTS, boss: this.isBoss() } };   // the Ladder is always boxing rules
  },

  // Record a finished fight (won = the player won).
  result(won) {
    const r = this.run; if (!r) return;
    if (won) {
      this.data.beaten[this.opponent().id] = true;
      if (this.isBoss()) { r.last = 'champion'; this.data.champs[r.char] = (this.data.champs[r.char] || 0) + 1; }
      else { r.fight++; r.last = 'win'; }
    } else { r.losses++; r.last = 'loss'; }
    this.store();
  },
  retry() { if (this.run) { this.run.last = null; this.store(); } },
  dropTier() { const r = this.run; if (r) { r.fight = Math.max(0, r.fight - 1); r.last = null; this.store(); } },
  restart() { const r = this.run; if (r) { r.fight = 0; r.last = null; this.store(); } },
  abandon() { this.data.run = null; this.store(); },
};
