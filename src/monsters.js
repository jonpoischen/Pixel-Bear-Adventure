/* Sprites for worlds 5-7: desert, castle and space creatures, the traps that
 * keep time, three bosses and what they throw. Same rules as creatures.js. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { Grid, grid, sheet, hash } = PBA;
  Object.assign(PBA.PAL, {
    4: '#ffe49a', 5: '#e0954a', 6: '#9c5430', // sand
    8: '#b5b1cd', 9: '#625e7e', // moon rock
    N: '#7dff9a', L: '#1c7a4a', // plasma
    V: '#371f5c', // deep purple
    K: '#2f6fd0', T: '#1d3f86', // lapis
  });
  const pad = (w, h, rows, ox = 0, oy = 0) => new Grid(w, h).put(rows, ox, oy);
  function ball(g, cx, cy, rx, ry, [L, M, D], tilt = 0.5) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy >= 1) continue;
      const v = dy + dx * tilt + (((x + y) & 1) ? 0.05 : 0);
      g.set(x, y, v < -0.45 ? L : v < 0.42 ? M : D);
    }
    return g;
  }
  const line = (g, x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) g.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c); return g; };
  const box = (g, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.set(x + i, y + j, c); return g; };

  /* -------------------------------- Desert -------------------------------- */
  function scorpion(step, sting) {
    const g = new Grid(26, 20), pts = sting ? [[5, 12], [3, 9], [4, 5], [8, 3], [13, 3], [17, 5]] : [[5, 12], [3, 9], [3, 5], [5, 2], [9, 1]];
    for (const [x, y] of pts) ball(g, x, y, 2.2, 2.2, ['u', 'U', 'V']);
    ball(g, 11, 14, 7, 3.6, ['u', 'U', 'V']);
    for (const x of [18, 22]) ball(g, x, x === 18 ? 13 : 12 - (step ? 1 : 0), x === 18 ? 1.6 : 3, x === 18 ? 1.6 : 2.6, ['u', 'U', 'V']);
    g.outline();
    const [tx, ty] = pts[pts.length - 1];
    g.put(['RR.', 'RRR', '.RR', '..R'], tx, ty - 1).put(['f.', 'f.'], 23, 11);
    for (const x of [7, 10, 13]) line(g, x, 17, x + (step ? 1 : -1), 19, 'f');
    return g.put(['rf'], 14, 13);
  }
  const MUMMY = [
    '...ffffff....', '..fCCCCCCf...', '.fCcCCCCcCf..', '.fccCCcccCf..', '.fCffffffff..', '.fCfYYfYYff..', '.fcffffffff..', '..fCCCcccf...',
    '.fCCcCCCfffff', '.fcCCCCcCCCCf', '.fCCCcCCCffff', '.fccCCCCcf...', '.fCCcccCCf...',
  ];
  const mummy = (step) => pad(16, 18, MUMMY, 1, 1 + (step ? 0 : 1)).put(step ? ['.fCCf.fCcf..', '.fcCf..fccf.', '.ffff..ffff.'] : ['..fCCcCCf...', '..fcCfCcf...', '..ffffffff..'], 1, 15 - (step ? 1 : 0));
  const heap = pad(16, 18, ['....fff.ff....', '..ffCCcfCCff..', '.fCcccCCccCCf.', 'fCCCfYfYfcccCf', 'fcccCCCCCCcCCf', '.ffffffffffff.'], 1, 12);
  const VULTURE = [[
    '...ff..........ff...', '..fDDff......ffDf...', '.fDDkDDff..ffDDDf...', '.fkDDkDDDffDDDkf....', '..fkkDDDDDDDDkf.....', '...ffDDDDDDDkffff...', '.fffkDDDDDDDfrrffff.', 'fkDDDDDDDDDffPPfPfYf', '.ffkkDDDDDkffPPPPYYf', '....fkkDDkf..ffffYf.', '.....ffffff......f..', '......fO.fO.........',
  ], [
    '....................', '....................', '....................', '....................', '............ffff....', '...fffffffffrrffff..', '.ffkDDDDDDDffPPfPfYf', 'fkDDDDDDDDDffPPPPYYf', '.fkDDkDDDDDkfffffYf.', '.fDDkfDDkDDkf....f..', '..fDf.fDDfkf........', '...f...fffO.........',
  ]];

  /* -------------------------------- Castle -------------------------------- */
  function ghost(mode, k) {
    const g = new Grid(22, 22), cx = 11;
    for (let y = 2; y < 20; y++) {
      const half = y < 10 ? 7.5 * Math.sqrt(Math.max(0, 1 - ((10 - y) / 8) ** 2)) : 7.5;
      const n = Math.round(half);
      for (let x = -n; x < n; x++) {
        if (y > 16 && ((x + 24 + k * 2) % 5) < y - 16) continue; // ragged hem
        g.set(cx + x, y, x > n * 0.45 || y > 14 ? 'w' : x < -n * 0.55 && y < 11 ? 'r' : 'W');
      }
    }
    g.outline();
    if (mode) g.put(['ff...ff', 'fRf.fRf', '.f...f.'], 8, 6).put(['.fffff.', 'frfrfrf', 'fQQQQQf', 'fQPPPQf', '.fffff.'], 8, 10).put(['.ff', 'fWf', 'ff.'], 18, 9 - k); // boo!
    else g.put(['f..f', '.ff.'], 9, 8).put(['.ff..ff.', 'fWWffWWf', 'fWWffWWf', '.ff..ff.'], 8, 8).put(['PP....PP'], 7, 12); // hides behind its hands
    return g;
  }
  /* Hunched over on bent knees, long arms hanging. Every part gets its own
   * outline, so an arm still reads as an arm in front of the ribs.
   * pose: 0 stands, 1 rattles, 2 winds up with a bone, 3 lets fly. */
  function skeleton(pose) {
    const out = new Grid(24, 28), up = pose === 2, fling = pose === 3, y = pose === 1 ? 9 : 8;
    const part = (draw) => { const g = new Grid(24, 28); draw(g); g.outline(); g.d.forEach((c, i) => { if (c !== '.') out.d[i] = c; }); };
    const limb = (g, c, ...pts) => { for (let i = 1; i < pts.length; i++) line(g, ...pts[i - 1], ...pts[i], c); };
    part((g) => limb(g, 'l', [9, y + 7], [11, y + 11], [13, y + 13])); // far arm
    part((g) => { limb(g, 'l', [6, y + 13], [3, 22], [3, 24]); g.put(['lll'], 3, 24); }); // far leg
    part((g) => { limb(g, 'r', [7, y + 12], [10, 21], [9, 24]); g.put(['rrr'], 9, 24); });
    part((g) => { limb(g, 'r', [12, y + 5], [8, y + 6], [6, y + 9], [6, y + 12]); g.put(['.rrrr', 'rffff', '.rrrr', 'rffff', '.rrr.'], 7, y + 6).put(['rrr'], 5, y + 12); }); // spine, ribs, hips
    part((g) => g.put(['..rrrrrr..', '.rrrrrrrr.', 'rrrrrrrrrr', 'lrrrffrrff', 'lrrrfRrrfR', '.lrrrrffrr', '..llrrrrrr', ...(up || fling ? ['....fffff.', '...lrrrrr.'] : ['...rfrfrfr'])], up ? 8 : 10, y - (up ? 4 : 3)));
    part((g) => { // near arm
      if (up) { limb(g, 'r', [9, y + 7], [5, y + 4], [5, y]); g.put(['r.....r', 'rrrrrrr', 'r.....r'], 2, y - 3); }
      else if (fling) { limb(g, 'r', [9, y + 7], [14, y + 10], [21, y + 9]); g.put(['.r', 'r.'], 21, y + 9); }
      else { limb(g, 'r', [9, y + 7], [13, y + 10], [16, y + 13]); g.put(['r'], 17, y + 13); }
    });
    return out;
  }
  function spider(k) {
    const g = new Grid(26, 18);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 6 + i * 2.4, out = 9 + (i === 1 || i === 2 ? 2 : 0); line(g, 13 + s * 4, y, 13 + s * out, y - 4 + i * 1.4 + (k ? 1 : 0), 'k'); line(g, 13 + s * out, y - 4 + i * 1.4 + (k ? 1 : 0), 13 + s * (out - 1), y + 3 + i * 0.6, 'k'); }
    ball(g, 13, 8, 6, 5.4, ['u', 'V', 'f']); ball(g, 13, 13, 4, 3.4, ['u', 'V', 'f']);
    return g.outline().put(['RfR', '.R.'], 12, 5).put(['YfY', 'fYf'], 11, 12).put(['r.r'], 12, 16);
  }

  /* --------------------------------- Space -------------------------------- */
  function alien(up) {
    const g = new Grid(20, 24), y = up ? 0 : 2;
    line(g, 7, 5 + y, 5, 1 + y, 'f'); line(g, 13, 5 + y, 15, 1 + y, 'f');
    ball(g, 10, 10 + y, 7, 6, ['N', 'g', 'L']); ball(g, 10, 17 + y, 4.4, 4, ['N', 'g', 'L']);
    g.outline().put(['PP', 'PP'], 4, y).put(['PP', 'PP'], 14, y);
    g.put(['.fff..fff.', 'frrffffrrf', 'frfff.frff', '.fff..fff.'], 6, 8 + y).put(['f...f', '.fff.'], 9, 13 + y);
    return g.put(up ? ['.ff..ff.', '.ff..ff.'] : ['fff..fff'], 6, up ? 21 : 23);
  }
  function ufo(blink, fire) {
    const g = new Grid(28, 18);
    ball(g, 14, 7, 6, 6, ['r', 'x', 'X']); ball(g, 14, 11, 12, 4, ['S', 's', '9']);
    g.outline().put(['ff.ff', 'rf.rf'], 13, 5).put(['LNNNL'], 12, 8);
    for (let i = 0; i < 5; i++) g.put(['YY'], 4 + i * 5 - (i > 2 ? 1 : 0), 11).put([(i + blink) & 1 ? 'RR' : 'YY'], 4 + i * 5 - (i > 2 ? 1 : 0), 11);
    return fire ? g.put(['fNNNNf', '.fNNf.'], 11, 14) : g.put(['.ffff.'], 11, 15);
  }

  /* --------------------------------- Traps -------------------------------- */
  function crusher(angry) {
    const g = new Grid(32, 36);
    box(g, 1, 1, 30, 28, 's');
    for (let y = 1; y < 29; y++) for (let x = 1; x < 31; x++) g.set(x, y, y < 3 || x < 3 ? 'S' : y > 26 || x > 28 ? '9' : hash(x >> 1, y >> 1) > 0.9 ? '9' : hash(x, y >> 1) < 0.05 ? 'S' : 's');
    for (const [x, y] of [[4, 4], [26, 4], [4, 24], [26, 24]]) g.put(['ff', 'fS'], x, y);
    g.put(angry ? ['ff......ff', 'ffff..ffff', 'fRRff.fRRff', 'fRYf..fRYf.', '.ff....ff..'] : ['..........', 'fffff.fffff', 'fCCCf.fCCCf', 'fCffffffCCf', '.ff.....ff.'], 11, 8);
    g.put(angry ? ['ffffffffffff', 'frfrfrfrfrff', 'fQQQQQQQQQQf', 'frfrfrfrfrff', 'ffffffffffff'] : ['ffffffffffff', 'frfrfrfrfrff', 'ffffffffffff'], 10, 17);
    for (let i = 0; i < 5; i++) g.put(['frSSsf', '.rSSs.', '.frsf.', '..rs..', '..ff..', '..ff..'].slice(0, 6), 1 + i * 6, 29);
    return g.outline();
  }
  const FANG = ['fffffffffffff', 'fSrrSSSSSSssf', '.fSrSSSSSssf.', '.fSrSSSSSssf.', '..fSrSSSssf..', '..fSrSSSssf..', '..fSrSSSssf..', '...fSrSssf...', '...fSrSssf...', '....fSrsf....', '....fSrsf....', '....fSrsf....', '.....fSf.....', '.....fSf.....', '......f......'];
  function turret(glow) {
    const g = new Grid(24, 18);
    box(g, 2, 2, 14, 15, 's'); box(g, 3, 3, 11, 3, 'S'); box(g, 13, 5, 3, 12, '9'); box(g, 16, 6, 6, 7, 's'); box(g, 16, 6, 6, 2, 'S');
    g.outline();
    return g.put(glow ? ['.ff', 'fYr', 'fYr', 'fYr', '.ff'] : ['.ff', 'fff', 'fff', 'fff', '.ff'], 20, 7).put(glow ? ['fRRf', 'fRYf', '.ff.'] : ['ffff', 'fRRf', '.ff.'], 7, 7);
  }
  function meteor(k) {
    const g = new Grid(20, 18);
    ball(g, 10, 9, 6.6, 6.2, ['A', '6', 'M']); g.outline();
    return g.put(['MM', 'MM'], 7 + k, 6).put(['MMM'], 10 - k, 11).put(['H'], 13, 5);
  }

  /* --------------------------------- Bosses ------------------------------- */
  function pharaoh(mode) {
    const g = new Grid(52, 58), cx = 26, stuck = mode === 'stuck', mad = mode === 'slam';
    for (let y = 6; y < 57; y++) { // the coffin: broad shoulders, narrow feet
      const v = (y - 6) / 51, half = Math.round(v < 0.16 ? 8 + v * 40 : v < 0.4 ? 14 + (v - 0.16) * 14 : 17.4 - (v - 0.4) * 11);
      for (let x = -half; x < half; x++) g.set(cx + x, y, x < -half + 3 ? 'H' : x > half - 4 ? 'O' : 'Y');
    }
    // Striped headcloth, face, beard, then the wrapped body with a scarab.
    for (let y = 7; y < 26; y++) for (let x = -15; x < 15; x++) { const s = Math.abs(x) > 7 || y < 11; if (s && g.get(cx + x, y) !== '.') g.set(cx + x, y, ((y + (Math.abs(x) >> 2)) >> 1) & 1 ? 'K' : 'Y'); }
    box(g, cx - 7, 11, 14, 13, '5'); box(g, cx - 7, 11, 3, 13, 'E'); box(g, cx + 4, 11, 3, 13, 'O');
    g.outline();
    g.put(['ffffffffffffffff'], cx - 8, 10).put(['.fRRf.', 'fRHHRf', '.fRRf.'], cx - 3, 4);
    if (stuck) for (const x of [cx - 6, cx + 2]) g.put(['f..f', '.ff.', '.ff.', 'f..f'], x, 14);
    else for (const x of [cx - 6, cx + 1]) g.put(mad ? ['ff..f', 'fffff', 'fRYf.', '.ff..'] : ['fffff', 'frRf.', 'frff.', '.fff.'], x, 14);
    g.put(stuck ? ['.ffff.', 'fQQQQf', '.ffff.'] : ['ffffffff', '.frfrf..', '..fff...'], cx - 3 - (stuck ? 0 : 1), 20).put(['fKKf', 'fYYf', 'fKKf', '.ff.'], cx - 2, 24);
    for (let y = 30; y < 54; y += 5) for (let x = -15; x < 15; x++) if (g.get(cx + x, y) !== '.' && g.get(cx + x, y) !== 'f') { g.set(cx + x, y, 'K'); g.set(cx + x, y + 1, 'T'); }
    g.put(['ffffffffffff', 'f5555ff5555f', 'fEE55ff55OOf', 'ffffffffffff'], cx - 6, 32); // folded arms
    g.put(['..ff..', '.fNNf.', 'fNLLNf', 'fNLLNf', '.fNNf.', '..ff..'], cx - 3, 40);
    return g;
  }
  function count(mode) {
    const g = new Grid(64, 52), cx = 32, spread = mode === 'dive' ? 27 : mode === 'cast' ? 25 : mode === 'solid' ? 16 : 20;
    for (let y = 14; y < 50; y++) { // cape, scalloped along the bottom
      const v = (y - 14) / 36, half = Math.round(7 + (spread - 7) * Math.sin(Math.min(1, v * 1.4) * 1.57));
      for (let x = -half; x < half; x++) { if (y > 43 && ((x + 60) % 8) < y - 43) continue; g.set(cx + x, y, Math.abs(x) > half - 3 ? 'V' : Math.abs(x) < half * 0.62 ? 'Q' : 'V'); }
    }
    for (let y = 18; y < 48; y++) for (let x = -7; x < 7; x++) if (!(y > 42 && ((x + 32) % 5) < y - 42)) g.set(cx + x, y, x > 3 ? 'w' : x < -4 ? 'r' : 'W');
    ball(g, cx, 13, 9.4, 9, ['r', 'W', 'w']);
    g.outline();
    g.put(['fff..........fff', 'fVVf........fVVf', 'fVVVff....ffVVVf', 'fVVVVffffffVVVVf', '.fVVVVVVVVVVVVf.', '..ffVVVVVVVVff..', '....fffVVfff....', '.......ff.......'], cx - 8, 2); // widow's peak
    g.put(['fVf', 'fVVf', 'fVVVf', 'fVVf', 'ff'], cx - 13, 14).put(['..fVf', '.fVVf', 'fVVVf', '.fVVf', '...ff'], cx + 8, 14); // collar
    if (mode === 'solid') { for (const x of [cx - 6, cx + 2]) g.put(['f..f', '.ff.', '.ff.', 'f..f'], x, 11); g.put(['.ffff.', 'fQQQQf', '.ffff.'], cx - 3, 17); } else {
      for (const x of [cx - 6, cx + 2]) g.put(['ffff', 'fRYf', '.ff.'], x, 11);
      g.put(mode === 'stalk' ? ['ffffffff', '.fr..rf.', '..f..f..'] : ['ffffffff', 'fQrQQrQf', 'fQQPPQQf', '.ffffff.'], cx - 4, 16);
    }
    return g.put(['fRf', 'RRR', 'fRf'], cx - 1, 23);
  }
  function zorb(mode) {
    const g = new Grid(72, 52), cx = 36, hurt = mode === 'smoke', y0 = hurt ? 4 : 0;
    ball(g, cx, 20 + y0, 15, 15, ['r', 'x', 'X'], 0.8);
    ball(g, cx, 34 + y0, 30, 9, ['S', 's', '9']);
    g.outline();
    // The emperor under glass.
    ball(g, cx, 19 + y0, 9, 8, ['N', 'g', 'L']);
    g.put(['ff..ff..ff', 'fYffYYffYf', 'fYYYRRYYYf', 'fOOOOOOOOf', '.ffffffff.'], cx - 5, 7 + y0);
    if (hurt) for (const x of [cx - 6, cx + 2]) g.put(['f..f', '.ff.', '.ff.', 'f..f'], x, 16 + y0);
    else g.put(mode === 'ram' || mode === 'beam' ? ['ff......ff', '.fff..fff.', '.fRf..fRf.', '..f....f..'] : ['ffff..ffff', 'fRYf..fRYf', 'fRRf..fRRf', '.ff....ff.'], cx - 5, 15 + y0);
    g.put(hurt ? ['.ffff.', 'fQQQQf', '.ffff.'] : ['ffffffff', 'frfrfrff', '.ffffff.'], cx - 4 + (hurt ? 1 : 0), 21 + y0);
    g.put(['rr', 'rr', 'r.', 'r.'], cx - 12, 14 + y0); // shine on the glass
    for (let i = -3; i <= 3; i++) g.put(['ffff', hurt ? 'fMMf' : (i & 1) === (mode === 'b' ? 1 : 0) ? 'fYHf' : 'fROf', 'ffff'], cx - 2 + i * 8, 33 + y0 + (Math.abs(i) > 2 ? -1 : 0));
    return g.put(mode === 'beam' ? ['fNNNNNNNNNNf', '.fNrrrrrrNf.', '..ffffffff..'] : ['fsssssssssf', '.f99999999f', '..ffffffff..'], cx - 6, 42 + y0);
  }

  /* ------------------------------ Projectiles ----------------------------- */
  const SHIN = ['.f.....f.', 'frfffffrf', 'frrrrrrrf', 'frfffffrf', '.f.....f.'];
  const ORB = ['..ffff..', '.fNNNNf.', 'fNrrNNLf', 'fNrrNNLf', 'fNNNNNLf', 'fNNNNLLf', '.fLLLLf.', '..ffff..'];
  const FLAME = [['....f....', '...fKf...', '..fKKf.f.', '.fKKKKfKf', 'fKKxxKKKf', 'fKxrrxKKf', 'fKxrrxKf.', '.fKxxKf..', '..ffff...'], ['...f.....', '...fKf...', '.f.fKKf..', 'fKfKKKKf.', 'fKKKxxKKf', 'fKKxrrxKf', '.fKxrrxKf', '..fKxxKf.', '...ffff..']];

  PBA.buildMonsters = function () {
    const S = {}, walk = (fps, more) => ({ anims: Object.assign({ walk: { frames: [0, 1], fps } }, more) }), hold = (...f) => ({ frames: f, fps: 6 });
    const make = (grids, opts) => sheet(grids, Object.assign({ ax: grids[0].w >> 1, ay: grids[0].h }, opts));
    S.scorpion = make([scorpion(0), scorpion(1), scorpion(0, true)], Object.assign(walk(7, { m1: hold(2), m2: { frames: [0, 1], fps: 16 } }), { ax: 13, ay: 19 }));
    S.mummy = make([mummy(0), mummy(1), heap], Object.assign(walk(5, { m3: hold(2) }), { ax: 7, ay: 17 }));
    S.vulture = make(VULTURE.map((r) => pad(20, 14, r, 0, 1)), Object.assign(walk(7, { m1: hold(1) }), { ax: 10, ay: 13 }));
    S.ghost = make([ghost(0, 0), ghost(0, 1), ghost(1, 0), ghost(1, 1)], Object.assign(walk(3, { m1: { frames: [2, 3], fps: 5 } }), { ay: 19 }));
    S.skeleton = make([0, 1, 2, 3].map(skeleton), { ax: 11, ay: 25, anims: { walk: { frames: [0, 0, 0, 1], fps: 4 }, m1: hold(2), m2: hold(3) } });
    S.spider = make([spider(0), spider(1)], Object.assign(walk(5), { ay: 17 }));
    S.alien = make([alien(false), alien(true)], { ay: 23, anims: { walk: hold(0), m1: hold(1) } });
    S.ufo = make([ufo(0), ufo(1), ufo(0, true)], Object.assign(walk(6, { m1: hold(2) }), { ay: 16 }));
    S.crusher = make([crusher(false), crusher(true)], { ay: 35, anims: { walk: hold(0), m1: hold(1), m2: hold(1), m3: hold(0) } });
    S.loose = make([grid(FANG)], { ay: 15 });
    S.turret = make([turret(false), turret(true)], { ax: 9, ay: 17, anims: { walk: hold(0), m1: hold(1) } });
    S.meteor = make([meteor(0), meteor(1)], Object.assign(walk(9), { ay: 15 }));

    const boss = (fn, modes, anims) => { const grids = modes.map(fn); return make(grids, { anims }); };
    S.pharaoh = boss(pharaoh, ['float', 'slam', 'stuck'], { intro: hold(0), float: hold(0), wind: hold(1), slam: hold(1), lift: hold(0), stuck: hold(2), hurt: hold(2) });
    S.count = boss(count, ['stalk', 'cast', 'dive', 'solid'], { intro: { frames: [0, 1], fps: 2 }, stalk: { frames: [0, 0, 1], fps: 2.4 }, fade: hold(1), appear: hold(1), dive: hold(2), solid: hold(3), hurt: hold(3) });
    S.count.ay = 50;
    S.zorb = boss(zorb, ['a', 'b', 'beam', 'ram', 'smoke'], { intro: { frames: [0, 1], fps: 4 }, hover: { frames: [0, 1], fps: 5 }, glide: { frames: [0, 1], fps: 9 }, beam: hold(2), drop: hold(3), ram: hold(3), smoke: hold(4), rise: { frames: [0, 1], fps: 8 }, hurt: hold(4) });
    S.zorb.ay = 44;

    const shot = (rows, opts, swap) => { const gs = (Array.isArray(rows[0]) ? rows : [rows]).map((r) => grid(r)); return sheet(gs, Object.assign({ ax: gs[0].w >> 1, ay: gs[0].h >> 1 }, opts), swap); };
    S.shinbone = shot(SHIN); S.bolt = shot(ORB); S.curse = shot(ORB, {}, { N: 'u', L: 'V', r: 'P' });
    S.flame = shot(FLAME);
    S.rock = make([meteor(0)], { ay: 9 }); // the falling kind Zorb calls down
    return S;
  };
})(window);
