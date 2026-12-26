/* Sprites for worlds 1-4: enemies, bosses, projectiles, gadgets and plants.
 * Same outline, density and shading rules as sprites.js. The blue bird and the
 * orange trees follow the original game's footage. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { Grid, grid, sheet, hash } = PBA;
  Object.assign(PBA.PAL, {
    I: '#4c4fa8', i: '#7378d0', n: '#34356f', // bird blues
    S: '#d5deea', s: '#8a97ab', // steel, spines
    U: '#5b3f8a', u: '#8a63bd', // bat purples
    Z: '#2b3350', z: '#4a5680', // penguin navy
    g: '#8fdc5a', // frog light
    X: '#5f9fd0', x: '#a9d6ee', // ice shade, ice light
  });

  const pad = (w, h, rows, ox = 0, oy = 0) => new Grid(w, h).put(rows, ox, oy);
  const rot270 = (g) => g.rot90().rot90().rot90();
  /** Shaded, outlined ellipse: the base of every round creature. */
  function ball(g, cx, cy, rx, ry, [L, M, D], tilt = 0.5) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy >= 1) continue;
      const v = dy + dx * tilt + (((x + y) & 1) ? 0.05 : 0);
      g.set(x, y, v < -0.45 ? L : v < 0.42 ? M : D);
    }
    return g;
  }

  /* -------------------------------- Enemies ------------------------------- */
  const BIRD = [[
    '...ff.......ff....', '..fIIf.f.f.fIIf...', '..fiIIfIfIffIIIf..', '...fiIIIIIIIIIf...', '....fIIIIrrIrrff..', '....fIIIIrfIrfff..', '....fIIIIIIOOOOf..', '....fnIIiiiIOOf...', '.....fnIiiiIIf....', '......fnnIInf.....', '.......ffffff.....', '.......fO.fO......',
  ], [
    '.......f.f.f......', '......fIfIfIf.....', '.....fIIIIIIIf....', '....fIIIIrrIrrff..', 'ffffIIIIIrfIrfff..', 'fiIIIIIIIIIOOOOf..', '.fnIIIfIIiiIOOf...', '..ffff.fIiiiIf....', '.......fnnIInf....', '........fffff.....', '........fO.fO.....',
  ]];
  const CRAB_LEGS = [['...f.ffffffff.f...', '..f..f.f..f.f..f..'], ['...f.ffffffff.f...', '.f..f..f..f..f..f.']];
  const crab = (legs, up) => {
    const g = new Grid(18, 14);
    g.put(up ? [
      'fRf...fr..rf...fRf', 'fRRf..ff..ff..fRRf', '.fRf.ffffffff.fRf.', '.fRffRRRRRRRRffRf.', '..ffRPPRRRRRRQff..', '...fRRRfRRfRRRQf..', '...fRRRRffRRRQQf..', '...fQRRRRRRRQQf...', '....ffQQQQQQff....',
    ] : [
      '......fr..rf......', '......ff..ff......', '.ff..ffffffff..ff.', 'fRRffRRRRRRRRffRRf', 'fRPfRPPRRRRRRQfRRf', '.ffRRRRfRRfRRRQff.', '...fRRRRRRRRRQf...', '...fQRRffffRQQf...', '....ffQQQQQQff....',
    ], 0, 3);
    return g.put(CRAB_LEGS[legs], 0, 12);
  };
  const hedgehog = (step) => pad(18, 13, [
    '....S.S.S.S.......', '...SfSfSfSfS......', '..SfDfDfDfDfSf....', '.SfDkDkDkDkDfff...', '.fDkDkDkDkDkCCCf..', 'SfkDkDkDkDkCCfCCf.', 'fDkDkDkDkDkCCCCCff', 'SfDkDkDkDkDCCCCCCf', '.fkkkkkkkkCCCCCff.', '..ffffffffffffff..',
  ], 0, 1).put(step ? ['..fDf......fDf....'] : ['....fDf..fDf......'], 0, 11);
  /* The same fellow the wrong way up: soft belly, four feet waving. */
  const ontoBack = (step) => pad(18, 13, [
    step ? '...fDf......fDf...' : '....fDf...fDf.....', step ? '....fDf....fDf....' : '....fDf...fDf.....', '..fffffffffffffff.', '.fkCCCCCCCCCCCCCCf', 'SfDCCCCcCCCcCCCCff', 'fDkDcCCCCCCCCCCCf.', 'SfkDkccccccCCfCCf.', '.fDkDkDkDkDkCCCf..', '.SfDkDkDkDkDfff...', '..SfDfDfDfDfSf....', '...SfSfSfSfS......', '....S.S.S.S.......',
  ], 0, 1);
  const BAT = [[
    '.....ff..ff.......', '.....fUffUf.......', '....fUUUUUUf......', '....fuUUUUuf......', '....fuuUUuuf......', '....fuUUUUuf......', '....fUfUUfUf......', '....fUUUUUUf......', '.....fUffUf.......', '......f..f........',
  ], [
    'ff....f..f....ff..', 'fUf..fUffUf..fUf..', 'fUUffUUUUUUffUUf..', '.fuUUUYfUYfUUuf...', '..fuUUUUUUUUuf....', '...ffUUrUUrff.....', '.....fUUUUf.......', '......ffff........',
  ], [
    '......f..f........', '.....fUffUf.......', '...ffUUUUUUff.....', '..fUUUYfUYfUUf....', '.fuuUUUUUUUUuuf...', 'fuf.fUrUUrUf.fuf..', 'ff...fUUUUf...ff..', '......ffff........',
  ]];
  const FROG = [[
    '...ff...ff......', '..frrf.frrf.....', '..frff.frff.....', '..fggfffggff....', '.fgggggggggggf..', '.f33gggggg3fff..', 'f333333333333f..', 'fa33CCCCCC33af..', 'faa3CCCCC33aaf..', '.ffaffffffaff...',
  ], [
    '........ff..ff..', '.......frrffrrf.', '.......frffrfff.', '......fggggggff.', '....ffggggggggf.', '..ff3333gg3fff..', '.fa333333CCf....', 'fa33a33CCCf.....', 'fafff33fff......', 'ff..f3f.........', '....fff.........',
  ]];
  const MONKEY = [
    '....ffffffff....', '...fjjjjjjjjf...', '.fffjjCCjCCjfff.', 'fCjfjCCCCCCCjfCf', 'fCjfjCfCCCfCjfCf', '.fffjCCCCCCCjff.', '...fjjCffCCjf...', '....fjjjjjjf....', '...fjjoooojjf...', '..fjfjoooojfjf..', '..fjfjoooojfjf..', '...ffjjoojjff...', '....fjjffjjf....', '....fff..fff....',
  ];
  const monkey = (wind) => {
    const g = pad(18, 22, MONKEY, 0, 8);
    if (wind) g.put(['.....', '.fff.', 'fDpDf', 'fDDDf', '.fff.', '.fjf.', '.fjf.', '.fjf.', '.ffjf'], 12, 0);
    return g;
  };
  const SNOWMAN = [
    '......fff.......', '.....fZzZf......', '.....fZzZf......', '....fRRRRRf.....', '...fffffffff....', '....frrrrrf.....', '...frfrrfrrf....', '...frrrOOOOf....', '...frrrrrrWf....', '....fRRRRRf.....', '...fRrrrrRRf....', '..frrrrfrrrWf...', 'f.frrrrrrrrWf.f.', '.ffrrrrfrrrWff..', '..frrrrrrrrWf...', '..frrrrfrrWWf...', '...fWrrrWWWf....', '....fffffff.....',
  ];
  const snowman = (wind) => {
    const g = pad(18, 24, SNOWMAN, 0, 6);
    if (wind) g.put(['..fff..', '.frrrf.', '.frrWf.', '..fff..', '..f....', '.f.....'], 11, 9);
    return g;
  };
  const PENGUIN = [
    '....fffff.....', '...fZZZZZf....', '..fZZZZZZZf...', '..fZZrrZrrf...', '..fZrrfrrff...', '..fZrrrOOOOf..', '..fZZrrrOOf...', '.fZZrrrrrrf...', 'fZzZrrrrrrZf..', 'fZzZrrrrrrZzf.', '.ffZrrrrrrZff.', '..fZZrrrrZZf..', '...ffffffff...',
  ];
  const penguin = (feet, lean = 0) => pad(20, 16, PENGUIN, 3 + lean, 2).put(feet ? ['...fOOf.fOOf..'] : ['....fOOfOOf...'], 3, 15);
  const penguinSlide = pad(20, 16, ['..........ffff......', '.ffffffffZZZZZf.....', 'fZZZZZZZZZrrfrf.....', 'OfZzzzZZZZrrrOOOf...', 'OfZZZZZZrrrrrOOf....', '.ffrrrrrrrrrrf......', '...ffffffffff.......'], 1, 9);
  const FISH = [[
    '......ffff......', 'ff..ffAAAAff....', 'fAffAArrAAAAf...', 'fAAAAArrAAffAf..', 'fAAAAArrAAffAAf.', 'fAffAArrAAAABf..', 'ff..ffBBBBff....', '......ffff......',
  ], [
    '......ffff......', '....ffAAAAff....', 'fffAAArrAAAAf...', '.fAAAArrAAffAf..', '.fAAAArrAAffAAf.', 'fffAAArrAAAABf..', '....ffBBBBff....', '......ffff......',
  ]];
  const PIKE = { A: 'I', B: 'n', r: 'i' };
  const JELLY = [[
    '....ffffff....', '..ffPPPPPPff..', '.fPrPPPPPPPPf.', '.fPrPPPPPPPPf.', 'fPPPfPPPPfPPPf', 'fPPPPPPPPPPPPf', 'fRPPRPPRPPRPRf', '.ffffffffffff.', '..fP.fP.fP.f..', '...Pf.Pf.Pf...', '..fP.fP.fP....', '...P..P..P....',
  ], [
    '....ffffff....', '..ffPPPPPPff..', '.fPrPPPPPPPPf.', '.fPrPPPPPPPPf.', 'fPPPfPPPPfPPPf', 'fPPPPPPPPPPPPf', 'fRPPRPPRPPRPRf', '.ffffffffffff.', '...fP.fP.fPf..', '..fP.fP.fP....', '...Pf.Pf.Pf...', '....P..P..P...',
  ]];

  /* --------------------------------- Bosses ------------------------------- */
  const CROWN = ['f...ff...f', 'fYf.fYf.fYf', 'fYYfYYYfYYf', 'fYRYYPYYRYf', 'fOOOOOOOOOf', '.fffffffff.'];
  function king(w, h, mood) {
    const g = new Grid(60, 50), cx = 30, base = 49, top = base - h, rx = w / 2;
    for (let y = 0; y < h; y++) {
      const v = (y + 0.5) / h;
      const n = Math.round(v < 0.6 ? rx * Math.sqrt(1 - Math.pow((0.6 - v) / 0.6, 2)) : rx * (1 - 0.08 * Math.pow((v - 0.6) / 0.4, 2)));
      for (let x = -n; x < n; x++) {
        const u = x / rx, z = ((x + y) & 1) * 0.04;
        g.set(cx + x, top + y, u + v * 0.9 + z > 1.05 || v > 0.9 ? 'B' : u * 0.8 + v < 0.05 && v > 0.1 ? 'E' : 'A');
      }
    }
    g.outline();
    const ey = top + Math.round(h * 0.36);
    if (mood === 'hurt') { for (const x of [cx - 8, cx + 5]) g.put(['f..f', '.ff.', '.ff.', 'f..f'], x, ey); g.put(['.ffffff.', 'fQQQQQQf', '.ffffff.'], cx - 5, ey + 7); } else {
      for (const x of [cx - 8, cx + 5]) g.put(['ffff', 'frff', 'ffff', 'ffff', '.ff.'], x, ey);
      g.put(mood === 'roar' ? ['.ffffffffff.', 'frrfrrfrrfrf', 'fQQQQQQQQQQf', 'fQQQPPPPQQQf', '.fQPPPPPPQf.', '..ffffffff..'] : ['f..........f', 'ffffffffffff', '.frrfrrfrrf.', '..ffffffff..'], cx - 7, ey + 7);
      g.put(['ff..', '.fff'], cx - 9, ey - 3).put(['..ff', 'fff.'], cx + 6, ey - 3); // brows
    }
    g.put(['EE', 'EH', 'EE', 'E.'], cx - Math.round(rx * 0.62), top + Math.round(h * 0.3));
    return g.put(CROWN, cx - 6, top - 4);
  }
  const HAT = ['.....ffffff.....', '...ffZZZZZZff...', '..fZZZZrrZZZZf..', '.fZZZZrffrZZZZf.', 'fYYYYYYYYYYYYYYf', '.ffffffffffffff.'];
  const CLAW = ['..fff.fff..', '.fRRf.fRRf.', 'fRPRf.fRRQf', 'fRPRRfRRRQf', 'fRRRRRRRRQf', '.fRRRRRRQf.', '..fQQQQQf..', '...fffff...'];
  function pinch(mode) {
    const g = new Grid(68, 46), cx = 34, up = mode === 'guard', dash = mode === 'charge', tired = mode === 'tired';
    const by = tired ? 36 : 33;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { // legs
      const x = cx + s * (12 + k * 3 + i * 0.7), y = 38 + i + (mode === 'walk' && k % 2 ? -1 : 0);
      if (y < 46) { g.set(Math.round(x), y, 'Q'); g.set(Math.round(x) + 1, y, 'Q'); }
    }
    ball(g, cx, by, 19, 11, ['P', 'R', 'Q']);
    g.outline();
    const claw = grid(CLAW), side = (x, y) => claw.d.forEach((c, i) => { if (c !== '.') g.set(x + (i % 11), y + Math.floor(i / 11), c); });
    const cy = up ? 6 : tired ? 36 : dash ? 26 : 22;
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) g.put(['ff', 'RR', 'ff'], cx + s * (18 + i) - 1, Math.round(by - 3 + ((cy + 5 - by) * i) / 6));
    side(dash ? 8 : 4, cy); side(dash ? 50 : 53, cy);
    for (const x of [cx - 8, cx + 5]) {
      g.put(['.ffff.', 'frrrrf', 'frrrrf', 'frrrrf', '.ffff.'], x - 1, by - 9);
      if (tired) g.put(['f.f', '.f.', 'f.f'], x, by - 8); else g.put(['ff', 'ff'], x + 1, by - 7);
    }
    g.put(tired ? ['.ffffff.', 'fPPPPPPf', '.fPPPPf.', '..ffff..'] : ['f......f', '.ffffff.'], cx - 4, by + 1);
    return g.put(HAT, cx - 8, by - 17);
  }
  function hoot(mode) {
    const g = new Grid(64, 44), cx = 32, cy = 26, rest = mode === 'rest';
    const wing = { up: [[-15, 14, 9, 12], [15, 14, 9, 12]], down: [[-17, 28, 11, 7], [17, 28, 11, 7]], swoop: [[-16, 16, 13, 6], [16, 16, 13, 6]], rest: [[-12, 30, 5, 10], [12, 30, 5, 10]] }[mode];
    for (const [x, y, rx, ry] of wing) ball(g, cx + x, y, rx, ry, ['c', 'D', 'j'], 0);
    g.outline();
    const body = ball(new Grid(64, 44), cx, cy, 13, 15, ['c', 'D', 'j'], 0.2);
    ball(body, cx, cy + 5, 8, 9, ['C', 'C', 'c'], 0);
    for (let y = cy; y < cy + 12; y += 3) for (let x = cx - 6; x < cx + 7; x += 4) if (body.get(x + ((y / 3) & 1) * 2, y) === 'C') body.set(x + ((y / 3) & 1) * 2, y, 'D');
    body.put(['DD......', 'DDD.....', '.DDDD...'], cx - 13, 8).put(['......DD', '.....DDD', '...DDDD.'], cx + 5, 8);
    body.outline();
    body.d.forEach((c, i) => { if (c !== '.') g.d[i] = c; });
    for (const x of [cx - 10, cx + 1]) {
      g.put(['..fffff..', '.fYYYYYf.', 'fYYYYYYYf', 'fYYYYYYYf', 'fYYYYYYYf', '.fYYYYYf.', '..fffff..'], x, 15);
      if (rest) g.put(['.DDDDD.', 'DDDDDDD', 'fffffff'], x + 1, 16); else g.put(['fff', 'frf', 'fff'], x + (mode === 'swoop' ? 4 : 3), 17);
    }
    g.put(['.ff.', 'fOOf', 'fOOf', '.ff.'], cx - 2, 20); // beak
    if (!rest) g.put(['ffff...', '..ffff.'], cx - 10, 13).put(['...ffff', '.ffff..'], cx + 3, 13);
    return g.put(['fOfO', 'ffff'], cx - 7, 41).put(['fOfO', 'ffff'], cx + 3, 41);
  }
  function yeti(mode) {
    const g = new Grid(68, 54), cx = 34, low = mode === 'wind' ? 4 : mode === 'dizzy' ? 2 : 0, fur = ['r', 'W', 'x'];
    const arms = { idle: [[-18, 34], [18, 34]], throw: [[-18, 34], [17, 14]], leap: [[-17, 13], [17, 13]], wind: [[-17, 40], [17, 40]], charge: [[-14, 38], [21, 30]], dizzy: [[-19, 40], [19, 40]] }[mode];
    for (const s of [-8, 8]) ball(g, cx + s, 49, 7, 4.5, fur, 0);
    for (const [x, y] of arms) { ball(g, cx + x, y, 6, 9, fur, 0); ball(g, cx + x, y + (y < 20 ? -7 : 7), 4.5, 4, ['X', 'X', 'w'], 0); }
    ball(g, cx, 32 + low, 17, 18 - low / 2, fur, 0.3);
    for (let i = 0; i < 40; i++) { // tufts of fur
      const x = cx - 14 + Math.floor(hash(i, 3) * 28), y = 26 + low + Math.floor(hash(i, 7) * 20);
      if (g.get(x, y) !== '.' && g.get(x, y + 1) !== '.') { g.set(x, y, 'x'); g.set(x + 1, y + 1, 'x'); }
    }
    g.outline();
    const fy = 19 + low;
    g.put(['..ffffffffffffff..', '.fXXXXXXXXXXXXXXf.', 'fXXXXXXXXXXXXXXXXf', 'fXXXXXXXXXXXXXXXXf', 'fXXXXXXXXXXXXXXXXf', 'fwXXXXXXXXXXXXXXwf', '.fwwXXXXXXXXXXwwf.', '..ffffffffffffff..'], cx - 9, fy);
    if (mode === 'dizzy') for (const x of [cx - 6, cx + 3]) g.put(['f..f', '.ff.', '.ff.', 'f..f'], x, fy + 1);
    else for (const x of [cx - 5, cx + 3]) g.put(['frrf', 'frff', '.ff.'], x, fy + 2).put(['ffff'], x, fy + 1);
    g.put(mode === 'throw' || mode === 'charge' || mode === 'leap' ? ['.ffffffff.', 'frfrffrfrf', 'fQQQQQQQQf', '.frffffrf.', '..ffffff..'] : ['ffffffffff', '.fr....rf.', '..f....f..'], cx - 5, fy + 6);
    g.put(['.fff....', 'fcCf....', 'fcCCf...', '.fcCCff.', '..fccCCf', '...fffff'], cx - 16, 12 + low).put(['....fff.', '....fCcf', '...fCCcf', '.ffCCcf.', 'fCCccf..', 'fffff...'], cx + 8, 12 + low);
    return g;
  }

  /* ------------------------- Gadgets and projectiles ---------------------- */
  const SPRING = [['....ffffffff....', '..ffRRrrRRRRff..', '.fRRRrrRRRRRRQf.', '.ffffffffffffff.', '...fSf.ff.fSf...', '....fSf..fSf....', '...fSf.ff.fSf...', '..ffffffffffff..'], ['................', '................', '................', '................', '..ffffffffffff..', '.fRRrrRRRRRRRQf.', '.ffffffffffffff.', '..fSSfSSSSfSSf..'], ['...ffffffffff...', '..fRRrrRRRRRQf..', '.fRRRrrRRRRRRQf.', '.ffffffffffffff.', '...fSf....fSf...', '....fSf..fSf....', '.....fSffSf.....', '....fSf..fSf....', '...fSf....fSf...', '....fSf..fSf....', '.....fSffSf.....', '..ffffffffffff..']];
  const NUT = ['..ffff..', '.fDDDDf.', 'fDpDDDjf', 'fDDfDfjf', 'fDDDDDjf', 'fDDfDjjf', '.fjjjjf.', '..ffff..'];
  const BALL = ['..ffff..', '.frrrrf.', 'frrrrrWf', 'frrrrrWf', 'frrrrWxf', 'frrrWxxf', '.fWxxxf.', '..ffff..'];
  const ACORN = ['...ff...', '..fkkf..', '.fkjkjf.', 'fkjkjkjf', 'ffffffff', '.fpDDDf.', '.fpDDvf.', '..fDvf..', '...ff...'];
  const ICICLE = ['fffffff', 'frWWWxf', 'frWWWxf', '.frWxf.', '.frWxf.', '.frWxf.', '..frf..', '..frf..', '...f...'];
  const RIPPLE = ['....ff....', '..ffCCff..', '.fCCccCCf.', 'fCccDDccCf', 'ffffffffff'];

  /* --------------------------------- Plants ------------------------------- */
  function palm() {
    const g = new Grid(56, 62), top = [30, 17];
    for (let y = 61; y >= 17; y--) {
      const u = (61 - y) / 44, x = Math.round(23 + Math.sin(u * 1.5) * 7), w = u < 0.08 ? 7 : u < 0.4 ? 5 : 4;
      for (let k = 0; k < w; k++) g.set(x + k - (w >> 1), y, y % 5 === 0 ? 'v' : k === 0 ? 'p' : k > w - 3 ? 'v' : 'h');
    }
    g.outline('2');
    const leaves = new Grid(56, 62);
    for (const [dx, dy, droop] of [[-24, -2, 15], [-20, -10, 9], [-8, -16, 4], [9, -15, 4], [21, -9, 10], [24, 0, 16], [-12, 6, 12], [13, 7, 12]]) {
      const n = 26;
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = top[0] + dx * u, y = top[1] + dy * u + droop * u * u, w = Math.round(3.4 * Math.sin(Math.PI * (0.12 + u * 0.85)));
        for (let k = 0; k <= w; k++) if (!(k === w && i % 3 === 0)) leaves.set(Math.round(x), Math.round(y) + k, k === 0 ? '3' : k < 2 ? '3' : 'a');
      }
    }
    leaves.outline('2');
    leaves.d.forEach((c, i) => { if (c !== '.') g.d[i] = c; });
    return g.put(['.ff.ff.', 'fDDfDDf', 'fDvfDvf', '.ff.ff.'], top[0] - 3, top[1] + 2);
  }
  function pine(big) {
    const w = big ? 40 : 28, h = big ? 58 : 42, g = new Grid(w, h), cx = w / 2, tiers = big ? 4 : 3, step = big ? 12 : 11;
    for (let y = h - 9; y < h; y++) for (let x = -2; x < 3; x++) g.set(cx + x, y, x < -1 ? 'h' : 'v');
    for (let k = tiers - 1; k >= 0; k--) {
      const y0 = 2 + k * step, hh = step + 5, half = (big ? 8 : 6) + k * (big ? 3.4 : 3);
      for (let y = 0; y < hh; y++) {
        const n = Math.max(1, Math.round((half * (y + 1)) / hh));
        for (let x = -n; x < n; x++) {
          const edge = y > hh - 3 && ((x + 40) & 3) === 0;
          if (edge) continue;
          const snow = y < 4 + ((x * 5 + k) & 3) || (x < -n + 3 && y < hh - 4);
          g.set(cx + x, y0 + y, snow ? 'r' : x > n * 0.35 ? '7' : 'a');
        }
      }
    }
    return g.outline('2');
  }
  const FERN = ['..33....33..', '.3aa3..3aa3.', '3a..3a3a..a3', '3.33.3a.33.3', '.3aa3a3aa3..', '3a..aa3..a3.', '3...a3a...3.', '...a3aa.....', '....aa......'];
  const HIBISCUS = ['..ff..ff..', '.fPPffPPf.', 'fPPPPPPPPf', '.fPPYYPPf.', '.fPRYYRPf.', 'fPPPRRPPPf', '.fPPffPPf.', '..ff3aff..', '.33.3a.33.', '..a33aa...', '....3a....'];
  const SHELL = ['..ffff..', '.fCPCPf.', 'fCPCPCPf', 'fCPCPCPf', '.fPCPCf.', '..ffff..'];
  const STAR = ['....ff....', '...fAAf...', 'fffAAAAfff', '.fAAEEAAf.', '..fAEEAf..', '..fAAAAf..', '.fAAffAAf.', '.fff..fff.'];
  const SEAWEED = ['.3...3..', '3a..3a..', '3a..3a3.', '.3a..3a3', '.3a.3a3a', '3a..3aa.', '3a.3a3a.', '.3a3a3a.', '.3a.3a..', '3a..3a..', '3a.3a...', '.3a.3a..'];
  const CORAL = ['..ff....ff..', '.fPPf..fPPf.', '.fPPf.ffPRf.', 'ffPPffPPPRf.', 'fPPPPPPPRRf.', '.ffPPPPRRff.', '...fPPRRf...', '...fPPRRf...', '...fPRRRf...'];
  const BONE = ['.ff......ff.', 'frrf....frrf', 'frrrffffrrWf', '.frrrrrrrrf.', 'frrrffffrrWf', 'frWf....frWf', '.ff......ff.'];
  const CRYSTAL = ['......ff......', '.....f1rf.....', '....f11rrf....', '....f11r0f....', '.ff.f11r0f....', 'f1rff11r00f.f.', 'f1r0f11r00ff1f', 'f1r0f11r00f1rf', 'f1r0f11r00f1rf', 'f1r0f11r00f10f', 'f1r00f1r0ff10f', 'ffffffffffffff'];
  const CRYSTAL_S = ['..ff....', '.f1rf...', '.f1r0ff.', '.f1r0f1f', 'f11r0f1f', 'f11r0f0f', 'ffffffff'];
  const GLOW = ['...fffff...', '..f11r11f..', '.f1r1111rf.', '.f11111r1f.', '..fffffff..', '...fWWf.ff.', '...fWWff11f', '...fWWf.ff.', '...fWWf.f..'];
  const SHARD = ['...f....', '..frf...', '..frWf..', '.frWxf.f', '.frWxffr', 'frrWxfrx', 'frWWxfrx', 'ffffffff'];
  const HANG = ['ffffffffffff', 'fhhhhhvvvvvf', '.fhhhhvvvvf.', '..fhhvvvff..', '...fhhvvf...', '...fhhvf....', '....fhvf....', '....fhf.....', '....fvf.....', '.....f......'];

  PBA.buildCreatures = function () {
    const S = {}, two = (fps) => ({ walk: { frames: [0, 1], fps } });
    S.bird = sheet(BIRD.map((r) => pad(18, 16, r, 0, 2)), { ax: 9, ay: 15, anims: { walk: { frames: [0, 1], fps: 8 }, m1: { frames: [1], fps: 1 } } });
    S.crab = sheet([crab(0), crab(1), crab(0, true), crab(1, true)], { ax: 9, ay: 14, anims: { walk: { frames: [0, 1], fps: 12 }, m1: { frames: [2, 3], fps: 5 } } });
    S.hedgehog = sheet([hedgehog(0), hedgehog(1), ontoBack(0), ontoBack(1)], { ax: 9, ay: 12, anims: Object.assign({ belly: { frames: [2, 3], fps: 7 } }, two(6)) });
    S.bat = sheet(BAT.map((r, i) => pad(18, 13, r, 0, i ? 3 : 1)), { ax: 8, ay: 12, anims: { walk: { frames: [0], fps: 1 }, m1: { frames: [1, 2], fps: 11 }, m2: { frames: [1, 2], fps: 11 } } });
    S.frog = sheet(FROG.map((r) => pad(16, 12, r, 0, 12 - r.length)), { ax: 7, ay: 12, anims: { walk: { frames: [0], fps: 1 }, m1: { frames: [1], fps: 1 } } });
    S.monkey = sheet([monkey(false), monkey(true)], { ax: 8, ay: 22, anims: { walk: { frames: [0], fps: 1 }, m1: { frames: [1], fps: 1 } } });
    S.snowman = sheet([snowman(false), snowman(true)], { ax: 8, ay: 24, anims: { walk: { frames: [0], fps: 1 }, m1: { frames: [1], fps: 1 } } });
    S.penguin = sheet([penguin(1), penguin(0), penguin(0, -1), penguinSlide], { ax: 10, ay: 16, anims: { walk: { frames: [0, 1], fps: 6 }, m1: { frames: [2], fps: 1 }, m2: { frames: [3], fps: 1 } } });
    S.fish = sheet(FISH.map((r) => pad(16, 10, r, 0, 1)), { ax: 8, ay: 10, anims: two(7) });
    const up = FISH.map((r) => rot270(pad(16, 10, r, 0, 1))), down = FISH.map((r) => pad(16, 10, r, 0, 1).rot90());
    S.leaper = sheet([...up, ...down], { ax: 5, ay: 16, anims: { walk: { frames: [0], fps: 1 }, m1: { frames: [0, 1], fps: 9 }, m2: { frames: [2, 3], fps: 9 } } }, PIKE);
    S.jelly = sheet(JELLY.map((r) => grid(r)), { ax: 7, ay: 13, anims: two(4) });

    const boss = (grids, anims) => sheet(grids, { ax: grids[0].w >> 1, ay: grids[0].h, anims });
    S.king = boss([king(42, 32), king(47, 26), king(35, 38, 'roar'), king(44, 28, 'hurt')], { intro: { frames: [0, 1], fps: 3 }, wait: { frames: [1, 0], fps: 4 }, air: { frames: [2], fps: 1 }, hurt: { frames: [3], fps: 1 } });
    S.pinch = boss(['walk', 'step', 'guard', 'charge', 'tired'].map(pinch), { intro: { frames: [0, 2], fps: 3 }, scuttle: { frames: [0, 1], fps: 9 }, guard: { frames: [2], fps: 1 }, wind: { frames: [2, 3], fps: 12 }, charge: { frames: [3], fps: 1 }, tired: { frames: [4], fps: 1 }, hurt: { frames: [4], fps: 1 } });
    S.hoot = boss(['up', 'down', 'swoop', 'rest'].map(hoot), { intro: { frames: [0, 1], fps: 5 }, hover: { frames: [0, 1], fps: 6 }, wind: { frames: [0, 1], fps: 11 }, swoop: { frames: [2], fps: 1 }, land: { frames: [0, 1], fps: 9 }, rest: { frames: [3], fps: 1 }, rise: { frames: [0, 1], fps: 10 }, hurt: { frames: [3], fps: 1 } });
    S.yeti = boss(['idle', 'throw', 'leap', 'wind', 'charge', 'dizzy'].map(yeti), { intro: { frames: [0, 2], fps: 2 }, throw: { frames: [0, 1], fps: 3.6 }, leapwind: { frames: [3], fps: 1 }, leap: { frames: [2], fps: 1 }, wind: { frames: [3, 0], fps: 12 }, charge: { frames: [4, 0], fps: 9 }, dizzy: { frames: [5], fps: 1 }, hurt: { frames: [5], fps: 1 } });

    S.spring = sheet(SPRING.map((r) => pad(16, 13, r, 0, 13 - r.length)), { ax: 8, ay: 13 });
    for (const [n, r] of [['coconut', NUT], ['snowball', BALL], ['acorn', ACORN], ['icicle', ICICLE], ['ripple', RIPPLE]]) { const g = grid(r); S[n] = sheet([g], { ax: g.w >> 1, ay: g.h >> 1 }); }
    const ledge = new Grid(32, 11);
    for (let x = 1; x < 31; x++) for (let y = 1; y < 8 + ((x * 7) % 3); y++) ledge.set(x, y, y === 1 ? 'c' : hash(x >> 1, y >> 1) > 0.72 ? 's' : y < 5 ? 'l' : 's');
    ledge.outline('2').put(['2..2', '.22.', '..2.'], 9, 2).put(['.2.', '2.2', '..2'], 20, 3);
    S.crumble = sheet([ledge], { ax: 0, ay: 0 });

    S.palm = sheet([palm()], { ax: 23 });
    S.pine = sheet([pine(false)]); S.bigpine = sheet([pine(true)]);
    for (const [n, r] of [['fern', FERN], ['hibiscus', HIBISCUS], ['shell', SHELL], ['starfish', STAR], ['seaweed', SEAWEED], ['coral', CORAL], ['bone', BONE], ['crystal', CRYSTAL], ['crystalsmall', CRYSTAL_S], ['glowshroom', GLOW], ['iceshard', SHARD]]) S[n] = sheet([grid(r)]);
    S.stalactite = sheet([grid(HANG)], { ay: 1 });
    S.crystalhang = sheet([grid(HANG)], { ay: 1 }, { h: '1', v: '0' });
    S.iciclehang = sheet([grid(HANG)], { ay: 1 }, { h: 'r', v: 'x' });
    return S;
  };
})(window);
