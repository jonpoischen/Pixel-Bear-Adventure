/* Bear Force puzzles, as building blocks for the level files.
 *
 *   b.pz('weight')            a stretch of ground with one puzzle and its gate
 *   b.pz('foe', 'crack')      two in a row
 *   b.vault('target')         a sealed floor across a tower, on the way up
 *   b.cellarVault('gem')      the same on the way down
 *   b.lock('rune', dx, n)     a puzzle on ground that is already there
 *
 * Each kind is laid out in its own columns, 0 at the way in, and may be built
 * mirrored. A gate always takes the last three: a pillar too high to jump with
 * a door (or a cracked wall) in it. Every puzzle also notes down where it is,
 * so that the test player can walk up to it and prove that it can be solved. */
(function (root) {
  'use strict';
  const PBA = root.PBA, T = PBA.TILE, { SOLID, EMPTY, SPIKE } = PBA.TILES;
  const B = PBA.LevelBuilder.prototype;
  let circuit = 0;

  /* What each world has on offer when a puzzle needs a foe. */
  const FOES = { woods: 'slime', mossy: 'slime', beach: 'crab', tidecave: 'crab', sunset: 'crab', dusk: 'hedgehog', crystal: 'hedgehog', snow: 'penguin', icecave: 'penguin', aurora: 'penguin', desert: 'scorpion', pyramid: 'mummy', grave: 'skeleton', castle: 'skeleton', space: 'alien', station: 'alien' };
  const HEAVY_FOE = { dusk: 'mushroom', crystal: 'mushroom', desert: 'slime', snow: 'slime', icecave: 'slime', aurora: 'slime', space: 'slime', station: 'slime', castle: 'slime', grave: 'slime' }; // calmer ones, to carry

  /** Local columns to the map. */
  class Plot {
    constructor(b, x0, n, row, top, dir) { Object.assign(this, { b, x0, n, row, top, dir, L: b.level, id: ++circuit, id2: ++circuit, g: n - 3 }); this.foe = FOES[b.level.biome] || 'slime'; this.calm = HEAVY_FOE[b.level.biome] || this.foe; }
    x(dx) { return this.dir > 0 ? this.x0 + dx : this.x0 + this.n - dx; } // a point
    tx(dx, w = 1) { return this.dir > 0 ? this.x0 + dx : this.x0 + this.n - dx - w; } // left column of a block
    px(dx) { return this.x(dx) * T; }
    py(up = 0) { return (this.row - up) * T; }
    block(dx, up, w, h) { this.b.block(this.tx(dx, w), this.row - up, w, h); return this; }
    dig(dx, w, h) { this.b.clear(this.tx(dx, w), this.row, w, h); return this; }
    spikes(dx, w = 1, up = 1) { this.b.fill(this.tx(dx, w), this.row - up, w, 1, SPIKE); return this; }
    shelf(dx, up = 3, w = 3) { this.b.plank(this.tx(Math.round(dx), w), this.row - up, w); return this; }
    crate(dx, up = 0) { this.L.crates.push({ x: this.px(dx), y: this.py(up) }); return this; }
    gem(dx, up, hue) { this.L.crates.push({ x: this.px(dx), y: this.py(up), hue }); return this; }
    socket(dx, up, hue) { this.L.sockets.push({ x: this.px(dx), y: this.py(up), hue, id: this.id }); return this; }
    plate(dx, up = 0, heavy = false, id = this.id) { this.L.plates.push({ x: this.px(dx), y: this.py(up), id, heavy }); return this; }
    target(dx, up) { this.L.targets.push({ x: this.px(dx), y: this.py(up), id: this.id, dir: -this.dir }); return this; }
    rune(dx, up, time, id = this.id) { this.L.runes.push({ x: this.px(dx), y: this.py(up), id, time }); return this; }
    foeAt(type, dx, a, z, more) { const l = Math.min(this.px(a), this.px(z)), r = Math.max(this.px(a), this.px(z)); this.L.enemies.push(Object.assign({ type, walks: true, x: this.px(dx), y: this.py(), min: l, max: r }, more)); return this; }
    /** Pillar over the way out; `crack` puts a cracked wall in it, not a door. */
    gate(need = 1, crack = false, slow = false) {
      const L = this.L, h = this.row - 3 - this.top, x = this.tx(this.g + 1);
      this.b.block(this.tx(this.g, 3), this.top, 3, h);
      if (crack) L.cracks.push({ tx: x, ty: this.row - 3, w: 1, h: 3 }); else L.doors.push({ tx: x, ty: this.row, h: 3, id: this.id, need, slow });
      return this;
    }
    /** A thin wall inside the puzzle, with a door on the second circuit or a crack. */
    inner(dx, crack = false, slow = false) {
      const x = this.tx(dx);
      this.b.block(x, this.top, 1, this.row - 3 - this.top);
      if (crack) this.L.cracks.push({ tx: x, ty: this.row - 3, w: 1, h: 3 }); else this.L.doors.push({ tx: x, ty: this.row, h: 3, id: this.id2, need: 1, slow });
      return this;
    }
    gun(dx, up, every, more) { this.L.enemies.push(Object.assign({ type: 'turret', x: this.px(dx), y: this.py(up), dir: -this.dir, every, phase: 0, speed: 130 }, more)); return this; }
    crusher(dx) { this.L.enemies.push({ type: 'crusher', x: this.px(dx), y: this.py(5.4), drop: 5.3 * T, period: 2.4, phase: 0, again: true }); return this; }
    chasm(dx, w) { this.dig(dx, w, 3); this.b.fill(this.tx(dx, w), this.row + 2, w, 1, SPIKE); return this; }
    span(dx, w) { this.L.doors.push({ tx: this.tx(dx, w), ty: this.row, w, h: 1, id: this.id, need: 1, bridge: true, dir: this.dir }); return this; }
    /** A word of advice, where a kind of puzzle turns up for the first time. */
    sign(dx, kind) {
      if (!this.teach) return this;
      for (const f of this.L.checkpoints) if (Math.abs(f.y - this.py()) < 8 && Math.abs(f.x - this.px(dx)) < T) dx = (f.x - this.px(0)) * this.dir / T + 1.05; // beside the flag, not on it
      this.L.hints.push({ x: this.px(dx), y: this.py(), kind }); return this;
    }
  }

  /* n: columns needed. deep: digs into the ground. flat: no gate, and only on
   * open ground. lay(c, o): build it. How to solve each is in the test tools. */
  const KINDS = {
    /* Something has to stay on the plate. */
    weight: { n: 12, min: 10, lay(c, o) { c.crate(2.5, o.shelf ? 4 : 0).plate(c.g - 2.5).gate(); if (o.shelf) c.shelf(1, 4); } },
    /* No crate in sight. Foes weigh something too, and cannot climb out. */
    foe: { n: 14, deep: 3, lay(c) { c.dig(c.g - 4, 2, 2).plate(c.g - 3, -2).foeAt(c.calm, 4, 1.4, c.g - 4.2, { again: true }).gate(); } },
    /* Two plates, two crates. */
    double: { n: 16, lay(c) { c.crate(2.4).crate(4.6).plate(c.g - 5.4).plate(c.g - 1.8).gate(2); } },
    /* One crate, one foe: use both. */
    pair: { n: 17, deep: 3, lay(c) { c.crate(2.4).dig(c.g - 6, 2, 2).plate(c.g - 5, -2).foeAt(c.calm, 5.6, 3.6, c.g - 6.2, { again: true }).plate(c.g - 1.8).gate(2); } },
    /* Climb the step and throw hard at the bullseye over the door. */
    target: { n: 13, lay(c, o) { c.crate(2).block(4, 2, 2, 2).target(c.g - 0.5, 4.2).gate(); if (o.spikes) c.spikes(7, 2); } },
    /* Two bullseyes, one high and one low. */
    targets: { n: 15, lay(c, o) { c.crate(2).block(4, 2, 2, 2).target(c.g - 0.5, 4.2).target(c.g - 0.5, 1.4).gate(2); if (o.spikes) c.spikes(8, 1); } },
    /* Tap the stone and run: the door does not wait. */
    rune: { n: 14, lay(c, o) { const d = c.g - 1.5; c.rune(1.2, 2.4, (d * T) / 106 + (o.slack || 1.1)).gate(); for (let x = 5; x < c.g - 1; x += 4) c.spikes(x, 1); c.sign(2.4, 'rune'); } },
    /* Only a fully charged throw breaks through. */
    crack: { n: 12, min: 9, lay(c, o) { if (o.by) c.foeAt(c.calm, 4, 1.4, c.g - 0.4, { again: true }); else c.crate(2.5); c.gate(1, true); } },
    /* A plate that puts a bridge under your feet. */
    bridge: { n: 22, deep: 4, flat: true, lay(c) { const w = c.n - 10; c.dig(7, w, 3); c.b.fill(c.tx(7, w), c.row + 2, w, 1, SPIKE); c.L.doors.push({ tx: c.tx(7, w), ty: c.row, w, h: 1, id: c.id, need: 1, bridge: true, dir: c.dir }); c.crate(1.8).plate(5.4); } },
    /* Too wide to jump: throw yourself a stepping stone. */
    stone: { n: 24, deep: 4, flat: true, lay(c) { c.dig(8, 13, 3); c.b.fill(c.tx(8, 13), c.row + 2, 13, 1, SPIKE); c.crate(3.4).crate(5.6); } },
    /* A gem in one place, its socket in another, trouble between. */
    gem: { n: 14, lay(c, o) { const h = c.away.length ? c.away[0].hue : c.id % 3; if (!c.away.length) c.shelf(1.4).gem(2.9, 3, h); c.socket(c.g - 1, 1, h).gate(); c.spikes(5, 1).spikes(c.g - 4, 1); c.sign(0.9, 'gem'); } },
    /* Two gems, two colours. */
    gems: { n: 17, lay(c) { if (!c.away.length) c.shelf(1.4).gem(2.9, 3, 0).gem(5, 0, 1); c.socket(c.g - 3.4, 1, 0).socket(c.g - 1, 1, 1).gate(2); c.spikes(7, 1); c.sign(0.9, 'gem'); } },
    /* Knock out the whole gang. The crate is your bowling ball. */
    bowl: { n: 16, lay(c, o) { const k = o.foes || 2; c.crate(2.4); for (let i = 0; i < k; i++) c.foeAt(o.type || c.foe, c.g - 1.2 - i * 1.7, 6.4, c.g - 0.4, { gang: c.id }); c.gate(); } },
    /* The gun over there is the key. Send it its own shots. */
    mirror: { n: 14, lay(c, o) { c.L.enemies.push({ type: 'turret', x: c.px(c.g - 0.6), y: c.py(0.15), dir: -c.dir, every: o.every || 1.6, phase: 0, speed: 130, gang: c.id }); c.gate(); } },
    /* This plate wants something really heavy. */
    heavy: { n: 15, lay(c) { const x = 5.4; c.L.enemies.push({ type: 'crusher', x: c.px(x), y: c.py(5.4), drop: 5.3 * T, period: 2.4, phase: 0, again: true }); c.plate(c.g - 1.9, 0, true).gate(); } },
    /* The way on is up. One crate is enough for this one... */
    wall: { n: 12, flat: true, lay(c) { c.crate(2.6); c.block(8, 6, c.n - 8, 6); c.rise = 6; } },
    /* ...and this one needs two, one on top of the other. */
    stack: { n: 13, flat: true, lay(c) { c.crate(2.4).crate(4.6); c.block(9, 7, c.n - 9, 7); c.rise = 7; } },

    /* --- The harder ones. --- */
    /* No step to stand on: charge, jump, and let go at the top. */
    skeet: { n: 13, lay(c) { c.crate(2.4).target(c.g - 0.5, 6.4).gate(); } },
    /* Three bullseyes at three heights, one crate. */
    gallery: { n: 14, lay(c) { c.crate(2.4); for (const up of [1.4, 4, 6.5]) c.target(c.g - 0.5, up); c.gate(3); } },
    /* The crack is up there, and so is the way out. */
    loft: { n: 13, lay(c) { const x = c.tx(c.g + 1); c.crate(2.4).block(c.g, 3, 3, 3); c.b.block(c.tx(c.g, 3), c.top, 3, Math.max(0, c.row - 6 - c.top)); c.L.cracks.push({ tx: x, ty: c.row - 6, w: 1, h: 3 }); } },
    /* A letter box full of spikes with a plate at the back of it. */
    mail: { n: 15, lay(c) { c.crate(2.4).block(6, 1, 5, 1).block(6, 5, 5, 2).block(10, 3, 1, 2).spikes(6, 3, 2).plate(9.3, 1).gate(); } },
    /* The weight has to come up here, and it would rather not. */
    haul: { n: 17, lay(c) { c.block(6, 3, 6, 3); c.b.clear(c.tx(8, 2), c.row - 3, 2, 2); c.plate(9, 1).foeAt(c.calm, 3.6, 1.6, 5.4, { again: true }).gate(); } },
    /* One crate, two doors. Take it through with you. */
    airlock: { n: 16, lay(c) { c.crate(2.2).plate(4.8, 0, false, c.id2).inner(7, false, true).plate(c.g - 2.6).gate(); } },
    /* Two plates, one crate, and you. Then be quick. */
    tag: { n: 14, lay(c) { c.crate(2.4).plate(c.g - 5.2).plate(c.g - 1.3).gate(2, false, true); } },
    /* The stone only counts while the plate is down as well. */
    relay: { n: 16, lay(c) { c.rune(1.2, 2.6, ((c.g - 1) * T) / 106 + 0.9).crate(3.2).plate(6).gate(2); c.spikes(8, 1).spikes(c.g - 2, 1); } },
    /* Two stones. The first is still counting when you reach the second. */
    chain: { n: 17, lay(c) { c.rune(1.2, 2.4, ((c.g - 1.5) * T) / 106 + 1.3).rune(c.g - 1.2, 5, 2).gate(2); c.spikes(5, 1).spikes(9, 1); } },
    /* Open, aim, charge, throw: all before the inner door falls shut. */
    snapshot: { n: 15, lay(c) { c.rune(0.9, 2.6, 2.7, c.id2).crate(3).inner(7).target(c.g - 0.5, 1).gate(); } },
    /* Behind the cracked wall is a gem. Its stand is back at the start. */
    safe: { n: 18, lay(c) { const h = c.id % 3; c.crate(3.6).inner(8, true).gem(11.6, 0, h).socket(1.9, 1, h).gate(); c.spikes(5, 1).spikes(10, 1); } },
    /* Three gems, three stands. */
    trio: { n: 22, lay(c) { if (!c.away.length) c.shelf(1.4, 3, 2).shelf(4, 6, 2).gem(5, 6, 0).gem(0.8, 0, 1).shelf(9, 5, 2).gem(10, 5, 2); [0, 1, 2].forEach((h) => c.socket(c.g - 5.6 + h * 2.3, 1, h)); c.gate(3); if (c.away.length) c.spikes(9, 2); } },
    /* They get up again. All of them, in one go. */
    strike: { n: 18, lay(c) { c.crate(2.4); for (let i = 0; i < 3; i++) c.foeAt(c.foe, c.g - 1.2 - i * 1.6, 7.4, c.g - 0.4, { gang: c.id, again: true }); c.gate(); } },
    /* A gun too high to reach. Meet its shot in the air. */
    sniper: { n: 14, lay(c) { c.gun(c.g - 0.6, 4.4, 1.7, { gang: c.id }).gate(); c.spikes(c.g - 4, 2); } },
    /* The bullseye is behind you. The gun is not. */
    behind: { n: 14, lay(c) { c.gun(c.g - 0.6, 3.5, 1.7, { again: true }).target(0.7, 3.95).gate(); } },
    /* No crate, but something much harder is hanging about. */
    ram: { n: 14, lay(c) { c.crusher(5.4).gate(1, true); } },
    /* A bridge that lasts just long enough. */
    dash: { n: 22, deep: 4, flat: true, lay(c) { c.chasm(6, 13).span(6, 13).rune(3.4, 2.6, (16 * T) / 106 + 0.55); } },
    /* The bridge runs on slime. */
    herd: { n: 26, deep: 4, flat: true, lay(c) { c.dig(6, 2, 2).plate(7, -2).foeAt(c.calm, 3, 1.5, 5.4, { again: true }).chasm(10, 12).span(10, 12); } },
  };
  PBA.PUZZLES = KINDS;

  const split = (args) => { const o = args.length && typeof args[args.length - 1] === 'object' ? args.pop() : {}; return [args, o]; };
  /** Build one puzzle on ground that exists. Returns its plot. */
  B.lay = function (kind, x0, n, row, top, dir, o = {}) {
    const k = KINDS[kind];
    if (!k) throw new Error(this.level.id + ': no puzzle called ' + kind);
    if (n < (k.min || k.n)) throw new Error(`${this.level.id}: ${kind} needs ${k.n} columns, has ${n}`);
    const spare = k.flat ? 0 : Math.max(0, n - k.n - 2); // keep it close to its gate
    if (dir > 0) x0 += spare;
    n -= spare;
    const c = new Plot(this, x0, n, row, top, dir);
    c.teach = !!o.sign;
    c.away = kind === 'gem' || kind === 'gems' || kind === 'trio' ? (this.stashed || []).splice(0) : [];
    k.lay(c, o);
    // Several bullseyes on one door carry numbers, and never simply bottom to top.
    const aims = this.level.targets.filter((q) => q.id === c.id), order = { 2: [[2, 1], [1, 2]], 3: [[3, 1, 2], [2, 3, 1], [1, 3, 2], [3, 2, 1], [2, 1, 3]] }[aims.length];
    if (order) aims.forEach((q, i) => (q.order = order[(this.level.id.length + x0 + row) % order.length][i]));
    this.level.puzzles.push({ kind, x0, n, dir, y: row * T, rise: c.rise || 0, o });
    if (!c.away.length) this.mark(c.x(0.7), row, 0.6, { puzzle: this.level.puzzles.length - 1 });
    else c.away.forEach((q, i) => { // fetch them one by one, each to its own stand
      const s = this.level.sockets.find((k) => k.id === c.id && k.hue === q.hue);
      if (!s) throw new Error(this.level.id + ': no stand for gem ' + q.hue);
      this.mark(q.x / T, q.y / T, 1, { fetch: q.i, pin: (c.x(0.7) + i * 0.02) * T }).mark(s.x / T, row, 1, { plug: q.i, pin: (c.x(0.7) + i * 0.02 + 0.01) * T });
    });
    return c;
  };

  const c0 = (k) => k === KINDS.wall || k === KINDS.stack;
  /** On open ground, going right. */
  B.pz = function (...args) {
    const [kinds, o] = split(args), L = this.level;
    kinds.forEach((kind) => {
      const k = KINDS[kind], n = Math.max(k.n, o.n || 0) + 1, all = n + 1 + (c0(k) ? 0 : 3), row = this.row; // room for a run-up behind the gate
      this.seg(all); this.earth(this.o, all, row);
      for (let i = 0; i < all; i++) L.floors[this.o + i] = row;
      const top = this.roof || Math.max(0, row - (L.gravity < 0.8 ? 17 : 12));
      const c = this.lay(kind, this.o + 1, n, row, top, 1, o); // one column for the flag
      this.row = row - (c.rise || 0);
      if (k.flat && c.rise) for (let i = 9; i < all; i++) L.floors[this.o + i] = this.row;
      this.mark(this.cx - 0.6, this.row, 0.8);
      L.checkpoints.push({ x: (this.cx - 1.7) * T, y: this.row * T, won: true }); // past the gate, so it is never solved twice
      this.at(this.o, this.row, all);
    });
    return this;
  };

  /** A puzzle in a room or on a floor that is already there: `n` columns from
   *  `dx` on, going right, or left when `left` is set. */
  B.lock = function (kind, dx, n, o = {}) {
    const x0 = this.o + dx, row = this.row, L = this.level;
    let top = row - 4;
    while (top > 0 && !L.solid(Math.floor(x0 + (o.left ? 1 : n - 1.5)), top - 1)) top--;
    this.lay(kind, x0, n, row, top, o.left ? -1 : 1, o);
    return this;
  };

  const HIGH = 8; // rows of air in a vault
  /** The room itself: floor at `row`, holes in floor and ceiling at either end. */
  function chamber(b, kinds, o, row, deep, left, up) {
    const L = b.level, W = L.w - 4, hole = L.w > 26 ? 4 : 3, roof = row - HIGH, west = 2, east = L.w - 2 - hole;
    b.block(2, row, W, deep).block(2, roof - 2, W, 2).clear(2, roof, W, HIGH).wall(2, roof, W, HIGH);
    b.clear(left === up ? west : east, row, hole, deep).clear(left === up ? east : west, roof - 2, hole, 2);
    const room = W - hole * 2, x0 = 2 + hole, need = kinds.map((k) => KINDS[k].n), spare = room - need.reduce((n, k) => n + k, 0);
    let x = 0;
    if (spare < 0) throw new Error(`${L.id}: ${kinds} need ${room - spare} columns, have ${room}`);
    
    if (!up) L.checkpoints.push({ x: (left ? x0 - 0.6 : L.w - x0 + 0.6) * T, y: row * T });
    kinds.forEach((kind, i) => { const n = need[i] + Math.floor(spare / kinds.length) + (i ? 0 : spare % kinds.length); b.lay(kind, left ? x0 + x : L.w - x0 - x - n, n, row, roof, left ? 1 : -1, o); x += n; });
    return { hole, roof, x: left ? east : west };
  }
  const thick = (kinds) => Math.max(1, ...kinds.map((k) => KINDS[k].deep || 1)) + 1;
  /** One or more puzzles in a sealed floor right across a tower, climbing: in
   *  by the wall on one side, out through the ceiling on the other. */
  B.vault = function (...args) {
    const [kinds, o] = split(args), L = this.level, deep = thick(kinds), from = this.row;
    const at = this.o + this.n / 2, left = o.from ? o.from === 'L' : at < L.w / 2;
    const goal = left ? 3.5 : L.w - 3.5, legs = Math.max(1, Math.ceil(Math.abs(goal - at) / 5.5)); // ledges to the way in
    for (let i = 1; i <= legs; i++) this.up(3, Math.max(2, Math.min(L.w - 5, Math.round(at + ((goal - at) * i) / legs - 1.5))), 3);
    const row = this.row - deep - 1;
    this.mark(left ? 6.4 : L.w - 6.4, row, 1.4, { land: true });
    const c = chamber(this, kinds, o, row, deep, left, true);
    L.holds.push({ y: (from + 3) * T, top: (c.roof - 1) * T }); // a flood waits outside
    this.at(c.x, row, c.hole).up(3, c.x, c.hole).up(3, c.x, c.hole);
    this.at(left ? L.w - 10 : 7, c.roof - 2, 3).mark(this.o + 1.5, this.row, 1.6, { land: true });
    L.checkpoints.push({ x: (this.o + 1.5) * T, y: this.row * T, won: true }); // up on the roof, where he really comes by
    return this;
  };
  /** The same, going down: drop in on one side, drop out on the other. */
  B.cellarVault = function (...args) {
    const [kinds, o] = split(args), L = this.level, deep = thick(kinds), left = o.from === 'L';
    const row = this.row + (o.dy === undefined ? 5 : o.dy) + 2 + HIGH;
    this.mark(left ? 3.6 : L.w - 3.6, row, 1.4, { land: true });
    const c = chamber(this, kinds, o, row, deep, left, false);
    this.at(c.x, row + deep, c.hole).mark(c.x + c.hole / 2, this.row + 1.6, 1.6);
    return this;
  };
  /** Slip a cellar vault into a finished level: everything below `row` moves
   *  down to make room for it. */
  B.wedge = function (row, ...args) {
    const [kinds, o] = split(args), L = this.level, add = HIGH + 2 + thick(kinds) + (o.air === undefined ? 5 : o.air), W = L.w, cut = row * W, here = this.row;
    for (const k of ['tiles', 'back', 'wet']) { const t = new Uint8Array(L[k].length); t.set(L[k].subarray(0, cut)); t.set(L[k].subarray(cut, t.length - add * W), cut + add * W); for (let y = row; y < row + add; y++) for (let x = 0; x < W; x++) t[y * W + x] = k === 'tiles' ? (x < 2 || x >= W - 2 ? SOLID : EMPTY) : k === 'back' ? 1 : 0; L[k] = t; }
    for (const k in L) if (Array.isArray(L[k])) for (const q of L[k]) if (k === 'doors' || k === 'cracks') { if (q.ty >= row) q.ty += add; } else if (q && typeof q === 'object' && q.y >= row * T) { q.y += add * T; if (q.top !== undefined) q.top += add * T; if (q.ty !== undefined) q.ty += add * T; if (q.rail) for (const r of q.rail) r[1] += add * T; }
    if (L.goal.y >= row * T) L.goal.y += add * T;
    const i = L.route.findIndex((r) => r.y >= row * T), rest = L.route.splice(i);
    this.row = row; this.cellarVault(...kinds, Object.assign({}, o, { dy: 0 }));
    if (o.step) this.plank(this.o < W / 2 ? 5 : W - 9, this.row + 4, 4); // somewhere to land
    L.route.push(...rest);
    this.row = here + add; if (this.lowest) this.lowest += add;
    return this;
  };
  void EMPTY; void SOLID;
})(typeof window !== 'undefined' ? window : globalThis);
