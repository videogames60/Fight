// menu.js: the HTML overlays: main menu, device pickers, tuning sliders, pause.

const Menu = (() => {
  const $ = id => document.getElementById(id);
  let handlers = null;
  let current = 'menu';
  let settingsReturn = 'menu';

  function show(id) {
    closePicker();
    for (const o of document.querySelectorAll('.overlay')) o.classList.add('hidden');
    current = id;
    if (id) {   // fade / slide in
      const el = $(id);
      el.classList.remove('hidden', 'enter'); void el.offsetWidth; el.classList.add('enter');
    }
  }

  // ---- menu sounds and button "pop" ----
  // Every button click: a small punch thump and a quick pop animation. Fight / Training: a crowd pop.
  if (typeof document !== 'undefined') {
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('button');
      if (!b || !b.closest('.overlay')) return;
      Sound.play(b.id === 'btnPlay' || b.id === 'btnTraining' || b.id === 'btnLadFight' || b.id === 'btnLadStart' ? 'crowd_pop' : /Back|Quit/.test(b.id) ? 'ui_back' : 'ui_select');
      b.classList.remove('pressed'); void b.offsetWidth; b.classList.add('pressed');
    }, true);
    document.addEventListener('mouseover', e => {
      const b = e.target.closest && e.target.closest('button');
      if (b && b.closest('.overlay') && !b.disabled && b !== lastHover) Sound.play('ui_move');
      lastHover = b;
    });
  }
  let lastHover = null;

  // ---- device pickers ----
  function deviceOptions() {
    const opts = [['kbm', 'Keyboard + Mouse'], ['kb2', 'Keyboard: arrows (auto-aim)'], ['cpu', 'CPU']];
    for (const p of Input.getPads()) opts.push(['pad:' + p.index, `Gamepad ${p.index + 1}: ${p.id.slice(0, 34)}`]);
    return opts;
  }

  function refreshDevices() {
    const defaults = { p1dev: 'kbm', p2dev: 'cpu' };
    for (const id of ['p1dev', 'p2dev']) {
      const sel = $(id);
      const prev = sel.value || defaults[id];
      sel.innerHTML = '';
      for (const [v, label] of deviceOptions()) {
        const o = document.createElement('option');
        o.value = v; o.textContent = label;
        sel.appendChild(o);
      }
      sel.value = [...sel.options].some(o => o.value === prev) ? prev : defaults[id];
    }
  }

  // ---- tuning sliders, generated from CONFIG_SCHEMA ----
  function fmt(v, step) {
    if (typeof v === 'boolean') return v ? 'on' : 'off';
    const dec = step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
    return Number(v).toFixed(dec);
  }

  // One setting: label, slider or checkbox, value. (Volumes show as %.)
  function settingRow(s) {
    const row = document.createElement('div');
    row.className = 'setting';
    const label = document.createElement('span');
    label.textContent = s.label;
    const val = document.createElement('span');
    val.className = 'val';
    const show = v => /Volume$/.test(s.key) ? Math.round(v * 100) + '%' : fmt(v, s.step);
    val.textContent = show(CONFIG[s.key]);
    const input = document.createElement('input');
    if (s.type === 'bool') {
      input.type = 'checkbox';
      input.checked = CONFIG[s.key];
      input.addEventListener('change', () => { CONFIG[s.key] = input.checked; val.textContent = fmt(input.checked); saveConfig(); });
    } else {
      input.type = 'range';
      input.min = s.min; input.max = s.max; input.step = s.step;
      input.value = CONFIG[s.key];
      input.addEventListener('input', () => {
        CONFIG[s.key] = parseFloat(input.value);
        val.textContent = show(CONFIG[s.key]);
        saveConfig();
      });
    }
    row.append(label, input, val);
    return row;
  }

  function buildSettings() {
    const root = $('settingsList');
    root.innerHTML = '';
    let list = root, legacyBox = null;
    for (const s of CONFIG_SCHEMA) {
      if (s.type === 'hidden') continue;     // set elsewhere (e.g. arena is on the main menu)
      if (s.group) {
        if (s.legacy && !legacyBox) {
          // Settings for systems the current game doesn't use: tucked away, still tunable.
          legacyBox = document.createElement('details');
          legacyBox.className = 'legacy';
          const sum = document.createElement('summary');
          sum.textContent = 'Legacy / experimental settings (not used by the current game)';
          legacyBox.appendChild(sum);
          root.appendChild(legacyBox);
          list = legacyBox;
        }
        const h = document.createElement('h3');
        h.textContent = s.group;
        list.appendChild(h);
        continue;
      }
      list.appendChild(settingRow(s));
    }
  }

  // Settings (simple): volumes and a few options. Tuning (every number in the game) is one button further.
  const OPTION_KEYS = ['soundVolume', 'sfxVolume', 'crowdVolume', 'koReplay', 'showRanges', 'standingTest', 'standingSize'];
  function openOptions(from) {
    settingsReturn = from;
    const root = $('optionsList'); root.innerHTML = '';
    for (const k of OPTION_KEYS) { const sc = CONFIG_SCHEMA.find(x => x.key === k); if (sc) root.appendChild(settingRow(sc)); }
    show('options');
  }
  function closeOptions() { if (settingsReturn === 'pause') show('pause'); else showMenu(); }

  function openSettings(from) {
    settingsReturn = from;
    buildSettings();
    show('settings');
  }

  function closeSettings() { openOptions(settingsReturn); }   // Tuning goes back to Settings

  async function copySettings() {
    const json = JSON.stringify(CONFIG, null, 2);
    try { await navigator.clipboard.writeText(json); $('btnSettingsCopy').textContent = 'Copied!'; }
    catch (e) { window.prompt('Copy these settings:', json); }
    setTimeout(() => { $('btnSettingsCopy').textContent = 'Copy as JSON'; }, 1200);
  }

  function pasteSettings() {
    const raw = window.prompt('Paste settings JSON:');
    if (!raw) return;
    try { applyConfigObject(JSON.parse(raw)); saveConfig(); buildSettings(); }
    catch (e) { window.alert('That is not valid settings JSON.'); }
  }

  // ---- wiring ----
  function init(h) {
    handlers = h;
    $('btnPlay').addEventListener('click', clickPlay);
    $('btnExhibition').addEventListener('click', showExhibition);
    $('tagMode').addEventListener('change', () => { sel.tag = $('tagMode').checked; saveSel(); buildSide(); });
    $('noDQ').addEventListener('change', () => { CONFIG.noDQ = $('noDQ').checked; saveConfig(); });
    $('apronBrawl').addEventListener('change', () => { CONFIG.apronBrawl = $('apronBrawl').checked; saveConfig(); });
    // Training: your controls and character from the Exhibition screen (a CPU slot falls back to a pad or keyboard).
    $('btnTraining').addEventListener('click', () => {
      refreshDevices();
      let dev = $('p1dev').value;
      if (dev === 'cpu') dev = Input.getPads().length ? 'pad:' + Input.getPads()[0].index : 'kbm';
      handlers.onTraining(dev, sel.chars[0]);
    });
    $('btnExBack').addEventListener('click', showMenu);
    for (const i of [0, 1]) {
      const n = i + 1;
      $('p' + n + 'dev').addEventListener('change', () => buildSide());
      $('p' + n + 'slotMain').addEventListener('click', () => setSlot(i, false));
      $('p' + n + 'slotPartner').addEventListener('click', () => setSlot(i, true));
      $('p' + n + 'art').addEventListener('click', () => setSlot(i, false));
      $('p' + n + 'style').addEventListener('change', () => { sel.styles[i] = $('p' + n + 'style').checked; saveSel(); });
      $('p' + n + 'pdev').addEventListener('change', () => { sel.pdev[i] = $('p' + n + 'pdev').value; saveSel(); buildSide(); });
      $('p' + n + 'diff').addEventListener('input', () => { sel.levels[i] = parseFloat($('p' + n + 'diff').value); saveSel(); sideControls(i); });
    }
    $('btnLadder').addEventListener('click', showLadder);
    $('btnLadStart').addEventListener('click', () => { Ladder.newRun(ladSel, $('ladDev').value); showBoard(); });
    $('btnLadPickBack').addEventListener('click', () => { if (Ladder.run) showBoard(); else showMenu(); });
    $('ladDev').addEventListener('change', () => { if (Ladder.run) { Ladder.run.dev = $('ladDev').value; Ladder.store(); } });
    $('btnSettings').addEventListener('click', () => openOptions('menu'));
    $('btnOptionsBack').addEventListener('click', closeOptions);
    $('btnOptionsTuning').addEventListener('click', () => openSettings(settingsReturn));
    $('btnControls').addEventListener('click', () => show('controls'));
    // Replays: pick a saved replay file and hand it to main.js to play.
    $('btnReplays').addEventListener('click', () => $('replayFile').click());
    $('replayFile').addEventListener('change', e => {
      const file = e.target.files[0]; e.target.value = '';
      if (!file) return;
      file.text().then(t => {
        let data = null; try { data = JSON.parse(t); } catch (err) {}
        if (!Replay.valid(data)) { alert('That file is not a Title Fight replay.'); return; }
        handlers.onReplay(data);
      });
    });
    $('btnControlsBack').addEventListener('click', showMenu);
    $('btnSettingsBack').addEventListener('click', closeSettings);
    $('btnSettingsReset').addEventListener('click', () => { resetConfig(); saveConfig(); buildSettings(); });
    $('btnSettingsCopy').addEventListener('click', copySettings);
    $('btnSettingsPaste').addEventListener('click', pasteSettings);
    $('btnResume').addEventListener('click', () => handlers.onResume());
    $('btnPauseSettings').addEventListener('click', () => openOptions('pause'));
    $('btnRestart').addEventListener('click', () => handlers.onRestart());
    $('btnQuit').addEventListener('click', () => handlers.onQuit());
    $('arenaSel').addEventListener('change', () => { CONFIG.arena = $('arenaSel').value; saveConfig(); });
    $('modeSel').addEventListener('change', () => { CONFIG.matchMode = $('modeSel').value; saveConfig(); fillRounds(); });
    $('roundsSel').addEventListener('change', () => {
      const v = +$('roundsSel').value;
      if (CONFIG.matchMode === 'boxing') CONFIG.rounds = v; else CONFIG.roundsToWin = v;
      saveConfig();
    });
    $('moveMode').addEventListener('change', () => { applyMovePreset($('moveMode').value); saveConfig(); });
    $('punchLayout').addEventListener('change', () => { CONFIG.punchLayout = $('punchLayout').value; applyReach(); saveConfig(); });
    window.addEventListener('gamepadconnected', () => { refreshDevices(); if (current === 'exhibition') buildSide(); });
    window.addEventListener('gamepaddisconnected', refreshDevices);
  }

  // A boxer's trait and special (shown above their stat trades on the select screens).
  function tradesWithKit(id) {
    const out = [], t = traitOf(id), sp = specialOf(id);
    if (t) out.push({ kit: true, text: `Trait: ${t.name}. ${t.text}` });
    if (sp) out.push({ kit: true, text: `Special (□ / C / K, ${sp.cost} bar${sp.cost > 1 ? 's' : ''}${sp.fullCost ? `, full ${sp.fullCost}` : ''}): ${sp.name}. ${sp.text}` });
    return out.concat(describeTrades(id));
  }

  // ---- ladder ----
  let ladSel = 'standard';
  function showLadder() { Ladder.load(); if (Ladder.run) showBoard(); else showPick(); }
  function ladDevices() {
    const d = $('ladDev'), prev = d.value || (Ladder.run && Ladder.run.dev) || 'kbm';
    d.innerHTML = '';
    for (const [v, label] of deviceOptions()) if (v !== 'cpu') { const o = document.createElement('option'); o.value = v; o.textContent = label; d.appendChild(o); }
    d.value = [...d.options].some(o => o.value === prev) ? prev : 'kbm';
  }
  function showPick() {
    ladDevices();
    if (!CHARACTERS[ladSel]) ladSel = 'standard';
    const box = $('ladChars'); box.innerHTML = '';
    for (const id in CHARACTERS) {
      const b = document.createElement('button');
      b.className = 'char-btn' + (ladSel === id ? ' selected' : '');
      b.appendChild(portrait(id)); b.appendChild(nameTag(id));
      if (Ladder.data.champs[id]) { const st = document.createElement('span'); st.className = 'star'; st.textContent = '★'.repeat(Math.min(3, Ladder.data.champs[id])); st.title = 'Won the title with this boxer'; b.appendChild(st); }
      b.dataset.nav = 'lad-' + id;
      b.addEventListener('click', () => { ladSel = id; showPick(); });
      box.appendChild(b);
    }
    $('ladBlurb').textContent = CHARACTERS[ladSel].blurb;
    const list = $('ladTrades'); list.innerHTML = '';
    for (const t of tradesWithKit(ladSel)) { const li = document.createElement('li'); li.textContent = t.text; li.className = t.kit ? 'kit' : t.good === null ? 'neutral' : t.good ? 'good' : 'bad'; list.appendChild(li); }
    $('ladPick').style.display = ''; $('ladBoard').style.display = 'none';
    if (current !== 'ladder') show('ladder');
  }
  function showBoard() {
    ladDevices();
    const r = Ladder.run, o = Ladder.opponent(), me = CHARACTERS[r.char].name, them = CHARACTERS[o.id].name;
    const status = $('ladStatus');
    if (r.last === 'champion') status.innerHTML = `<span class="big">CHAMPION!</span><b>${me}</b> took the title` + (r.losses ? ` (${r.losses} loss${r.losses > 1 ? 'es' : ''} on the way).` : ' without a single loss!');
    else if (r.last === 'loss') status.innerHTML = `<span class="big loss">DEFEATED</span><b>${them}</b> beat you. Try again, drop a tier, or start over.`;
    else if (r.last === 'win') status.innerHTML = `<span class="big">YOU WIN</span>Next up: <b>${them}</b>${Ladder.isBoss() ? ', for the title.' : '.'}`;
    else status.innerHTML = `<b>${me}</b>, fight ${r.fight + 1} of ${LADDER_FIGHTS}. Next up: <b>${them}</b>${Ladder.isBoss() ? ', for the title.' : '.'}`;
    // the rungs, top (title fight) to bottom (fight 1)
    const box = $('ladRungs'); box.innerHTML = '';
    for (let i = LADDER_FIGHTS - 1; i >= 0; i--) {
      const op = r.opponents[i], done = i < r.fight || (i === r.fight && r.last === 'champion'), cur = i === r.fight && r.last !== 'champion';
      const row = document.createElement('div');
      row.className = 'rung' + (done ? ' done' : '') + (cur ? ' current' : '') + (Ladder.isBoss(i) ? ' boss' : '');
      const num = document.createElement('span'); num.className = 'num'; num.textContent = Ladder.isBoss(i) ? 'TITLE' : 'FIGHT ' + (i + 1);
      const who = document.createElement('span'); who.className = 'who';
      who.innerHTML = `<b>${CHARACTERS[op.id].name}</b><small>${CHARACTERS[op.id].style || ''} · CPU skill ${Math.round(op.level * 100)}%</small>`;
      const mark = document.createElement('span'); mark.className = 'mark'; mark.textContent = done ? '✓ WON' : cur ? (r.last === 'loss' ? 'LOST · AGAIN?' : 'NEXT') : '';
      const pc = document.createElement('canvas'); pc.width = pc.height = 72; BoxerArt.preview(pc, op.id);
      row.append(num, pc, who, mark);
      box.appendChild(row);
    }
    // buttons for where you are
    const bx = $('ladButtons'); bx.innerHTML = '';
    const btn = (id, text, fn, primary) => { const b = document.createElement('button'); b.id = id; b.textContent = text; if (primary) b.className = 'primary'; b.dataset.nav = id; b.addEventListener('click', fn); bx.appendChild(b); };
    if (r.last === 'champion') {
      btn('btnLadNew', 'New run', () => { Ladder.abandon(); showPick(); }, true);
    } else if (r.last === 'loss') {
      btn('btnLadFight', 'Retry', () => { Ladder.retry(); ladderFight(); }, true);
      if (r.fight > 0) btn('btnLadDrop', 'Drop a tier', () => { Ladder.dropTier(); showBoard(); });
      if (r.fight > 0) btn('btnLadRestart', 'Back to fight 1', () => { Ladder.restart(); showBoard(); });
    } else {
      btn('btnLadFight', Ladder.isBoss() ? 'Title fight!' : 'Fight!', ladderFight, true);
    }
    if (r.last !== 'champion') btn('btnLadAbandon', 'New run', () => { if (confirmAbandon()) { Ladder.abandon(); showPick(); } });
    btn('btnLadBack', 'Back', showMenu);
    $('ladPick').style.display = 'none'; $('ladBoard').style.display = '';
    if (current !== 'ladder') show('ladder');
    if (padEl && !document.body.contains(padEl)) setPadFocus($('btnLadFight') || $('btnLadNew'));
  }
  // (a two-step confirm on the button itself; browser confirm() dialogs freeze gamepad input)
  let abandonArmed = 0;
  function confirmAbandon() {
    const b = $('btnLadAbandon');
    if (Date.now() - abandonArmed < 3000) return true;
    abandonArmed = Date.now(); b.textContent = 'Sure? Press again'; setTimeout(() => { if (b.isConnected) b.textContent = 'New run'; }, 3000);
    return false;
  }
  function ladderFight() {
    const r = Ladder.run; r.dev = $('ladDev').value; Ladder.store();
    handlers.onPlay(r.dev, 'cpu', Ladder.setup());
  }

  // ---- exhibition: character select ----
  const SELECT_KEY = 'lunge-select-v1';
  let sel = { chars: ['standard', 'standard'], levels: [0.6, 0.6], styles: [false, false], tag: false, chars2: ['standard', 'standard'], pdev: ['same', 'same'] };
  try { const raw = localStorage.getItem(SELECT_KEY); if (raw) Object.assign(sel, JSON.parse(raw)); } catch (e) {}
  const saveSel = () => { try { localStorage.setItem(SELECT_KEY, JSON.stringify(sel)); } catch (e) {} };

  // A little top-down portrait of a character (drawn by looks.js, so it matches the game).
  function portrait(id) {
    const c = document.createElement('canvas'); c.width = c.height = 80;
    BoxerArt.preview(c, id);
    return c;
  }

  // Name on top, playstyle under it.
  function nameTag(id) {
    const d = document.createElement('span'); d.className = 'nametag';
    d.innerHTML = `<b>${CHARACTERS[id].name}</b><small>${CHARACTERS[id].style || ''}</small>`;
    return d;
  }

  // ---- the select screen: one grid of boxers on top, each player's pick big below (Smash style) ----
  // The grid picks for one slot at a time (P1, then P2; in tag team also each partner). Hovering or moving
  // the gamepad focus over a boxer previews him in that slot's panel; picking moves on to the next slot.
  // Clicking a player's panel (or its P1 / Partner tab) picks for that slot again.
  let slot = { side: 0, partner: false }, hoverId = null;
  const slotChar = () => slot.partner ? sel.chars2[slot.side] : sel.chars[slot.side];
  const slotOrder = () => sel.tag ? [[0, false], [0, true], [1, false], [1, true]] : [[0, false], [1, false]];

  // Tile art: the boxer's own face (or hero), never borrowed, so the grid tells boxers apart; else his drawn look.
  function tileArt(id) {
    const img = Art.own(id, 'face_start.png') || Art.own(id, 'hero.png');
    if (img) { const im = document.createElement('img'); im.src = img.src; im.alt = ''; im.className = 'tile-img'; return im; }
    const c = document.createElement('canvas'); c.width = c.height = 120; c.className = 'tile-img drawn';
    BoxerArt.preview(c, id); return c;
  }

  function buildGrid() {
    const g = $('csGrid'); g.innerHTML = '';
    for (const id in CHARACTERS) {
      const b = document.createElement('button');
      b.className = 'cs-tile'; b.dataset.nav = 'tile-' + id;
      b.appendChild(tileArt(id));
      const nm = document.createElement('span'); nm.className = 'tile-name'; nm.textContent = CHARACTERS[id].name; b.appendChild(nm);
      const badges = document.createElement('span'); badges.className = 'badges';
      for (const i of [0, 1]) {
        if (sel.chars[i] === id) badges.insertAdjacentHTML('beforeend', `<i class="b p${i + 1}">P${i + 1}</i>`);
        if (sel.tag && sel.chars2[i] === id) badges.insertAdjacentHTML('beforeend', `<i class="b p${i + 1} sm">P${i + 1} partner</i>`);
      }
      b.appendChild(badges);
      if (slotChar() === id) b.classList.add('cur', 'p' + (slot.side + 1));
      b.addEventListener('mouseenter', () => preview(id));
      b.addEventListener('focus', () => preview(id));
      b.addEventListener('mouseleave', () => preview(null));
      b.addEventListener('blur', () => preview(null));
      b.addEventListener('click', () => pick(id));
      g.appendChild(b);
    }
    const who = slot.partner ? `P${slot.side + 1} PARTNER` : `P${slot.side + 1}`;
    $('csPicking').textContent = '· ' + who + ' PICKING';
    $('csPicking').className = 'p' + (slot.side + 1);
  }

  function pick(id) {
    if (slot.partner) sel.chars2[slot.side] = id; else sel.chars[slot.side] = id;
    saveSel();
    const order = slotOrder(), k = order.findIndex(([s, p]) => s === slot.side && p === slot.partner);
    const [s, p] = order[(k + 1) % order.length];
    slot = { side: s, partner: p }; hoverId = null;
    buildSide();
  }
  function setSlot(side, partner) { slot = { side, partner: !!partner && sel.tag }; hoverId = null; buildSide(); }
  function preview(id) { if (hoverId === id) return; hoverId = id; panel(slot.side); }

  // A player's panel: big waist-up art over his background, name, style, trait / special / trades.
  // While the grid hovers a boxer for this slot, shows that boxer instead (a preview).
  function panel(i) {
    const n = i + 1, mine = slot.side === i, partnerView = mine && slot.partner;
    const id = (mine && hoverId) || (partnerView ? sel.chars2[i] : sel.chars[i]);
    const C = CHARACTERS[id] || CHARACTERS.standard;
    const P = $('p' + n + 'side');
    P.classList.toggle('active', mine); P.classList.toggle('previewing', !!(mine && hoverId));
    $('p' + n + 'name').textContent = C.name.toUpperCase();
    $('p' + n + 'styleName').textContent = (partnerView ? 'Partner · ' : '') + (C.style || '');
    $('p' + n + 'blurb').textContent = C.blurb || '';
    const list = $('p' + n + 'trades'); list.innerHTML = '';
    for (const t of tradesWithKit(id)) {
      const li = document.createElement('li'); li.textContent = t.text;
      li.className = t.kit ? 'kit' : t.good === null ? 'neutral' : t.good ? 'good' : 'bad'; list.appendChild(li);
    }
    // art: hero.png (borrowed until everyone has art), else the drawn boxer, big
    const hero = Art.get(id, 'hero'), bg = Art.get(id, 'bg'), im = $('p' + n + 'hero'), box = $('p' + n + 'art');
    let drawn = box.querySelector('canvas');
    if (hero) {
      if (drawn) drawn.remove();
      if (im.dataset.id !== id || im.src !== hero.src) { im.src = hero.src; im.dataset.id = id; im.classList.remove('in'); void im.offsetWidth; im.classList.add('in'); }
      im.style.display = '';
    } else {
      im.style.display = 'none'; im.dataset.id = '';
      if (!drawn) { drawn = document.createElement('canvas'); drawn.width = drawn.height = 360; box.appendChild(drawn); }
      if (drawn.dataset.id !== id) { BoxerArt.preview(drawn, id); drawn.dataset.id = id; }
    }
    P.style.backgroundImage = bg ? `linear-gradient(rgba(8,10,16,0.55), rgba(8,10,16,0.85)), url("${bg.src}")` : '';
    // slot tabs
    const main = $('p' + n + 'slotMain'), part = $('p' + n + 'slotPartner');
    main.textContent = `P${n}` + (sel.tag ? ': ' + CHARACTERS[sel.chars[i]].name : '');
    main.classList.toggle('on', mine && !slot.partner);
    part.style.display = sel.tag ? '' : 'none';
    part.classList.toggle('on', partnerView);
    $('p' + n + 'partnerName').textContent = CHARACTERS[sel.chars2[i]] ? CHARACTERS[sel.chars2[i]].name : '';
  }

  // Controls, CPU skill / style and the tag partner's controls (not rebuilt on hover).
  function sideControls(i) {
    const n = i + 1, isCpu = $('p' + n + 'dev').value === 'cpu';
    $('p' + n + 'diffRow').style.display = isCpu || (sel.tag && sel.pdev[i] === 'cpu') ? '' : 'none';   // also sets a CPU partner's skill
    $('p' + n + 'styleRow').style.display = isCpu ? '' : 'none';
    $('p' + n + 'style').checked = !!sel.styles[i];
    $('p' + n + 'partner').style.display = sel.tag ? '' : 'none';
    if (sel.tag) {
      const pd = $('p' + n + 'pdev'); pd.innerHTML = '';
      const opts = [['same', isCpu ? 'CPU (same skill)' : 'Same controller (you play both)'], ['cpu', 'CPU partner']]
        .concat(deviceOptions().filter(([v]) => v !== 'cpu').map(([v, l]) => [v, 'Another player: ' + l]));
      for (const [v, l] of opts) { const o = document.createElement('option'); o.value = v; o.textContent = l; pd.appendChild(o); }
      pd.value = opts.some(o => o[0] === sel.pdev[i]) ? sel.pdev[i] : 'same';
    }
    $('p' + n + 'diff').value = sel.levels[i];
    $('p' + n + 'diffVal').textContent = Math.round(sel.levels[i] * 100) + '%';
  }

  // Rebuild the whole select screen.
  function buildSide() {
    for (const i of [0, 1]) {
      if (!CHARACTERS[sel.chars[i]]) sel.chars[i] = 'standard';
      if (!CHARACTERS[sel.chars2[i]]) sel.chars2[i] = 'standard';
    }
    if (!sel.tag) slot.partner = false;
    $('tagMode').checked = !!sel.tag;
    $('noDQRow').style.display = sel.tag ? '' : 'none';
    $('noDQ').checked = !!CONFIG.noDQ;
    $('brawlRow').style.display = sel.tag ? '' : 'none';
    $('apronBrawl').checked = !!CONFIG.apronBrawl;
    buildGrid();
    for (const i of [0, 1]) { panel(i); sideControls(i); }
  }
  Art.onLoaded = () => { if (current === 'exhibition') buildSide(); };

  // Rounds: boxing = how many rounds (1-15); rounds mode = rounds needed to win (1-5).
  function fillRounds() {
    const boxing = CONFIG.matchMode !== 'rounds', r = $('roundsSel');
    $('roundsLbl').textContent = boxing ? 'Rounds' : 'Rounds to win';
    r.innerHTML = '';
    for (let n = 1; n <= (boxing ? 15 : 5); n++) { const o = document.createElement('option'); o.value = n; o.textContent = n; r.appendChild(o); }
    r.value = boxing ? CONFIG.rounds : CONFIG.roundsToWin;
  }

  function showExhibition() {
    refreshDevices();
    const a = $('arenaSel');
    if (!a.options.length) for (const k in ARENAS) { const o = document.createElement('option'); o.value = k; o.textContent = ARENAS[k].label; a.appendChild(o); }
    a.value = ARENAS[CONFIG.arena] ? CONFIG.arena : 'ring';
    $('modeSel').value = CONFIG.matchMode === 'rounds' ? 'rounds' : 'boxing';
    fillRounds();
    slot = { side: 0, partner: false }; hoverId = null;
    buildSide();
    show('exhibition');
  }

  // From the main menu: open character select. From character select: fight.
  function clickPlay() {
    if (current !== 'exhibition') { showExhibition(); return; }
    // CPUs use the Standard brain unless "fighting style" is ticked (personalities are mainly for the Ladder).
    const aiChars = [0, 1].map(i => sel.styles[i] ? sel.chars[i] : 'standard');
    const tag = sel.tag ? { chars2: sel.chars2.slice(), partners: sel.pdev.slice(), aiChars2: [0, 1].map(i => sel.styles[i] ? sel.chars2[i] : 'standard') } : undefined;
    handlers.onPlay($('p1dev').value, $('p2dev').value, { chars: sel.chars.slice(), levels: sel.levels.slice(), aiChars, tag });
  }
  function showMenu() {
    refreshDevices();
    $('moveMode').value = currentMovePreset();
    $('punchLayout').value = currentLayout();
    show('menu');
  }
  function showPause() { show('pause'); }
  function hideAll() { show(null); }

  // ---- gamepad navigation of the menus ----
  // D-pad / left stick moves between the controls of the open screen (nearest one in that direction),
  // A activates (button click, checkbox toggle, dropdown next option), left/right change dropdowns
  // and sliders, B goes back. The focused control gets a gold ring (.padfocus).
  function focusables() {
    if (!current) return [];
    return [...$(current).querySelectorAll('button, select, input')]
      .filter(el => !el.disabled && el.type !== 'file' && el.offsetParent !== null);
  }
  let padEl = null;
  function setPadFocus(el) {
    if (padEl) padEl.classList.remove('padfocus');
    padEl = el;
    if (el) { el.classList.add('padfocus'); el.focus({ preventScroll: false }); el.scrollIntoView({ block: 'nearest' }); }
  }
  function currentPadEl() {
    const els = focusables();
    if (padEl && els.includes(padEl)) return padEl;
    const pick = els.find(e => e.classList.contains('primary')) || els[0] || null;
    setPadFocus(pick);
    return null;   // the first press just shows where you are
  }
  function navMove(dx, dy) {
    if (picker) { if (dy) pickerMove(dy); return; }
    const cur = currentPadEl(); if (!cur) return;
    const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bestScore = Infinity;
    for (const el of focusables()) {
      if (el === cur) continue;
      const q = el.getBoundingClientRect(), vx = q.left + q.width / 2 - cx, vy = q.top + q.height / 2 - cy;
      const along = vx * dx + vy * dy, perp = Math.abs(vx * dy - vy * dx);
      if (along <= 4) continue;
      const score = along + perp * 1.2;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (best) { setPadFocus(best); Sound.play('ui_move'); }
  }
  function navAdjust(dir) {
    if (picker) return;
    const el = currentPadEl(); if (!el) return;
    if (el.tagName === 'SELECT') {
      const n = el.options.length; let k = el.selectedIndex;
      for (let tries = 0; tries < n; tries++) { k = (k + dir + n) % n; if (!el.options[k].disabled) break; }
      el.selectedIndex = k; el.dispatchEvent(new Event('change'));
    } else if (el.type === 'range') {
      const st = parseFloat(el.step) || 1;
      el.value = clamp(parseFloat(el.value) + dir * st, parseFloat(el.min), parseFloat(el.max));
      el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change'));
    } else navMove(dir, 0);
  }
  function navActivate() {
    if (picker) { pickerChoose(); return; }
    const el = currentPadEl(); if (!el) return;
    if (el.tagName === 'SELECT') { openPicker(el); return; }
    if (el.type === 'range') return;
    const key = el.dataset.nav;   // screens that rebuild their buttons: find the same one again
    el.click();
    if (key) { const again = focusables().find(e => e.dataset.nav === key); if (again) setPadFocus(again); }
  }
  function navBack() {
    if (picker) { closePicker(); Sound.play('ui_back'); return; }
    if (current !== 'menu') Sound.play('ui_back');
    if (current === 'exhibition') $('btnExBack').click();
    else if (current === 'ladder') { if ($('ladPick').style.display !== 'none' && Ladder.run) showBoard(); else showMenu(); }
    else if (current === 'settings') closeSettings();
    else if (current === 'options') closeOptions();
    else if (current === 'controls') showMenu();
    else if (current === 'pause') $('btnResume').click();
  }
  // A dropdown opened with the gamepad: browsers don't let a script open the real list, so we show our
  // own under it. Up/down moves, A picks, B cancels. (Mouse users get the normal dropdown.)
  let picker = null;
  function openPicker(sel) {
    closePicker();
    const r = sel.getBoundingClientRect(), wrap = $('wrap').getBoundingClientRect();
    const div = document.createElement('div');
    div.className = 'pad-picker';
    [...sel.options].forEach((o, k) => {
      const it = document.createElement('div');
      it.className = 'opt' + (o.disabled ? ' disabled' : '');
      it.textContent = o.textContent;
      it.addEventListener('click', () => { if (!o.disabled) { picker.idx = k; pickerChoose(); } });
      div.appendChild(it);
    });
    div.style.left = (r.left - wrap.left) + 'px';
    div.style.minWidth = r.width + 'px';
    const below = wrap.bottom - r.bottom;
    if (below > 220 || below > r.top - wrap.top) div.style.top = (r.bottom - wrap.top + 4) + 'px';
    else div.style.bottom = (wrap.bottom - r.top + 4) + 'px';
    $('wrap').appendChild(div);
    picker = { sel, div, idx: sel.selectedIndex };
    pickerShow();
    Sound.play('ui_select');
  }
  function pickerShow() {
    [...picker.div.children].forEach((c, k) => c.classList.toggle('hl', k === picker.idx));
    const c = picker.div.children[picker.idx]; if (c) c.scrollIntoView({ block: 'nearest' });
  }
  function pickerMove(d) {
    const n = picker.sel.options.length;
    let k = picker.idx;
    for (let t = 0; t < n; t++) { k = (k + d + n) % n; if (!picker.sel.options[k].disabled) break; }
    picker.idx = k; pickerShow(); Sound.play('ui_move');
  }
  function pickerChoose() {
    const { sel, idx } = picker;
    closePicker();
    if (sel.selectedIndex !== idx) { sel.selectedIndex = idx; sel.dispatchEvent(new Event('change')); }
    Sound.play('ui_select');
    setPadFocus(sel);
  }
  function closePicker() { if (picker) { picker.div.remove(); picker = null; } }

  if (typeof window !== 'undefined') window.addEventListener('mousemove', () => { if (padEl) { padEl.classList.remove('padfocus'); padEl = null; } });

  return { init, showMenu, showPause, hideAll, clickPlay, showLadder, closeSettings, closeOptions, refreshDevices, current: () => current,
           nav: { move: navMove, adjust: navAdjust, activate: navActivate, back: navBack } };
})();
