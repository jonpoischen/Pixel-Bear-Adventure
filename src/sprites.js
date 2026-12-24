/* Pixel art, authored as text rows and assembled into sprite sheets at load.
 * The bears, grass, earth and treeline are traced 1:1 from the original 2016
 * artwork; everything else is drawn to match its density, outline and palette. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const PAL = PBA.PAL;

  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  };
  /** Small deterministic hash so generated art is identical on every load. */
  const hash = (x, y = 0) => {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  /** A sprite under construction: a grid of palette letters. */
  class Grid {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill('.'); }
    set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
    get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : '.'; }
    put(rows, ox = 0, oy = 0) {
      rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] !== '.') this.set(ox + x, oy + y, row[x]); });
      return this;
    }
    outline(c = 'f') {
      const src = this.d.slice(), at = (x, y) => (x >= 0 && y >= 0 && x < this.w && y < this.h ? src[y * this.w + x] : '.');
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
        if (at(x, y) === '.' && (at(x - 1, y) !== '.' || at(x + 1, y) !== '.' || at(x, y - 1) !== '.' || at(x, y + 1) !== '.')) this.set(x, y, c);
      return this;
    }
    rot90() {
      const g = new Grid(this.h, this.w);
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) g.set(this.h - 1 - y, x, this.get(x, y));
      return g;
    }
    paint(g, ox, oy, swap) {
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        let c = this.d[y * this.w + x];
        if (c === '.') continue;
        if (swap && swap[c]) c = swap[c];
        g.fillStyle = PAL[c] || c; // a swap may give a letter or a colour
        g.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }
  const grid = (rows, w, h) => new Grid(w || Math.max(...rows.map((r) => r.length)), h || rows.length).put(rows);

  /** Sheet = one image, equal cells, an anchor point and named animations. */
  function sheet(grids, opts = {}, swap) {
    const fw = grids[0].w, fh = grids[0].h;
    const [img, g] = canvas(fw * grids.length, fh);
    grids.forEach((gr, i) => gr.paint(g, i * fw, 0, swap));
    return Object.assign({ img, fw, fh, ax: fw >> 1, ay: fh, anims: { idle: { frames: grids.map((_, i) => i), fps: 8 } } }, opts);
  }

  /* ------------------------------- The bears ------------------------------ */
  // Original sprite, split into parts so it can be posed. Faces right.
  const HEAD = [
    '..ff......ff..',
    '.fjjffffffkkf.',
    '.foojkkjjjkjf.',
    '..fjkkkkjjjf..',
    '..fkkkkkjjjf..',
    '..fkkkkkjojf..',
    '..fkkkkkofof..',
    '..fkkkkkooof..',
    '..fkkkjjkkkf..',
  ];
  const TORSO = [
    '..fkkjjoooof..',
    '..fkkjjoooof..',
    '..fkkjjoooof..',
    '...fkjjjoojf..',
    '...fkjjjjjjf..',
  ];
  const ARM = {
    down: { back: ['.fkk', 'fkkk', 'fkkf', '.ff.'], front: ['ff.', 'fjf', 'fjf', 'ff.'], y: 9 },
    up: { back: ['.ff.', 'fkkf', 'fkkk', '.fkk'], front: ['.ff', 'fjf', 'fjf', 'ff.'], y: 6 },
    fwd: { back: ['.fkk', '.fkk', '..ff'], front: ['fff.', 'fjjf', 'fjjf', 'fff.'], y: 9 },
    // Flapping: whole arms, reaching two pixels past the body on each side.
    flapUp: { back: ['.ff..', 'fkkf.', '.fkkf', '..fkk'], front: ['..ff.', '.fjjf', 'fjjf.', 'jjf..'], y: 5, reach: 1 },
    flapOut: { back: ['.ffff', 'fkkkk', '.ffff'], front: ['ffff.', 'jjjjf', 'ffff.'], y: 9, reach: 2 },
    flapDown: { back: ['..fkk', '.fkkf', 'fkkf.', '.ff..'], front: ['jjf..', 'fjjf.', '.fjjf', '..ff.'], y: 10, reach: 1 },
    back: { back: ['.fkk', 'fkkf', 'fkkf', '.ff.'], front: ['f..', 'jf.', 'jf.', 'f..'], y: 9 },
  };
  // Legs always end on the ground line (row 15); the body bobs above them.
  const LEGS = {
    stand: ['...fkjjjjjjf..', '...fkjfffjjf..', '...fff...fff..'],
    // Waddle: both feet stay under the body and lift in turn.
    step: ['...fkjjjjjjf..', '...fkkfffjjf..', '...fff...fff..'],
    liftBack: ['...fkjjjjjjf..', '...ffffffjjf..', '.........fff..'],
    liftFront: ['...fkjjjjjjf..', '...fkkffffff..', '...fff........'],
    tuck: ['...fkjjjjjjf..', '...fffffffff..', '...fff...fff..'], // airborne: short legs, same footprint
  };
  const EYES = {
    open: [[6, 4], [9, 4]],
    wide: [[6, 3], [6, 4], [9, 3], [9, 4]],
    blink: [[5, 4], [6, 4], [9, 4], [10, 4]],
    happy: [[5, 4], [6, 3], [9, 3], [10, 4]],
    hurt: [[5, 3], [6, 4], [5, 5], [10, 3], [9, 4], [10, 5]],
    up: [[6, 3], [9, 3]],
  };
  function bear(pose) {
    const g = new Grid(20, 20), ox = 3, oy = 4;
    const body = pose.body || 0, head = body + (pose.head || 0), arms = body + (pose.arms || 0);
    const back = ARM[pose.back || 'down'], front = ARM[pose.front || 'down'];
    g.put(LEGS[pose.legs || 'stand'], ox, oy + 13 + Math.min(0, body + 1)); // feet leave the ground on big hops
    g.put(TORSO, ox, oy + 9 + body);
    g.put(back.back, ox - (back.reach || 0), oy + back.y + arms);
    g.put(front.front, ox + 11, oy + front.y + arms);
    g.put(HEAD, ox, oy + head);
    for (const [x, y] of EYES[pose.eyes || 'open']) g.set(ox + x, oy + head + y, 'f');
    if (pose.mouth) { g.set(ox + 9, oy + head + 7, 'M'); g.set(ox + 9, oy + head + 8, 'M'); }
    return g;
  }
  const flip = bear({ legs: 'tuck', front: 'fwd', back: 'back', eyes: 'happy', body: 1 });
  const flips = [flip, flip.rot90(), flip.rot90().rot90(), flip.rot90().rot90().rot90()];
  const BEAR = [
    /* 0 */ bear({}),
    /* 1 */ bear({ head: 1 }),
    /* 2 */ bear({ eyes: 'blink' }),
    /* 3 */ bear({ front: 'up', eyes: 'happy' }),
    /* 4 */ bear({ front: 'up', arms: -1, eyes: 'happy', mouth: true }),
    /* 5 */ bear({ eyes: 'up', head: 0 }),
    /* 6 */ bear({ legs: 'step' }),
    /* 7 */ bear({ legs: 'liftBack', body: -1 }),
    /* 8 */ bear({ legs: 'liftFront', body: -1 }),
    /* 9 */ bear({ legs: 'tuck', body: -1, front: 'up', back: 'down', eyes: 'wide' }),
    /* 10 */ bear({ legs: 'step', body: -1, front: 'flapUp', back: 'flapUp', eyes: 'wide', mouth: true }),
    /* 11-14 */ ...flips,
    /* 15 */ bear({ head: 2, body: 1, arms: 0, eyes: 'blink' }),
    /* 16 */ bear({ legs: 'step', front: 'up', back: 'up', eyes: 'hurt', mouth: true }),
    /* 17 */ bear({ legs: 'step', front: 'up', back: 'up', eyes: 'hurt', mouth: true }).rot90().rot90(),
    /* 18 */ bear({ front: 'up', back: 'up', eyes: 'happy', mouth: true }),
    /* 19 */ bear({ legs: 'tuck', body: -2, front: 'up', back: 'up', arms: -1, eyes: 'happy', mouth: true }),
    /* 20 */ bear({ legs: 'step', body: -1, front: 'flapOut', back: 'flapOut', eyes: 'wide', mouth: true }),
    /* 21 */ bear({ legs: 'step', body: -1, front: 'flapDown', back: 'flapDown', eyes: 'wide', mouth: true }),
    // Bear Force: a paw held out, straining a little.
    /* 22 */ bear({ legs: 'step', front: 'fwd', back: 'back' }),
    /* 23 */ bear({ legs: 'step', front: 'fwd', back: 'back', arms: -1, eyes: 'up' }),
  ];
  const BEAR_ANIMS = {
    idle: { frames: [0, 0, 1, 1, 0, 0, 1, 1, 0, 2, 1, 1, 0, 0, 1, 1, 5, 5, 1, 1], fps: 3.4 },
    wave: { frames: [3, 4], fps: 5 },
    run: { frames: [6, 7, 6, 8], fps: 11 },
    jump: { frames: [9], fps: 1 },
    fall: { frames: [10, 20, 21, 20], fps: 15 },
    flip: { frames: [11, 12, 13, 14], fps: 12 },
    swim: { frames: [20, 21, 20, 10], fps: 5 },
    land: { frames: [15], fps: 1 },
    hurt: { frames: [16], fps: 1 },
    die: { frames: [16, 16, 17], fps: 5, once: true },
    cheer: { frames: [18, 19, 19, 18], fps: 7 },
    push: { frames: [22, 23], fps: 5 },
  };
  // The lighter browns of the original spritesheets.
  const FUR = { k: '#734a21', j: '#8c6339', o: '#a57b52' };
  // Peppermint is the same bear in the original's own white palette.
  const POLAR = { k: 'l', j: 'm', o: 'r' };

  /* -------------------------------- Enemies ------------------------------- */
  /* The slime keeps the round orange grinning face of the original's ground
   * enemy, with a slimy flat base and a leaf so it squashes convincingly. */
  function slime(w, h, opts = {}) {
    const g = new Grid(24, 22), cx = 12, base = 21;
    const rx = w / 2, top = base - h;
    for (let y = 0; y < h; y++) {
      const v = (y + 0.5) / h;
      const half = v < 0.62 ? rx * Math.sqrt(1 - Math.pow((0.62 - v) / 0.62, 2)) : rx * (1 - 0.1 * Math.pow((v - 0.62) / 0.38, 2));
      const n = Math.round(half);
      for (let x = -n; x < n; x++) {
        const u = x / rx;
        let c = 'A';
        if (u + v * 0.9 > 1.05 || v > 0.86) c = 'B';
        else if (u * 0.8 + v < 0.02 && v > 0.12) c = 'E';
        g.set(cx + x, top + y, c);
      }
    }
    g.outline();
    if (opts.flat) { g.put(['f.f..f.f', '.f....f.'], 8, base - 4); return g; }
    const fy = top + Math.round(h * 0.42);
    g.put(['ff..ff', 'ff..ff'], cx - 1, fy); // eyes look the way it walks
    g.put(opts.gulp ? ['ffff', '.QQ.'] : ['f....f', '.ffff.'], cx - (opts.gulp ? 0 : 1), fy + 3);
    g.put(['.3a.33.', '..3a3..', '...a...'], cx - 4, top - 3);
    g.put(['H', 'H'], cx - Math.round(rx * 0.55), top + 3);
    return g;
  }
  const CAP = [
    '.....ffffff.....',
    '...ffRRrrRRff...',
    '..fRRRRrrRRRRf..',
    '.fRrrRRRRRRrrRf.',
    '.fRrrRRRRRRrrRf.',
    'fRRRRRRrrRRRRRRf',
    'fQRRRRRrrRRRRRQf',
    'fQQQRRRRRRRRQQQf',
    '.ffQQQQQQQQQQff.',
    '...ffffffffff...',
  ];
  const STALK = ['...fccCCCCCCf...', '...fcCCfCCfCf...', '...fcCCfCCfCf...', '...fcCCCCCCCf...', '...fccCCffCCf...', '....fccCCCCf....'];
  function mushroom(feet, bob, lean = 0) {
    const g = new Grid(20, 22);
    g.put(feet, 2, 19);
    g.put(STALK, 2, 14 + bob);
    g.put(CAP, 2 + lean, 5 + bob);
    return g;
  }
  const SHOE = {
    a: ['...fDDf..fDDf...', '...fDDDf.fDDDf..', '...fffff.fffff..'],
    b: ['....fDDfDDf.....', '....fDDDfDDDf...', '....fffffffff...'],
    c: ['..fDDf...fDDf...', '..fDDDf...fDDDf.', '..fffff...fffff.'],
  };
  const flatMushroom = new Grid(20, 22).put([
    '....ffffffffff....', '.ffRRrrRRRRrrRRff.', 'fQRRRRRrrRRRRRRRQf', '.fffQQQQQQQQQQfff.', '..fccCCCCCCCCCCf..', '...ffffffffffff...',
  ], 1, 16);

  const BEE_BODY = [
    '.....ffffffff...',
    '...ffYYffYYYff..',
    '..fYYYffYYYYYYf.',
    'fffYYffYYffYfYYf',
    '.ffOYffYYffYfYPf',
    '..fOOffOYffYYYf.',
    '...ffOffOOffff..',
    '.....ffffff.....',
  ];
  const WINGS = [
    ['...ffff.fff.....', '..fWWWffWWWf....', '..fWWWWfWWWf....', '...fWWWfWWf.....', '....fwwfwf......'],
    ['................', '................', '.fffff..ffff....', 'fWWWWWffWWWWf...', '.ffwwwwfwwff....'],
  ];
  const bee = (wing, dy) => new Grid(20, 20).put(WINGS[wing], 2, 3 + dy).put(BEE_BODY, 2, 8 + dy);

  /* ------------------------------- Pickups -------------------------------- */
  const POT = [
    '...ffffffffff...',
    '..fHHYYYYYYOOf..',
    '..fYYYYYYYYOOf..',
    '...ffYfYYfYff...',
    '...fDYDYYDYDf...',
    '..fGGYGYYGGGDf..',
    '.fGHGGGYYGGGGDf.',
    '.fGHGGGGYGGGGDf.',
    '.fGHGGGGGGGGDDf.',
    '.fGGGGGGGGGGDDf.',
    '.fGGGGGGGGGDDDf.',
    '..fGGGGGGGDDDf..',
    '...fDDDDDDDDf...',
    '....ffffffff....',
  ];
  const HEART = [
    '..fff...fff..', '.fRRRf.fRRRf.', 'fRPPRRfRRRRQf', 'fRPRRRRRRRRQf', 'fRRRRRRRRRRQf', 'fRRRRRRRRRQQf', '.fRRRRRRRQQf.', '..fRRRRRQQf..', '...fRRRQQf...', '....fRQQf....', '.....fQf.....', '......f......',
  ];
  const HEART_EMPTY = { R: '1', P: 'r', Q: 'w' }; // the original's pale blue empties

  /* -------------------------------- Scenery ------------------------------- */
  /** Round outlined canopy with the original's zig-zag shade bands. */
  function foliage(g, blobs, y0, y1, seed) {
    const inside = (x, y) => blobs.some(([cx, cy, rx, ry]) => {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      return dx * dx + dy * dy < 1;
    });
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!inside(x, y)) continue;
      const zig = [0, 1, 2, 2, 1, 0, 0, 1][(x + seed) & 7];
      const lean = (x - g.w / 2) * 0.12;
      const v = (y + zig + lean - y0) / (y1 - y0);
      let c = v < 0.56 ? '3' : v < 0.83 ? 'a' : '7';
      if (c === '3' && hash(x + seed * 31, y) > 0.965) c = 'a';
      g.set(x, y, c);
    }
    return g.outline('2');
  }
  function tree(big) {
    const w = big ? 48 : 36, h = big ? 60 : 44;
    const canopy = new Grid(w, h), trunk = new Grid(w, h);
    const cx = w / 2, ch = big ? 40 : 30;
    foliage(canopy, big
      ? [[cx, 17, 15, 15], [cx - 11, 25, 11, 13], [cx + 11, 24, 11, 14], [cx, 28, 18, 11]]
      : [[cx, 14, 13, 13], [cx - 6, 18, 10, 11], [cx + 6, 17, 10, 12]], 1, ch, big ? 3 : 0);
    const tw = big ? 9 : 7, tx = Math.round(cx - tw / 2);
    for (let y = ch - 3; y < h; y++) for (let x = 0; x < tw; x++) {
      const flare = y > h - 3 ? 1 : 0;
      const c = x < 2 ? 'p' : x > tw - 3 ? 'v' : (y * 3 + x) % 7 === 0 ? 'v' : 'h';
      trunk.set(tx + x, y, y < ch + 1 ? 'v' : c);
      if (flare) { trunk.set(tx - 1, y, 'h'); trunk.set(tx + tw, y, 'v'); }
    }
    trunk.outline('2');
    return { canopy, trunk };
  }
  const bush = () => foliage(new Grid(26, 15), [[8, 10, 7, 7], [17, 9, 8, 8], [13, 12, 11, 6]], 1, 15, 2);
  const FLOWER = [
    '...22....22....', '..2rr2..2rr22..', '.2rrrr22rYYrr2.', '.2rYYr22rYYrr2.', '..2YY22r2rr22..', '..2rr2.2.2r2...', '...22...2t2....', '...2t2..2t2.22.', '.222t2.2t2.2t2.', '2tt2t22t222tt2.', '.2tt2tt22tt22..', '..2tttt2ttt2...', '..2at2tta2t2...',
  ];
  const TULIP = [
    '.f.f.f....', '.fPfPf....', '.fPPRf.f.f', '.fPRRf.fHf', '..fRf..fYf', '...t...f.f', '.t.t.t..t.', '..tt.t.t..', '...ta..t..', '...a.at...',
  ];
  const TOADSTOOL = ['...ffff....', '..fccccf...', '.fcCcccDf..', '.fccccDDf..', '..ffffff.f.', '...fCcf.fcf', '...fCcffcDf', '...fCcf.fCf'];
  const TUFT = ['3....3...3', '3.3..3.3.3', 'a33.3a.3a3', 'aa3a3aa3aa'];
  const ROCK = ['..ffff...', '.fcCCcf..', 'fcCcccDf.', 'fccccDDff', 'fDDDDDDDf'];
  const FENCE = [
    '..ff......ff....', '.fpff....fpff...', '.fphf....fphf...', '2fphf2222fphf222', 'hhphhhhhhhphhhhh', '2fphf2222fphf222', '.fphf....fphf...', 'vvphvvvvvvphvvvv', '2fphf2222fphf222', '.fphf....fphf...',
  ];
  const SIGN = [
    '.ffffffffffffff.', 'fpppppppppppppDf', 'fphhhhhhhhhhhhDf', 'fphhhhhhhhhhhhDf', 'fphhhhhhhhhhhhDf', 'fphhhhhhhhhhhhDf', 'fpDDDDDDDDDDDDDf', '.ffffffffffffff.', '......fhvf......', '......fhvf......', '......fhvf......', '......fhvf......', '......fhvf......', '......fhvf......',
  ];
  const GOAL = [
    '..............ff......', '.fffffffffffffphf.....', 'fpppppppppppppphhf....', 'fphhRhhRhhhhhhhhhhf...', 'fphRRRRRhhhffhhhhhhf..', 'fphRRRRRhhhhfffhhhDDf.', 'fphhRRRhhhhffhhhhDDf..', 'fphhhRhhhhhhhhhhDDf...', 'fDDDDDDDDDDDDDDDDf....', '.fffffffffffffDDf.....', '.......fphvf..ff......', '.......fphvf..........', '.......fphvf..........', '.......fphvf..........', '.......fphvf..........', '.......fphvf..........', '.......fphvf..........', '.......fphvf..........', '.......fphvf..........', '......ffphvff.........',
  ];
  const BUTTERFLY = [['PP...PP', 'PrPfPrP', '.PPfPP.', '.P.f.P.'], ['..P.P..', '..PfP..', '..PfP..', '...f...']];

  function flag(frame) { // yellow pennant, as in the original
    const g = new Grid(22, 14);
    for (let x = 0; x < 16; x++) {
      const half = 5.4 * (1 - x / 17), wave = Math.sin(x * 0.55 - (frame * Math.PI) / 2) * (x / 13);
      for (let y = -Math.round(half); y <= Math.round(half); y++) g.set(2 + x, Math.round(6.5 + wave) + y, x < 3 ? 'O' : (y > half * 0.3 ? 'O' : y < -half * 0.5 && x < 9 ? 'H' : 'Y'));
    }
    return g.outline();
  }
  function platform() {
    const g = new Grid(48, 14);
    for (let x = 1; x < 47; x++) {
      const seam = x % 12 === 0;
      for (let y = 1; y < 8; y++) g.set(x, y, seam ? 'v' : y === 1 ? 'E' : y < 5 ? 'p' : y < 7 ? 'h' : 'v');
      if (!seam && hash(x, 9) > 0.8) g.set(x, 3, 'h');
    }
    g.put(['3aa333333aa333333aa333333aa333333aa333333aa333', 'a..aa33a...a3aa...aa3.a..aa33.a...a3aa...aa3.a'], 1, 1);
    g.outline('2');
    for (const x of [5, 6, 24, 41, 42]) for (let y = 9; y < 9 + (x % 4) + 2; y++) g.set(x, y, y % 2 ? 'a' : '3');
    return g;
  }
  function plank() { // 3 cells: left end, middle, right end
    const cells = [0, 1, 2].map((k) => {
      const g = new Grid(16, 10);
      for (let x = 0; x < 16; x++) {
        g.set(x, 0, '2'); g.set(x, 6, '2');
        for (let y = 1; y < 6; y++) g.set(x, y, x % 8 === 7 ? 'v' : y === 1 ? 'E' : y < 4 ? 'p' : 'h');
      }
      if (k === 0) { for (let y = 0; y < 7; y++) g.set(0, y, y === 0 || y === 6 ? '.' : '2'); g.put(['2vh2', '2vh2', '.22.'], 2, 7); }
      if (k === 2) { for (let y = 0; y < 7; y++) g.set(15, y, y === 0 || y === 6 ? '.' : '2'); g.put(['2vh2', '2vh2', '.22.'], 10, 7); }
      return g;
    });
    return cells;
  }
  function bubble() { // thought bubble with Peppermint inside
    const g = new Grid(30, 28);
    for (let y = 0; y < 21; y++) for (let x = 0; x < 28; x++) {
      const dx = (x - 13.5) / 13.6, dy = (y - 10) / 10.4;
      if (Math.pow(Math.abs(dx), 2.6) + Math.pow(Math.abs(dy), 2.6) < 1) g.set(1 + x, 1 + y, y > 17 ? 'W' : 'r');
    }
    g.put(['.rr.', 'rrrr', '.rr.'], 7, 22).put(['rr'], 5, 26);
    g.outline();
    const head = grid(HEAD);
    for (const [x, y] of EYES.happy) head.set(x, y, 'f');
    for (let y = 0; y < 9; y++) for (let x = 0; x < 14; x++) {
      const c = head.get(13 - x, y); // she looks back at him
      if (c !== '.') g.set(5 + x, 7 + y, POLAR[c] || c);
    }
    for (let x = 7; x < 17; x++) if (g.get(x, 16) === 'r') g.set(x, 16, 'f');
    g.put(['P.P', 'PPP', '.P.'], 21, 6);
    return g;
  }

  /* -------------------------------- Terrain ------------------------------- */
  // Rows 28-35 of the original art: outline, light grass, scallops, dashes.
  const GRASS = ['2222222222222222', '3333333333333333', '3aa333333aa33333', 'aaaa3333aaaa3333', 'aaaaa33aaaaaa33a', 'aaaaaaaaaaaaaaaa', 'a22aa22aa22aa22a', '2hh22hh22hh22hh2'];
  const EARTH = [
    'pppppppppppppppp', 'ppprrpphpppvvvpp', 'ppprrpppppphhhpp', 'ppphhprrrpphhhpp', 'vppppprrrppppppv', 'hppppprrrpppppph', 'ppphpphhhppphppp', 'pppppppppppppppp',
    'pprrrpppvvpppppp', 'pprrrppphhpprrpp', 'pprrrppppppprrpp', 'pphhhpphpppphhpp', 'pppppppppppppppp', 'pvvpppprrpppvvvp', 'phhpppprrppphhhp', 'pppphpphhppppppp',
  ];
  const CAVE = ['xxxxxxxyxxxxxxxy', 'xxxxxxxyxxxxxxxy', 'xzxxxxxyxxxxxzxy', 'yyyyyyyyyyyyyyyy', 'xxxyxxxxxxxyxxxx', 'xxxyxxzxxxxyxxxx', 'xxxyxxxxxxxyxxxx', 'yyyyyyyyyyyyyyyy'];
  const DEEP = { p: '#dc9430', r: '#f0dcae', h: '#ab6733', v: '#874429' }; // lower strata, calmer contrast
  const CAVE_PAL = { x: '#5f5140', y: '#4b3f33', z: '#6f5f4a' };
  const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  const RGB = {};
  for (const k in PAL) RGB[k] = rgb(PAL[k]);
  for (const k in DEEP) RGB['deep' + k] = rgb(DEEP[k]);
  for (const k in CAVE_PAL) RGB['cave' + k] = rgb(CAVE_PAL[k]);

  /** Bakes the whole map into wide strips. Each solid pixel asks how far it is
   *  from open air and takes that depth from the original grass profile. */
  const mix = (a, b, u) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
  /** Colour table for a biome: terrain letters plus calmer 'deep' versions. */
  function terrainRgb(biome) {
    const b = (PBA.BIOMES || {})[biome] || {}, t = Object.assign({}, RGB);
    if (!b.terrain || !Object.keys(b.terrain).length) return t;
    for (const k in b.terrain) t[k] = rgb(b.terrain[k]);
    for (const k of ['p', 'r', 'h', 'v']) t['deep' + k] = mix(mix(t[k], t.p, 0.25), t[2], 0.1);
    return t;
  }

  function bakeTerrain(level, plankCells, from = 0, to = level.pxW) {
    const RGB = terrainRgb(level.biome), biome = PBA.BIOMES[level.biome] || {};
    const T = PBA.TILE, S = PBA.TILES, CHUNK = 32 * T, chunks = [];
    const open = (tx, ty) => { const t = level.get(tx, ty); return t !== S.SOLID && !(ty >= level.h); };
    for (let cx = Math.floor(from / CHUNK) * CHUNK; cx < to; cx += CHUNK) {
      const w = Math.min(CHUNK, level.pxW - cx), [c, g] = canvas(w, level.pxH);
      const img = g.createImageData(w, level.pxH), d = img.data;
      const put = (x, y, col) => { const i = (y * w + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; };
      for (let ty = 0; ty < level.h; ty++) for (let lx = 0; lx < w; lx += T) {
        const tx = (cx + lx) / T, t = level.get(tx, ty);
        if (t === S.CAVE) {
          for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
            // The rock face darkens under the ceiling for a little depth.
            const shade = level.solid(tx, ty - 1) && y < 5 ? 'y' : CAVE[y & 7][x];
            put(lx + x, ty * T + y, RGB['cave' + shade]);
          }
        }
        if (t === S.SAND) { // quicksand: rippled, darker than the ground
          for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const v = Math.sin((cx + lx + x) * 0.2 + Math.sin((ty * T + y) * 0.5) * 2) + ((x + y) & 1) * 0.3; put(lx + x, ty * T + y, v > 0.9 ? RGB.p : v < -0.6 ? RGB.v : RGB.h); }
        }
        if (t !== S.SOLID) continue;
        const N = open(tx, ty - 1), E = open(tx + 1, ty), So = open(tx, ty + 1), W = open(tx - 1, ty);
        const NW = open(tx - 1, ty - 1), NE = open(tx + 1, ty - 1), SW = open(tx - 1, ty + 1), SE = open(tx + 1, ty + 1);
        let above = 0; // solid tiles overhead, for the colour of the strata
        while (above < 5 && level.get(tx, ty - 1 - above) === S.SOLID) above++;
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
          const wx = cx + lx + x, wy = ty * T + y, e = T - 1 - x, s = T - 1 - y;
          let depth = 99, along = wx;
          if (N && y < depth) { depth = y; along = wx; }
          if (W && x < depth) { depth = x; along = wy; }
          if (E && e < depth) { depth = e; along = wy; }
          if (So && s < depth) { depth = s; along = wx; }
          // Inner corners: the grass turns around the diagonal neighbour.
          if (NW && !N && !W && Math.max(x, y) < depth) { depth = Math.max(x, y); along = x > y ? wy : wx; }
          if (NE && !N && !E && Math.max(e, y) < depth) { depth = Math.max(e, y); along = e > y ? wy : wx; }
          if (SW && !So && !W && Math.max(x, s) < depth) { depth = Math.max(x, s); along = x > s ? wy : wx; }
          if (SE && !So && !E && Math.max(e, s) < depth) { depth = Math.max(e, s); along = e > s ? wy : wx; }
          // Outer corners lose one pixel, like the original's rounded ledges.
          if ((N && W && x + y === 0) || (N && E && e + y === 0) || (So && W && x + s === 0) || (So && E && e + s === 0)) continue;
          if ((N && W && x + y === 1) || (N && E && e + y === 1) || (So && W && x + s === 1) || (So && E && e + s === 1)) depth = 0;
          const deep = above * T + y > 54 + [0, 1, 2, 3, 3, 4, 3, 2, 2, 1, 0, 0, 1, 1, 1, 0][wx & 15] ? 'deep' : '';
          let col = biome.blocks ? masonry(biome, RGB, wx, wy, N ? y : 99, depth) : RGB[depth < 8 ? GRASS[depth][along & 15] : deep + EARTH[(wy + 8) & 15][wx & 15]];
          // Slippery ground wears a pale glaze with hard glints.
          if (level.slippery && N && y > 0 && y < 6) col = y < 3 && (wx + y * 2) % 23 < 5 ? [255, 255, 255] : y < 4 ? mix(RGB[3], [150, 215, 245], 0.35) : col;
          put(lx + x, wy, col);
        }
      }
      g.putImageData(img, 0, 0);
      for (let ty = 0; ty < level.h; ty++) for (let lx = 0; lx < w; lx += T) {
        const tx = (cx + lx) / T;
        if (level.get(tx, ty) === S.SPIKE) {
          PBA.SPIKES[level.spikeDir(tx, ty)].paint(g, lx, ty * T);
          if (level.loneSpike && level.loneSpike(tx, ty)) { // nothing to grow from: they sit on an iron bar
            const l = level.loneSpike(tx - 1, ty) ? 0 : 1, r = level.loneSpike(tx + 1, ty) ? 0 : 1, y = (ty + 1) * T - 1, bar = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(lx + a, y + b, c, d); };
            bar(0, 0, T, 5, '#0b0704'); bar(l, 1, T - l - r, 3, '#6b6880'); bar(l, 1, T - l - r, 1, '#a5a2b8'); bar(7, 2, 2, 1, '#0b0704');
          }
        }
        if (level.get(tx, ty) !== S.PLANK) continue;
        const l = level.get(tx - 1, ty) !== S.PLANK && !level.solid(tx - 1, ty), r = level.get(tx + 1, ty) !== S.PLANK && !level.solid(tx + 1, ty);
        plankCells[l ? 0 : r ? 2 : 1].paint(g, lx, ty * T);
      }
      chunks.push({ x: cx, img: c });
    }
    return chunks;
  }
  /** Dressed stone for pyramids, castles and space stations. `top` is the depth
   *  below an open surface, `depth` below any open side. */
  function masonry(biome, C, wx, wy, top, depth) {
    if (depth === 0) return C[2];
    if (top < 3) return C[3];
    if (top === 3 || (top === 4 && (wx >> 1) % 4)) return C.a;
    const row = wy >> 4, x = (wx + (row & 1) * 16) & 31, y = wy & 15, id = hash(((wx + (row & 1) * 16) >> 5) + 7, row);
    if (y === 15 || x === 31) return C.v;
    if (y === 0 || x === 0) return C.r;
    if (biome.panels) { // riveted plates with a status light here and there
      if ((x === 3 || x === 27) && (y === 3 || y === 11)) return C.v;
      if (id > 0.8 && y > 5 && y < 9 && x > 8 && x < 22) return x % 4 === 0 ? C.v : x < 8 + (id - 0.8) * 70 ? C[3] : C.a;
      return y > 12 || x > 28 ? C.h : C.p;
    }
    if (biome.glyphs && id > 0.72) { // carved signs: an eye, a bird, water, a sun
      const sign = [['.####.', '#.##.#', '.####.', '..#...'], ['.##...', '.###..', '..####', '..#.#.'], ['#.#.#.', '.#.#.#', '#.#.#.', '.#.#.#'], ['..##..', '.####.', '.####.', '..##..']][Math.floor(id * 97) & 3];
      const gx = (x - 9) >> 1, gy = (y - 4) >> 1;
      if (gx >= 0 && gy >= 0 && gy < 4 && sign[gy][gx] === '#') return C.v;
    }
    if (y > 12 || x > 28) return C.h;
    return hash(wx >> 1, wy >> 1) > 0.93 ? C.h : hash(wx, wy >> 1) > 0.985 ? C.r : C.p;
  }

  /** The rock wall behind underground stretches of outdoor levels. Cave biomes
   *  already have a wall of their own in the distance. */
  function bakeBack(level) {
    const biome = PBA.BIOMES[level.biome], T = PBA.TILE, CHUNK = 32 * T, out = [];
    if (biome.cave || !level.back.some((v) => v)) return out;
    const [base, seam, light] = biome.rock.map(rgb), dark = mix(seam, [10, 6, 14], 0.45), back = (x, y) => x >= 0 && y >= 0 && x < level.w && y < level.h && level.back[y * level.w + x];
    for (let cx = 0; cx < level.pxW; cx += CHUNK) {
      const w = Math.min(CHUNK, level.pxW - cx), [c, g] = canvas(w, level.pxH), img = g.createImageData(w, level.pxH), d = img.data;
      let any = false;
      for (let ty = 0; ty < level.h; ty++) for (let tx = cx / T; tx < (cx + w) / T; tx++) {
        if (!back(tx, ty) || level.solid(tx, ty)) continue;
        any = true;
        const shade = level.solid(tx, ty - 1), l = level.solid(tx - 1, ty), rr = level.solid(tx + 1, ty);
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
          const wx = tx * T + x, wy = ty * T + y, row = wy >> 3, bx = (wx + (row & 1) * 8) & 15;
          const near = Math.min(shade ? y : 99, l ? x : 99, rr ? 15 - x : 99);
          const col = near < 4 || (near < 7 && (wx + wy) & 1) ? dark : (wy & 7) === 7 || bx === 15 ? seam : hash(wx >> 1, wy >> 1) > 0.96 ? light : base;
          const i = (wy * w + wx - cx) * 4;
          d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
        }
      }
      if (!any) continue;
      g.putImageData(img, 0, 0);
      out.push({ x: cx, img: c });
    }
    return out;
  }
  /** The false wall over a secret: the same terrain baked as if the cave were
   *  solid, so it blends in perfectly, plus a few telltale cracks. The margin
   *  covers the grass that lines the inside of the cave. */
  function bakeCurtain(level, s, planks) {
    const M = 8, S = PBA.TILES, [c, g] = canvas(s.w + M, s.h + M * 2);
    const filled = { biome: level.biome, w: level.w, h: level.h, pxW: level.pxW, pxH: level.pxH, get: (x, y) => { const t = level.get(x, y); return t === S.CAVE ? S.SOLID : t; } };
    filled.solid = (x, y) => filled.get(x, y) === S.SOLID;
    filled.spikeDir = (x, y) => level.spikeDir(x, y);
    for (const k of bakeTerrain(filled, planks, s.x, s.x + s.w + M)) g.drawImage(k.img, k.x - s.x, M - s.y);
    grid(['..2....', '..22...', '...2.2.', '..222..', '.2..2..', '....22.', '.....2.']).paint(g, 9, M + s.h - 22);
    return { img: c, y: s.y - M };
  }

  PBA.buildSprites = function () {
    const S = {};
    S.bear = sheet(BEAR, { ax: 10, ay: 20, anims: BEAR_ANIMS }, FUR);
    S.bearRim = sheet(BEAR.map((b) => {
      const g = new Grid(b.w + 2, b.h + 2), on = (x, y) => { const c = x >= 0 && y >= 0 && x < b.w && y < b.h && b.get(x, y); return c && c !== '.'; };
      for (let y = -1; y <= b.h; y++) for (let x = -1; x <= b.w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.set(x + 1, y + 1, 'p');
      return g;
    }), { ax: 11, ay: 21 });
    S.peppermint = sheet(BEAR, { ax: 10, ay: 20, anims: BEAR_ANIMS }, POLAR);
    S.slime = sheet([slime(16, 13), slime(18, 11), slime(19, 10), slime(17, 12), slime(14, 15, { gulp: true }), slime(15, 14), slime(21, 5, { flat: true })],
      { ax: 12, ay: 22, anims: { walk: { frames: [0, 1, 2, 3, 4, 5], fps: 6 / ((Math.PI * 2) / 6) }, squashed: { frames: [6], fps: 1 } } });
    S.mushroom = sheet([mushroom(SHOE.c, 0), mushroom(SHOE.a, -1, 1), mushroom(SHOE.b, -1), mushroom(SHOE.a, 0, -1), flatMushroom],
      { ax: 10, ay: 22, anims: { walk: { frames: [0, 1, 2, 3], fps: 8 }, squashed: { frames: [4], fps: 1 } } });
    S.bee = sheet([bee(0, 0), bee(1, 0), bee(0, 1), bee(1, 1)], { ax: 10, ay: 17, anims: { walk: { frames: [0, 1, 0, 1, 2, 3, 2, 3], fps: 22 }, squashed: { frames: [1], fps: 1 } } });
    S.pot = sheet([grid(POT)]);
    S.heart = sheet([grid(HEART)], { ax: 0, ay: 0 });
    S.heartEmpty = sheet([grid(HEART)], { ax: 0, ay: 0 }, HEART_EMPTY);
    S.flag = sheet([0, 1, 2, 3].map(flag), { ax: 1, ay: 7, anims: { idle: { frames: [0, 1, 2, 3], fps: 7 } } });
    S.sign = sheet([grid(SIGN)]);
    S.goal = sheet([grid(GOAL)]);
    S.platform = sheet([platform()], { ax: 0, ay: 0 });
    S.bubble = sheet([bubble()], { ax: 6, ay: 28 });
    S.butterfly = sheet(BUTTERFLY.map((r) => grid(r)), { ax: 3, ay: 2, anims: { idle: { frames: [0, 1], fps: 8 } } });
    for (const [name, big] of [['tree', false], ['bigtree', true]]) {
      const t = tree(big);
      S[name] = sheet([t.canopy]);
      S[name + 'Trunk'] = sheet([t.trunk]);
    }
    S.bush = sheet([bush()]);
    S.flower = sheet([grid(FLOWER)]);
    S.tulip = sheet([grid(TULIP)]);
    S.toadstool = sheet([grid(TOADSTOOL)]);
    S.tuft = sheet([grid(TUFT)]);
    S.caverock = sheet([grid(ROCK)]);
    S.fence = sheet([grid(FENCE)]);
    S.planks = plank();
    const recolour = (name, from, swap) => { S[name] = sheet([from], {}, swap); };
    const orange = { 3: '#f2a640', a: '#dd7a30', 7: '#a8482e', 2: '#3a1420' };
    for (const [name, big] of [['orange', false], ['bigorange', true]]) {
      const t = tree(big);
      recolour(name, t.canopy, orange);
      recolour(name + 'Trunk', t.trunk, { p: '#d99ac8', h: '#a3648f', v: '#7a4570', 2: '#3a1420' });
    }
    recolour('orangebush', bush(), orange);
    recolour('snowbush', bush(), { 3: '#f8fcff', a: '#cfe6f4', 7: '#93bddb', 2: '#1c2c44' });
    recolour('duskflower', grid(FLOWER), { r: '#ffe3f4', t: '#c0504a', a: '#8f3040' });
    recolour('tuftdusk', grid(TUFT), { 3: '#f2a03e', a: '#bb3448' });
    recolour('snowtuft', grid(TUFT), { 3: '#f6fcff', a: '#b6dcf0' });
    Object.assign(S, PBA.buildCreatures(), PBA.buildMonsters(), PBA.buildProps());
    return S;
  };
  Object.assign(PBA, { makeCanvas: canvas, hash, Grid, grid, sheet, bakeTerrain, bakeBack, bakeCurtain, hexToRgb: rgb });
})(window);
