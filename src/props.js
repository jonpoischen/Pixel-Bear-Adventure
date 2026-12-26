/* Sprites for the things you use, ride, dodge and collect: spikes, letters,
 * barrels, vehicles, rolling giants, the ice cube, and the plants and clutter
 * of worlds 5-7. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, Grid, grid, sheet, makeCanvas, hash, hexToRgb } = PBA;
  const box = (g, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.set(x + i, y + j, c); return g; };
  const plain = (rows, opts, swap) => sheet([grid(rows)], opts, swap);

  /* --------------------------------- Spikes ------------------------------- */
  // Tall, bright steel with red roots: they must read at a glance.
  const SPIKE = grid([
    '................', '................', '................', '...ff......ff...', '...rf......rf...', '..frSf....frSf..', '..frSf....frSf..', '..frSf....frSf..',
    '.frrSsf..frrSsf.', '.frrSsf..frrSsf.', '.frrSsf..frrSsf.', 'frrSSssffrrSSssf', 'frrSSssffrrSSssf', 'fRRRRQQffRRRRQQf', 'fRRRRQQffRRRRQQf', 'ffffffffffffffff',
  ]);
  PBA.SPIKES = { up: SPIKE, right: SPIKE.rot90(), down: SPIKE.rot90().rot90(), left: SPIKE.rot90().rot90().rot90() };

  /* -------------------------------- Letters ------------------------------- */
  const SHAPES = {
    P: ['####.', '##.##', '##.##', '####.', '##...', '##...', '##...'], I: ['####', '.##.', '.##.', '.##.', '.##.', '.##.', '####'],
    X: ['##.##', '##.##', '.###.', '..#..', '.###.', '##.##', '##.##'], E: ['#####', '##...', '##...', '####.', '##...', '##...', '#####'], L: ['##...', '##...', '##...', '##...', '##...', '##...', '#####'],
  };
  const TINTS = [['#ff9db0', '#e2476a', '#9c2447'], ['#ffd98a', '#f0922b', '#a8541a'], ['#c4f07a', '#54b03c', '#2b6f35'], ['#9fe6ff', '#3a9be0', '#22589c'], ['#dcb6ff', '#9a5fd6', '#5c3391']];
  function token(i, w) { // w narrows as the token turns
    const g = new Grid(19, 19), [hi, mid, low] = TINTS[i], shape = SHAPES['PIXEL'[i]], half = w / 2;
    for (let y = 1; y < 18; y++) for (let x = 0; x < 19; x++) {
      const dx = (x - 9) / half, ay = Math.abs(y - 9);
      if (Math.abs(dx) > 1 || (Math.abs(dx) > 0.8 && ay > 6)) continue;
      const rim = Math.abs(dx) > 0.76 || ay > 6;
      g.set(x, y, rim ? (y < 5 || dx < -0.76 ? 'H' : y > 13 ? 'O' : 'Y') : y < 7 ? hi : y < 12 ? mid : low);
    }
    g.outline();
    if (w > 12) shape.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') { const px = 9 - (r.length >> 1) + x; g.set(px + 1, 7 + y, 'f'); g.set(px, 6 + y, 'r'); } });
    return g;
  }
  function slot(i, got) { // the small version on the HUD and map
    const g = new Grid(11, 11), [hi, mid] = TINTS[i], shape = SHAPES['PIXEL'[i]];
    box(g, 1, 1, 9, 9, got ? mid : '#2a221a'); if (got) box(g, 1, 1, 9, 2, hi);
    shape.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') g.set(5 - (r.length >> 1) + x, 2 + y, got ? 'r' : '#6a5c49'); });
    for (let k = 1; k < 10; k++) { g.set(k, 0, 'f'); g.set(k, 10, 'f'); g.set(0, k, 'f'); g.set(10, k, 'f'); }
    return g;
  }

  /* -------------------------------- Barrels ------------------------------- */
  // Drawn pointing up, then turned in steps of 45 degrees.
  function barrel(auto) {
    const g = new Grid(26, 30), hoop = auto ? 'R' : 's', shine = auto ? 'P' : 'S';
    for (let y = 2; y < 28; y++) {
      const half = 8 + Math.round(3 * Math.sin((Math.PI * (y - 2)) / 25));
      for (let x = -half; x < half; x++) { const u = x / half, ring = (y > 6 && y < 10) || (y > 20 && y < 24); g.set(13 + x, y, ring ? (u < -0.4 ? shine : hoop) : (x + 40) % 5 === 0 ? 'v' : u < -0.35 ? 'E' : u > 0.5 ? 'D' : 'O'); }
    }
    g.outline();
    box(g, 6, 1, 14, 4, 'f'); box(g, 7, 2, 12, 2, 'k'); // open mouth
    return g.put(auto ? ['...r...', '.r.Y.r.', '..YHY..', 'rYHHHYr', '..YHY..', '.r.Y.r.', '...r...'] : ['...f...', '..frf..', '.frrrf.', 'frrrrrf', 'fffrfff', '..frf..', '..fff..'], 10, 11);
  }
  /** The slanted barrel is drawn on its own, not turned: planks and hoops run
   *  along true 45 degree pixel steps. This one points up and to the right. */
  const SLANT = ['.ffffff', '.frrrrf', '..ffrrf', '..frrrf', '.frrfrf', 'frrf.ff', '.ff....'], STAR = ['...r...', '.r.Y.r.', '..YHY..', 'rYHHHYr', '..YHY..', '.r.Y.r.', '...r...'];
  function slanted(auto) {
    const g = new Grid(38, 38), hoop = auto ? 'R' : 's', shine = auto ? 'P' : 'S', dark = auto ? 'Q' : 'M';
    for (let y = 0; y < 38; y++) for (let x = 0; x < 38; x++) {
      const a = x - 19 - (y - 19), b = x - 19 + (y - 18); // along the barrel, and across it
      if (a < -18 || a > 19) continue;
      const half = 11 + Math.round(4.6 * Math.sin((Math.PI * (a + 18)) / 37));
      if (Math.abs(b) > half) continue;
      const u = b / half, mouth = a > 14, ring = (a > 6 && a < 12) || (a < -8 && a > -14);
      g.set(x, y, mouth ? (a > 17 || a < 16 || Math.abs(b) > half - 2 ? 'f' : 'k') : ring ? (u < -0.45 ? shine : u > 0.6 ? dark : hoop) : (b + 42) % 7 === 0 ? 'v' : u < -0.4 ? 'E' : u > 0.5 ? 'D' : 'O');
    }
    g.outline();
    return g.put(auto ? STAR : SLANT, 15, 16);
  }
  const mirror = (g, h, v) => { const m = new Grid(g.w, g.h); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) m.set(h ? g.w - 1 - x : x, v ? g.h - 1 - y : y, g.get(x, y)); return m; };
  /** Pointing down, the light still falls on the upper side. */
  const relit = (g) => { const swap = { E: 'D', D: 'E', S: 'M', M: 'S', P: 'Q', Q: 'P' }; g.d = g.d.map((c) => swap[c] || c); return g; };
  function turned(src, deg, size = 38) {
    const g = new Grid(size, size), a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), m = size / 2;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - m, dy = y + 0.5 - m;
      const col = src.get(Math.floor(dx * c + dy * s + src.w / 2), Math.floor(-dx * s + dy * c + src.h / 2));
      if (col !== '.') g.set(x, y, col);
    }
    return g;
  }

  /* ------------------------------ Rolling giants -------------------------- */
  /** Painted per pixel: the pattern turns, the light does not. */
  function roller(r, frames, paint) {
    const size = r * 2 + 4, [img, g] = makeCanvas(size * frames, size), data = g.createImageData(size * frames, size), m = size / 2;
    for (let f = 0; f < frames; f++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - m, dy = y + 0.5 - m, d = Math.hypot(dx, dy);
      if (d > r + 1) continue;
      const a = (f / frames) * Math.PI * 2, u = (dx * Math.cos(a) + dy * Math.sin(a)) / r, v = (-dx * Math.sin(a) + dy * Math.cos(a)) / r;
      let col = d > r ? PAL.f : paint(u, v, d / r, a);
      if (!col) continue;
      col = hexToRgb(PAL[col] || col);
      const lit = d > r ? 1 : dy / r + (dx / r) * 0.4 > 0.55 ? 0.68 : dy / r + (dx / r) * 0.4 < -0.7 ? 1.14 : 1, i = (y * size * frames + f * size + x) * 4;
      for (let k = 0; k < 3; k++) data.data[i + k] = Math.min(255, col[k] * lit);
      data.data[i + 3] = 255;
    }
    g.putImageData(data, 0, 0);
    return { img, fw: size, fh: size, ax: size >> 1, ay: size, anims: { idle: { frames: [...Array(frames).keys()], fps: 12 } } };
  }
  const cell = (u, v, n) => hash(Math.floor((u + 1) * n) + 40, Math.floor((v + 1) * n) + 9);
  const near = (u, v, a, b, r) => (u - a) * (u - a) + (v - b) * (v - b) < r * r;
  const ROLLERS = {
    log: (u, v, d) => (Math.abs(v) < 0.03 && u > 0.1 ? 'v' : d > 0.9 ? 'k' : d > 0.8 ? 'v' : Math.floor(d * 9 + Math.sin(Math.atan2(v, u) * 3) * 0.3) & 1 ? 'c' : 'p'),
    pumpkin: (u, v) => (Math.abs(v - 0.25) < 0.16 - Math.abs(u) * 0.1 + (Math.floor((u + 2) * 6) & 1 ? 0.09 : 0) && Math.abs(u) < 0.66 ? 'H' : [-0.35, 0.35].some((e) => v > -0.45 && v < -0.08 && Math.abs(u - e) < (v + 0.45) * 0.5) ? 'H' : Math.abs(Math.sin(u * 7)) < 0.16 ? 'B' : v < -0.86 && Math.abs(u) < 0.2 ? 'a' : 'A'),
    snowroll: (u, v) => (near(u, v, 0.5, -0.3, 0.16) || near(u, v, -0.45, 0.4, 0.12) ? 'h' : near(u, v, -0.3, -0.5, 0.1) ? 'v' : cell(u, v, 9) > 0.8 ? 'x' : 'r'),
    boulder: (u, v) => (Math.abs(Math.sin(u * 5 + Math.sin(v * 6) * 1.2)) < 0.08 ? '6' : near(u, v, 0.35, 0.3, 0.2) || near(u, v, -0.4, -0.25, 0.26) || near(u, v, -0.1, 0.62, 0.14) ? '6' : cell(u, v, 11) > 0.75 ? '5' : '#c79a5e'),
    hole: (u, v, d) => { const s = Math.sin(Math.atan2(v, u) * 3 + d * 11); return d < 0.52 ? '#000000' : d < 0.58 ? 'r' : s > 0.3 ? (d < 0.75 ? 'P' : 'u') : s > -0.3 ? 'V' : d < 0.8 ? 'U' : '#14122a'; },
  };

  /* ------------------------------- Vehicles ------------------------------- */
  const V48 = (fn, h = 18) => { const g = new Grid(56, h); fn(g); return g; };
  const RAFT = V48((g) => { for (let k = 0; k < 6; k++) { box(g, 4 + k * 8, 5, 8, 7, k & 1 ? 'O' : 'p'); box(g, 4 + k * 8, 5, 8, 2, 'E'); box(g, 11 + k * 8, 5, 1, 7, 'v'); } box(g, 9, 5, 2, 7, 'C'); box(g, 45, 5, 2, 7, 'C'); g.outline(); });
  const SLED = V48((g) => { box(g, 4, 5, 48, 3, 'R'); box(g, 4, 5, 48, 1, 'P'); for (const x of [12, 27, 42]) box(g, x, 8, 3, 4, 'D'); box(g, 2, 12, 50, 2, 'S'); g.put(['SS', 'SS', '.SS', '.SS'], 51, 8); g.outline(); });
  const CARPET = V48((g) => { for (let x = 0; x < 48; x++) { const y = 6 + Math.round(Math.sin(x * 0.26) * 1.3); box(g, 4 + x, y, 1, 5, x < 3 || x > 44 ? 'Y' : (x >> 2) & 1 ? 'R' : 'Q'); g.set(4 + x, y + 2, (x >> 1) % 3 ? 'Y' : 'K'); } g.outline(); for (const x of [2, 53]) for (const y of [6, 8, 10]) g.set(x, y, 'Y'); });
  const COFFIN = V48((g) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 48; x++) { const e = x > 38 ? (x - 38) * 0.35 : x < 6 ? (6 - x) * 0.3 : 0; if (y >= e && y < 10 - e) g.set(4 + x, 5 + y, y < 2 ? 'D' : y > 7 ? 'k' : 'j'); } g.outline().put(['..YY..', '..YY..', 'YYYYYY', '..YY..'], 24, 7); });
  const CART = V48((g) => { box(g, 4, 5, 48, 8, 's'); box(g, 4, 5, 48, 2, 'S'); for (let x = 8; x < 52; x += 10) g.put(['S', '9'], x, 9); g.outline(); for (const x of [10, 38]) g.put(['.ffff.', 'fSSssf', 'fSffsf', '.ffff.'], x, 13); });
  const SAUCER = V48((g) => { for (let y = 0; y < 9; y++) for (let x = 0; x < 48; x++) { const d = Math.abs(x - 23.5) / 24, t = y < 3 ? 1 : 1 - (y - 2) * 0.1; if (d < t) g.set(4 + x, 5 + y, y < 2 ? 'S' : y > 6 ? '9' : 's'); } g.outline(); for (let x = 10; x < 48; x += 8) g.put(['NN', 'LL'], x, 9); });

  /* --------------------------------- Clutter ------------------------------ */
  const CACTUS = ['.......ff.......', '......fttf......', '.....fttaaf.....', '.ff..ftrtaf.....', 'fttf.fttaaf..ff.', 'ftaf.fttraf.fttf', 'ftaf.fttaaf.ftaf', 'ftaffftrtaf.ftaf', 'fttttttttaf.ftaf', '.faaaafttaffftaf', '..ffffftrttttttf', '.....fttaaaaaaf.', '.....fttaffffff.', '.....ftrtaf.....', '.....fttaaf.....', '.....fttraf.....', '.....fttaaf.....', '.....ftrtaf.....', '.....fttaaf.....'];
  const CLUTTER = {
    cactus: CACTUS,
    smallcactus: ['...PP...', '..ffff..', '.fttaaf.', 'ftrttaaf', 'ftttrtaf', 'ftrttaaf', '.fttaaf.', '..ffff..'],
    skull: ['..ffffff..', '.frrrrrrf.', 'frrrrrrrlf', 'frffrrffrf', 'frffrrffrf', '.frrffrrf.', '..frfrff..', '..ffffff..'],
    drybush: ['..h..h..h..', 'h..h.h.h..h', '.h.hhhhh.h.', '..hhvhvhh..', 'h.hvhhhvh.h', '.hhhvhvhhh.', '..vhhvhhv..', '....vhv....'],
    sandtuft: ['..t...t.', 't..t.t..', '.t.ttt.t', '..tatat.', '..aata..'],
    urn: ['..fffff..', '.f5EE56f.', '..fffff..', '.f5E556f.', 'f5EEEE56f', 'fKTKTKTKf', 'f5E555566', 'f5E55556f', '.f55566f.', '..fffff..'],
    tomb: ['...ffffff...', '..fSSSSSsf..', '.fSSSSSSssf.', '.fSSffSSssf.', '.fSffffSssf.', '.fSSffSSssf.', '.fSSffSSssf.', '.fSSSSSSssf.', '.fSffffSssf.', '.fSSSSSSssf.', '.f33SSS33af.', 'ffffffffffff'],
    cross: ['...ffff...', '...fSsf...', '...fSsf...', 'ffffSsffff', 'fSSSSssssf', 'ffffSsffff', '...fSsf...', '...fSsf...', '...fSsf...', '..f3Ssaf..', '..ffffff..'],
    pumpkin: ['.....aa.....', '..fffafff...', '.fAEAABAABf.', 'fAEffAAffABf', 'fAEHfAAHfABf', 'fAAAAAAAAABf', 'fAfHfHfHfABf', '.fAffffffBf.', '..ffffffff..'],
    gravetuft: ['..3...a.', '3..3.a..', '.3.a3a.3', '..3a3a3.', '..a7a7..'],
    candle: ['...Y...', '..YHY..', '..AHA..', '...f...', '..fCf..', '..fCf..', '..fCcf.', '..fCcf.', '.ffffff', '..fssf.', '..ffff.'],
    moonrock: ['....fffff...', '..ff888889f.', '.f888898899f', 'f8898889999f', 'f8888899999f', 'ffffffffffff'],
    crater: ['..ffffffffff..', 'ff8888888888ff', '.ff9999999999f', '..ffffffffff..'],
    spaceflower: ['..fPPf..', '.fPHHPf.', 'fPHYYHPf', '.fPHHPf.', '..fPPf..', '...LL...', '.NL.LLN.', '...LL...', '...LL...'],
    antenna: ['.....R.....', '....fRf....', '.....f.....', 'ff...S...ff', 'fSf..S..fSf', '.fSffSffSf.', '..fSSSSSf..', '...ffSff...', '....fSf....', '....fsf....', '....fsf....', '....fsf....', '...fsssf...', '..fffffff..'],
    lamp: ['..fffff..', '.fNrNNNf.', '.fNNNNNf.', '..fffff..', '...fsf...', '...fsf...', '..fsssf..', '..fffff..'],
  };
  const CANDLE = [['...Y...', '..YHY..', '..AHA..'], ['..Y....', '..HY...', '..AHA..'], ['...Y...', '...H...', '..AHA..'], ['....Y..', '...YHY.', '..AHA..']];
  const TORCH = [['...f...', '..fRf..', '.fRAf..', '.fAYRf.', 'fRYHAf.', 'fAHHYf.', '.fYYf..', '.fffff.', '..fDf..', '..fDf..', '..fDf..', '..fDf..', '..fff..'], ['....f..', '...fRf.', '..fARf.', '.fRYAf.', '.fAHYRf', '.fYHHAf', '..fYYf.', '.fffff.', '..fDf..', '..fDf..', '..fDf..', '..fDf..', '..fff..'], ['.......', '...f...', '..fRf..', '.fRAf..', '.fAHRf.', 'fRHYAf.', '.fYHf..', '.fffff.', '..fDf..', '..fDf..', '..fDf..', '..fDf..', '..fff..'], ['..f....', '.fRf.f.', '.fARfRf', '..fAYAf', '.fAYHRf', '.fYHHAf', '..fYYf.', '.fffff.', '..fDf..', '..fDf..', '..fDf..', '..fDf..', '..fff..']];
  function deadtree() {
    const g = new Grid(44, 50);
    const limb = (x, y, a, n, w) => { for (let i = 0; i < n; i++) { const r = Math.max(1, Math.round(w * (1 - (i / n) * 0.5))); box(g, Math.round(x - r / 2), Math.round(y), r, 1, 'k'); g.set(Math.round(x - r / 2), Math.round(y), 'j'); x += Math.cos(a); y -= Math.sin(a); a += Math.sin(i * 0.5) * 0.05; } if (w > 2) { limb(x, y, a + 0.7, n * 0.6, w * 0.6); limb(x, y, a - 0.6, n * 0.66, w * 0.6); } };
    limb(22, 49, 1.5, 20, 6);
    return g.outline().put(['f.f', '...', 'fff'], 20, 38);
  }

  /* ------------------------------ Ice and rescue -------------------------- */
  function cube(cracks) {
    const g = new Grid(36, 38);
    box(g, 2, 2, 32, 34, 'x');
    for (let y = 2; y < 36; y++) for (let x = 2; x < 34; x++) g.set(x, y, y < 5 || x < 5 ? 'r' : y > 32 || x > 30 ? 'X' : (x + y) % 17 < 3 && y < 26 ? 'W' : 'x');
    g.outline('T');
    for (const [x, y] of [[1, 1], [34, 1], [1, 36], [34, 36]]) g.set(x, y, '.');
    if (cracks) for (const path of [[[18, 2], [15, 9], [20, 15], [14, 24], [17, 35]], [[2, 14], [9, 17], [15, 13]], [[33, 22], [26, 19], [20, 25], [24, 35]]])
      for (let i = 1; i < path.length; i++) { const [ax, ay] = path[i - 1], [bx, by] = path[i]; for (let k = 0; k <= 12; k++) { const x = Math.round(ax + ((bx - ax) * k) / 12), y = Math.round(ay + ((by - ay) * k) / 12); g.set(x, y, 'T'); g.set(x + 1, y, 'r'); } }
    return g;
  }

  PBA.buildProps = function () {
    const S = {};
    S.letters = [0, 1, 2, 3, 4].map((i) => sheet([17, 15, 9, 3, 9, 15].map((w) => token(i, w)), { ax: 9, ay: 9, anims: { idle: { frames: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5], fps: 11 } } }));
    S.slots = [0, 1, 2, 3, 4].map((i) => sheet([slot(i, false), slot(i, true)], { ax: 0, ay: 0 }));
    for (const auto of [false, true]) { const b = barrel(auto), d = slanted(auto); S[auto ? 'barrelAuto' : 'barrel'] = sheet([0, 1, 2, 3, 4, 5, 6, 7].map((k) => (k & 1 ? (k < 4 ? mirror(d, k === 3, false) : relit(mirror(d, k === 5, true))) : turned(b, 90 - k * 45))), { ax: 19, ay: 19 }); }
    S.rollers = {};
    PBA.roller = (kind, r) => S.rollers[kind + r] || (S.rollers[kind + r] = roller(r, 16, ROLLERS[kind]));
    S.vehicles = {};
    for (const [n, g] of Object.entries({ raft: RAFT, sled: SLED, carpet: CARPET, coffin: COFFIN, cart: CART, saucer: SAUCER })) S.vehicles[n] = sheet([g], { ax: 4, ay: 4 });
    for (const n in CLUTTER) S[n] = plain(CLUTTER[n]);
    S.torch = sheet(TORCH.map((r) => grid(r)));
    S.candle = sheet(CANDLE.map((r) => grid([...r, ...CLUTTER.candle.slice(3)])));
    S.deadtree = sheet([deadtree()]);
    S.cube = sheet([cube(false), cube(true)], { ax: 18, ay: 34 });
    return S;
  };

  /** A 48 px ledge cut from the biome's own ground. */
  PBA.slab = function (biome, w = 48) {
    const b = PBA.BIOMES[biome], t = Object.assign({}, { 2: PAL[2], 3: PAL[3], a: PAL.a, p: PAL.p, r: PAL.r, h: PAL.h, v: PAL.v }, b.terrain), [c, g] = makeCanvas(w, 14);
    for (let x = 0; x < w; x++) {
      const deep = b.blocks ? 10 : 9 + [0, 1, 2, 3, 2, 1, 0, 1][(x >> 1) & 7] - (x < 3 || x > w - 4 ? 3 : 0);
      for (let y = 0; y < deep; y++) {
        if ((x === 0 || x === w - 1) && (y === 0 || y === deep - 1)) continue;
        const edge = y === 0 || y === deep - 1 || x === 0 || x === w - 1;
        g.fillStyle = edge ? t[2] : y < 3 ? t[3] : y === 3 || (y === 4 && (x >> 1) % 3) ? t.a : b.blocks ? (x % 12 === 0 ? t.v : y === 5 ? t.r : t.p) : hash(x >> 1, y >> 1) > 0.75 ? t.h : t.p;
        g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  };
})(window);
