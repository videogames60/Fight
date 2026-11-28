# Character art

One folder per boxer, named by their id: `standard` (Mack), `outboxer` (Eli), `pressure` (Bruno),
`counter` (Ray), `dancer` (Jojo), `masked` (The Mask), `snap` (Snap). Drop PNGs in with these names. Everything is optional:

| File | Where it shows | Notes |
|---|---|---|
| `hero.png` | Character select: big in the player's panel | **waist-up**, transparent |
| `vs1.png` `vs2.png` `vs3.png` | VS screen before a fight: shown in turn, 1 s each (3 images = ~3.3 s) | transparent; 1 is fine |
| `face_start.png` | HUD face, normal; also the boxer's tile on the select grid | head + shoulders, transparent or not, square |
| `face_flinch.png` | HUD face, just got hit | keep the head in the same spot in every face |
| `face_hurt.png` | HUD face, 40% health or less | |
| `face_ko.png` | HUD face, knocked out / lost | |
| `face_win.png` | HUD face, won the round / match | |
| `win.png` / `lose.png` | Stats screen at match end | transparent |
| `bg.jpg` or `bg.png` | Their background (select, VS) | 16:9, e.g. 1920x1080 |
| `top.png` | In the ring, seen from directly above | **facing up** (top of image = front), square, transparent, no arms/gloves needed (code draws them) |

- Draw everyone **facing right** (except `top.png`, which faces up); Player 2 is mirrored automatically.
- `top.png` is never borrowed: boxers without one keep their drawn look in the ring.
- Any size works (things are scaled to fit). Rough guide: poses 1024x1536, faces 512x512.
- Missing files fall back: a face falls back to `face_start`, then `hero`; `hero` to `vs1`; no art at all = the drawn boxer.
- A boxer with no folder borrows art from the first boxer who has some. To pick who they borrow from,
  add `art: 'standard'` (a folder name) to them in `js/characters.js`.
- Just reload the page after adding files.
- Current art: `masked/` (The Mask) and `snap/` (Snap). Everyone else borrows The Mask's for now.
- Size guide used so far: faces 512x512, poses trimmed to 1100 px tall (VS poses share one canvas so they line up), hero (select) fits 1100 px.
