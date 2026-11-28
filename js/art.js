// art.js: character art (PNG images) for the menus, VS screen, HUD face and stats screen.
//
// Drop files into  art/<folder>/  next to index.html. <folder> is the character's id
// (standard, outboxer, pressure, counter, dancer), or whatever their `art:` says in characters.js,
// so a boxer can borrow another's art until they get their own (e.g. art: 'standard').
//
//   hero.png                 character select: big in the player's panel           waist-up, transparent
//   vs1.png vs2.png vs3.png  VS screen before a fight: shown in turn, 1 s each      transparent
//   face_start.png  face_flinch.png  face_hurt.png  face_ko.png  face_win.png      HUD face, head + shoulders
//   win.png  lose.png        end-of-match stats screen (winner / loser side)        transparent
//   bg.jpg (or bg.png)       their background (select, VS)                          16:9
//   top.png                  in the ring, seen from above, FACING UP (gloves are drawn by code)   transparent, square
//
// Everything is optional: whatever is missing falls back (hero -> vs1 -> drawn portrait, a face ->
// face_start -> hero, win/lose -> hero, ...). Characters face right in the art; Player 2 is mirrored.
// (Missing files show "file not found" in the browser console; that's harmless.)

const ART_FILES = ['top.png', 'hero.png', 'vs1.png', 'vs2.png', 'vs3.png', 'face_start.png', 'face_flinch.png', 'face_hurt.png',
  'face_ko.png', 'face_win.png', 'win.png', 'lose.png', 'bg.jpg', 'bg.png'];

const Art = {
  imgs: {},      // 'folder/file' -> loaded Image
  onLoaded: null, // called (once things settle) when new images have loaded
  started: false,

  folder(charId) { const c = CHARACTERS[charId]; return (c && c.art) || charId; },

  // Start loading every character's files (once). Images appear as they finish loading.
  load() {
    if (this.started || typeof Image === 'undefined') return;
    this.started = true;
    const folders = new Set(Object.keys(CHARACTERS).map(id => this.folder(id)));
    for (const f of folders) for (const file of ART_FILES) {
      const img = new Image();
      img.onload = () => {
        this.imgs[f + '/' + file] = img;
        clearTimeout(this._t); this._t = setTimeout(() => this.onLoaded && this.onLoaded(), 60);   // let the menus refresh
      };
      img.src = `art/${f}/${file}`;
    }
  },

  // A boxer with no art of their own borrows from the first folder that has some (duplicates until
  // everyone has art). An explicit `art:` in characters.js always wins.
  has(folder) { return ART_FILES.some(f => this.imgs[folder + '/' + f]); },
  source(charId) {
    const c = CHARACTERS[charId], f = this.folder(charId);
    if ((c && c.art) || this.has(f)) return f;
    return Object.keys(CHARACTERS).map(id => this.folder(id)).find(x => this.has(x)) || f;
  },
  // A file from the boxer's own folder only (no borrowing): the select grid uses it to tell boxers apart.
  own(charId, file) {
    const c = CHARACTERS[charId], f = this.folder(charId);
    return (c && c.art) || this.has(f) ? this.imgs[f + '/' + file] || null : null;
  },
  raw(charId, file) { return this.imgs[this.source(charId) + '/' + file] || null; },

  // The best available image for a slot, following the fallbacks.
  get(charId, slot) {
    const r = f => this.raw(charId, f);
    switch (slot) {
      case 'hero': return r('hero.png') || r('vs1.png') || r('win.png');
      case 'win': return r('win.png') || r('hero.png') || r('vs1.png');
      case 'lose': return r('lose.png') || r('face_hurt.png') || r('hero.png');
      case 'bg': return r('bg.jpg') || r('bg.png');
      default:
        if (slot.startsWith('face_')) return r(slot + '.png') || r('face_start.png') || r('hero.png');
        return r(slot);
    }
  },

  // The top-down sprite: never borrowed (everyone else keeps their drawn look), unless `art:` says so.
  top(charId) { return this.imgs[this.folder(charId) + '/top.png'] || null; },

  // VS screen frames (1-3), cycling; falls back to the hero pose.
  vsFrames(charId) {
    const v = ['vs1.png', 'vs2.png', 'vs3.png'].map(f => this.raw(charId, f)).filter(Boolean);
    if (v.length) return v;
    const h = this.get(charId, 'hero');
    return h ? [h] : [];
  },

  // Draw an image fitted into a box (keeps its shape). anchor: 'bottom' sits it on the box's bottom edge,
  // 'center' centers it. mirror flips it (Player 2 faces left). cover: fill the box, cropping (backgrounds).
  draw(ctx, img, x, y, w, h, { mirror = false, anchor = 'bottom', cover = false, alpha = 1 } = {}) {
    if (!img) return;
    const s = cover ? Math.max(w / img.width, h / img.height) : Math.min(w / img.width, h / img.height);
    const dw = img.width * s, dh = img.height * s;
    const dx = x + (w - dw) / 2, dy = anchor === 'bottom' && !cover ? y + h - dh : y + (h - dh) / 2;
    ctx.save();
    ctx.globalAlpha *= alpha;
    if (mirror) { ctx.translate(dx + dw / 2, 0); ctx.scale(-1, 1); ctx.translate(-(dx + dw / 2), 0); }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  },
};
