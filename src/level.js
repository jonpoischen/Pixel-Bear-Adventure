/* Tile map plus the builder that level files are written with.
 * A level file calls PBA.registerLevel(id, meta, build); PBA.LEVEL_ORDER is the
 * order they appear on the map. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const T = PBA.TILE;

  const RIDE_PACE = 0.8; // carpets, coffins, sleds, rafts and saucers all go by this
  const TILES = (PBA.TILES = { EMPTY: 0, SOLID: 1, PLANK: 2, WATER: 4, SPIKE: 5, SAND: 6 });
  const LISTS = ['enemies', 'letters', 'hearts', 'platforms', 'springs', 'checkpoints', 'hints', 'decor', 'barrels', 'bars', 'belts', 'winds', 'portals', 'route', 'crates', 'plates', 'doors', 'targets', 'runes', 'sockets', 'cracks', 'holds', 'puzzles'];

  class Level {
    constructor(meta) {
      this.force = true;
      Object.assign(this, meta); // id, name, biome, w, h, tall
      this.tiles = new Uint8Array(this.w * this.h);
      this.back = new Uint8Array(this.w * this.h); // rock wall behind the action
      this.wet = new Uint8Array(this.w * this.h); // spikes that stand in water
      this.floors = []; // walking height per column, for things that roll
      this.spawn = { x: 32, y: 32 };
      for (const k of LISTS) this[k] = [];
      this.goal = this.boss = this.peppermint = this.flood = this.chaser = null;
      const b = (PBA.BIOMES && PBA.BIOMES[this.biome]) || {};
      this.slippery = !!b.slippery;
      this.gravity = this.gravity || b.gravity || 1; // a level may set its own
    }
    get(tx, ty) {
      if (tx < 0 || tx >= this.w) return TILES.SOLID; // side walls
      if (ty < 0) return this.roofed ? TILES.SOLID : TILES.EMPTY;
      if (ty >= this.h) return TILES.EMPTY;
      return this.tiles[ty * this.w + tx];
    }
    /** Water, or a spike with water round it. */
    water(tx, ty) { return this.get(tx, ty) === TILES.WATER || (tx >= 0 && ty >= 0 && tx < this.w && ty < this.h && !!this.wet[ty * this.w + tx]); }
    solid(tx, ty) { return this.get(tx, ty) === TILES.SOLID; }
    /** Can something rest on top of this tile? */
    stand(tx, ty) { const t = this.get(tx, ty); return t === TILES.SOLID || t === TILES.PLANK; }
    /** Which way a spike tile points: away from the wall it grows from. */
    spikeDir(tx, ty) { return this.solid(tx, ty + 1) || this.get(tx, ty + 1) === TILES.PLANK ? 'up' : this.solid(tx, ty - 1) ? 'down' : this.solid(tx - 1, ty) ? 'right' : this.solid(tx + 1, ty) ? 'left' : 'up'; }
    /** A spike with no wall, floor or roof beside it. */
    loneSpike(tx, ty) { return this.get(tx, ty) === TILES.SPIKE && !this.stand(tx, ty + 1) && !this.solid(tx, ty - 1) && !this.solid(tx - 1, ty) && !this.solid(tx + 1, ty); }
    get pxW() { return this.w * T; }
    get pxH() { return this.h * T; }
  }

  /* All coordinates are in tiles; fractions are fine for entities.
   *
   * The builder keeps a reference spot: `o` (left column), `n` (width) and
   * `row` (surface). Horizontal segments (run, gap, pool...) move it right and
   * tower ledges (up, down, at) move it anywhere. Everything else is placed
   * relative to it: dx = columns from the left, up = rows above the surface.
   *
   * It also writes down the intended route, letter by letter, which the test
   * tools use to prove that every level and every branch can be finished. */
  class LevelBuilder {
    constructor(meta) {
      this.level = new Level(meta);
      this.cx = 0; this.o = 0; this.n = 0; this.row = 17;
      this.roof = 0; this.under = 0; // cave ceiling: solid from `under` down to `roof`
      this.base = this.level.h; this.thin = 0; // how far down new ground reaches
      this.cave = false; this.tag = null; this.segs = 0;
    }

    /* ------------------------ Absolute placement ------------------------- */
    fill(x, y, w, h, tile) {
      const L = this.level;
      x = Math.round(x); y = Math.round(y); // half a tile would be lost, or land somewhere else
      for (let ty = Math.max(0, y); ty < Math.min(L.h, y + h); ty++)
        for (let tx = Math.max(0, x); tx < Math.min(L.w, x + w); tx++) { const i = ty * L.w + tx; L.wet[i] = tile === TILES.SPIKE && (L.wet[i] || L.tiles[i] === TILES.WATER) ? 1 : 0; L.tiles[i] = tile; }
      return this;
    }
    block(x, y, w, h) { return this.fill(x, y, w, h, TILES.SOLID); }
    plank(x, y, w) { return this.fill(x, y, w, 1, TILES.PLANK); }
    clear(x, y, w, h) { return this.fill(x, y, w, h, TILES.EMPTY); }
    /** Rock wall behind an area, so underground looks underground. */
    wall(x, y, w, h) {
      const L = this.level;
      for (let ty = Math.max(0, y); ty < Math.min(L.h, y + h); ty++) for (let tx = Math.max(0, x); tx < Math.min(L.w, x + w); tx++) L.back[ty * L.w + tx] = 1;
      return this;
    }
    mark(x, y, rx, more) { this.level.route.push(Object.assign({ x: x * T, y: y * T, rx: rx * T, tag: this.tag, seg: this.segs }, more)); return this; }
    /** Declare a point the route passes through (tiles, relative). */
    via(dx, up = 0, rx = 1) { return this.mark(this.o + dx, this.row - up, rx); }

    /* -------------------------- Horizontal segments ---------------------- */
    seg(n) {
      this.o = this.cx; this.n = n; this.cx += n; this.segs++;
      if (this.roof > this.under) this.block(this.o, this.under, n, this.roof - this.under);
      if (this.cave) this.wall(this.o, this.under, n, this.level.h);
      return this;
    }
    /** Ceiling for the segments that follow; 0 opens the sky again. */
    ceiling(row) { this.roof = row; if (row && !this.under) this.level.roofed = true; return this; }
    earth(x, n, row) { return this.block(x, row, n, this.thin || Math.max(1, this.base - row)); }
    run(n, row = this.row) {
      this.row = row; this.seg(n);
      for (let i = 0; i < n; i++) this.level.floors[this.o + i] = row;
      return this.earth(this.o, n, row).mark(this.cx - 0.8, row, 0.8);
    }
    gap(n) { return this.seg(n); }
    /** Shallow trench lined with spikes. */
    trench(n, depth = 2) { this.seg(n); return this.earth(this.o, n, this.row + depth).fill(this.o, this.row + depth - 1, n, 1, TILES.SPIKE); }
    moat(n) { this.seg(n); return this.block(this.o, 24, n, this.level.h - 24).fill(this.o, this.row + 2, n, 22 - this.row, TILES.WATER); }
    /** Water you can swim in, `depth` rows down to the bed. */
    pool(n, depth, row = this.row) {
      this.row = row; this.seg(n);
      return this.earth(this.o, n, row + depth).fill(this.o, row, n, depth, TILES.WATER);
    }
    /** Quicksand: keep hopping or it swallows you. */
    quick(n, depth = 4) {
      this.seg(n);
      return this.earth(this.o, n, this.row + depth).fill(this.o, this.row, n, depth, TILES.SAND).mark(this.cx - 0.5, this.row, 1);
    }
    start(n, row) { this.run(n, row); this.level.spawn = { x: (this.o + 4) * T, y: this.row * T }; return this; }
    home(n = 16, dx = Math.min(10, n - 5)) { return this.run(n).goal(dx); }

    /** Underground fork: jump the hole to stay up top, or drop in. Both ways
     *  meet again past a shaft with a barrel that fires you back up. */
    fork(top, bottom, { low = 31, deck = 3 } = {}) {
      const from = this.row, x = this.cx, keep = { base: this.base, under: this.under, roof: this.roof, cave: this.cave };
      this.tag = 'A'; this.base = from + deck; this.gap(4);
      top(this);
      const a = this.cx, ra = this.row;
      Object.assign(this, { cx: x, row: low, base: this.level.h, under: from + deck, roof: 0, cave: true, tag: 'B' });
      this.gap(4).earth(this.o, 4, low).via(2, 0, 1.6);
      bottom(this);
      const z = this.cx, rz = this.row;
      if (z < a) this.run(a - z, rz);
      if (a < z) Object.assign(this, { cx: a, row: ra, tag: 'A', base: from + deck, roof: 0, cave: false }).run(z - a, ra);
      // The way back up.
      Object.assign(this, { cx: Math.max(a, z), row: rz, base: this.level.h, under: from + deck, roof: 0, cave: true, tag: 'B' });
      this.gap(5).earth(this.o, 5, rz).barrel(2.5, 1.6, 90, rz - from + 2.4);
      return Object.assign(this, keep, { tag: null, row: from });
    }
    /** Sky fork: a barrel fires you to the high road; or walk on below it. */
    sky(top, bottom, { high = 6 } = {}) {
      const from = this.row, x = this.cx;
      this.tag = 'B'; this.run(6, from); this.tag = 'A';
      this.barrel(3, 3.2, 90, from - high - 0.6); this.thin = 2;
      this.row = high; top(this);
      const a = this.cx, ra = this.row;
      Object.assign(this, { cx: x + 6, row: from, tag: 'B', thin: 0 }); bottom(this);
      const z = this.cx, rz = this.row;
      if (z < a) this.run(a - z, rz);
      if (a < z) Object.assign(this, { cx: a, tag: 'A', thin: 2 }).run(z - a, ra);
      return Object.assign(this, { cx: Math.max(a, z), row: rz, tag: null, thin: 0 });
    }

    /* ------------------------------- Towers ------------------------------ */
    /* Declare h: 'tall' and the map is cut to fit the route afterwards. */
    /** Side walls and a floor; the bear starts at the bottom (or the top). */
    tower({ wall = 2, x = 5, top = false, back = false, floor = 3 } = {}) {
      const L = this.level;
      this.block(0, 0, wall, L.h).block(L.w - wall, 0, wall, L.h).block(0, L.h - floor, L.w, floor);
      if (back) this.wall(0, 0, L.w, L.h);
      L.floorRow = L.h - floor;
      this.row = L.h - floor; this.o = wall; this.n = L.w - wall * 2;
      if (top !== false) { this.row = top; this.o = x - 2; this.n = 5; this.block(x - 2, top, 5, 2); }
      L.spawn = { x: x * T, y: this.row * T };
      L.tall = true;
      return this;
    }
    /** Point the reference at a spot without building anything. */
    at(x, row, n = 3) { this.o = x; this.row = row; this.n = n; return this; }
    /** Next ledge: `dy` rows higher, column x, width w. Kinds: '=' plank,
     *  '#' solid, 'c' crumbling, 'b' blinking, '.' nothing (mark only). */
    up(dy, x, w = 3, kind = '=', arg) {
      this.at(x, this.row - dy, w);
      if (kind === '=') this.plank(x, this.row, w);
      else if (kind === '#') this.block(x, this.row, w, arg || 1);
      else if (kind === 'c') { for (let i = 0; i + 2 <= w; i += 2) this.cr(i, 0); }
      else if (kind === 'b') this.bk(0, 0, w, arg);
      return this.mark(x + w / 2, this.row, w / 2, { land: kind !== '.' });
    }
    down(dy, x, w, kind, arg) { return this.up(-dy, x, w, kind, arg); }
    /** A floor right across the tower with a stairwell at one end ('L' or 'R'),
     *  `dy` rows above the last one. dx then counts from its left edge. */
    storey(dy, side, gap = 6, kind = '=') {
      const L = this.level, W = L.w - 4, x0 = side === 'L' ? 2 : L.w - 2 - gap, from = this.row, to = from - dy;
      for (let k = 1; k * 3 < dy; k++) this.at(0, from - (k - 1) * 3).up(3, (k & 1) === (side === 'L' ? 1 : 0) ? x0 : x0 + gap - 3, 3, kind);
      this.block(side === 'L' ? x0 + gap : 2, to, W - gap, 2);
      this.at(side === 'L' ? x0 + gap : 2, to, W - gap);
      return this.via(side === 'L' ? 1.2 : this.n - 1.2, 0, 0.9);
    }
    /** The same going down: fall through the hole at `side` of this floor. */
    cellar(dy, side, gap = 4) {
      const L = this.level, W = L.w - 4;
      this.row += dy;
      this.block(side === 'L' ? 2 + gap : 2, this.row, W - gap, 2);
      this.at(side === 'L' ? 2 + gap : 2, this.row, W - gap);
      this.hole = this.level.route.length;
      return this;
    }
    /** End of a cellar: walk off its open end. */
    off(side) { return this.via(side === 'L' ? -2 : this.n + 2, -2, 1.6); }

    /* ----------------------------- Platforms ----------------------------- */
    pf(o) { this.level.platforms.push(Object.assign({ w: 48, phase: 0 }, o)); return this; }
    pl(dx, up, w = 3) { return this.plank(this.o + dx, this.row - up, w); }
    bl(dx, up, w = 3, h = 2) { return this.block(this.o + dx, this.row - up, w, h); }
    /** Slides to (ax, -ay) tiles away and back. */
    mv(dx, up, ax, ay, period = 4.6, phase = 0) { return this.pf({ x: (this.o + dx) * T, y: (this.row - up) * T, ax: ax * T, ay: ay * T, period, phase }); }
    /** Circles a hub. Negative periods turn the other way. */
    orb(dx, up, r, period = 5, phase = 0) { return this.pf({ x: (this.o + dx) * T, y: (this.row - up) * T, orbit: r * T, period, phase }); }
    /** Hangs from a chain and swings. */
    sw(dx, up, len, period = 3.4, phase = 0, angle = 1) { return this.pf({ x: (this.o + dx) * T, y: (this.row - up) * T, swing: len * T, angle, period, phase }); }
    /** Crumbling ledges, `n` in a row. */
    cr(dx, up = 0, n = 1, step = 4, rise = 0) {
      for (let i = 0; i < n; i++) this.pf({ x: (this.o + dx + i * step) * T, y: (this.row - up - i * rise) * T, w: 32, crumble: true });
      return this;
    }
    /** Blinks in and out; give neighbours opposite phases. */
    bk(dx, up, w = 3, { period = 3, on = 0.56, phase = 0 } = {}) { return this.pf({ x: (this.o + dx) * T, y: (this.row - up) * T, w: w * T, blink: on, period, phase }); }
    /** A vehicle that sets off when you board it. Points are [dx, up]. */
    rail(points, speed = 70, w = 48) {
      speed *= RIDE_PACE;
      const pts = points.map(([dx, up]) => [(this.o + dx) * T, (this.row - up) * T]);
      return this.pf({ x: pts[0][0], y: pts[0][1], rail: pts, speed, w });
    }

    /* ------------------------------ Gimmicks ----------------------------- */
    /** Blast barrel. Angle in degrees, 0 = right, 90 = up. Options: auto,
     *  aims (list of angles it clicks through), beat, ax, ay, period, phase. */
    barrel(dx, up, angle, range = 6, o = {}) {
      this.level.barrels.push(Object.assign({ x: (this.o + dx) * T, y: (this.row - up) * T, angle, range, period: 4, phase: 0, beat: 0.55 }, o, { ax: (o.ax || 0) * T, ay: (o.ay || 0) * T }));
      return this.mark(this.o + dx, this.row - up, 0, { barrel: this.level.barrels.length - 1 });
    }
    /** Chain of fireballs turning round a hub. */
    bar(dx, up, n = 4, period = 3, phase = 0, arms = 1) { this.level.bars.push({ x: (this.o + dx) * T, y: (this.row - up) * T, n, period, phase, arms }); return this; }
    belt(dx, w, v) { this.level.belts.push({ x: (this.o + dx) * T, y: this.row * T, w: w * T, v }); return this; }
    /** Wind: vy < 0 lifts, vx pushes. `gust` seconds of cycle, blowing half. */
    wind(dx, up, w, h, vx, vy, gust = 0, phase = 0) { this.level.winds.push({ x: (this.o + dx) * T, y: (this.row - up - h) * T, w: w * T, h: h * T, vx, vy, gust, phase }); return this; }
    /** Two-way portal between here and tile (x, row). */
    portal(dx, up, x, row, hue = 0) {
      const a = { x: (this.o + dx) * T, y: (this.row - up) * T, hue }, b = { x: x * T, y: row * T, hue };
      this.level.portals.push(Object.assign({ tx: b.x, ty: b.y }, a), Object.assign({ tx: a.x, ty: a.y }, b));
      return this.mark(this.o + dx, this.row - up, 0.7);
    }
    spring(dx, up = 0) { this.level.springs.push({ x: (this.o + dx) * T, y: (this.row - up) * T }); return this.level.tall ? this.via(dx, up + 5, 1.6) : this; }
    /** Spikes: on the ground, hanging `roof` rows up, or on a wall. */
    spikes(dx, n = 2, up = 1) { return this.fill(this.o + dx, this.row - up, n, 1, TILES.SPIKE); }
    wallspikes(dx, up, h) { return this.fill(this.o + dx, this.row - up, 1, h, TILES.SPIKE); }
    /** Rises once you climb past the start; touching it is the end. */
    rising(kind, speed, top = 0, from = this.row - 4) { this.level.flood = { kind, speed, top: top * T, trigger: from * T, y: this.level.h * T }; return this; }
    /** Something huge that rolls after you until column `end`. */
    chase(kind, speed, start, end, r = 26) { this.level.chaser = { kind, speed, start: start * T, end: end * T, r }; return this; }

    /* ------------------------------ Creatures ---------------------------- */
    foe(o) { this.level.enemies.push(o); return this; }
    /** Walker on the surface; edges, walls and spikes turn it round. */
    e(type, dx, up = 0) { return this.foe({ type, walks: true, x: (this.o + dx) * T, y: (this.row - up) * T, min: this.o * T, max: (this.o + this.n) * T }); }
    /** Flier or swimmer patrolling between two offsets. */
    fly(type, dx, up, a = -5, z = 5) { const x = this.o + dx; return this.foe({ type, x: x * T, y: (this.row - up) * T, min: (x + a) * T, max: (x + z) * T }); }
    buzz(dx, up, ax, ay, period = 3, phase = 0) { return this.foe({ type: 'bee', x: (this.o + dx) * T, y: (this.row - up) * T, ax: ax * T, ay: ay * T, period, phase }); }
    /** Bat hanging `up` rows above, or from the ceiling when there is one. */
    bat(dx, up) { const y = up ? (this.row - up) * T : this.roof * T + 11; return this.foe({ type: 'bat', x: (this.o + dx) * T, y, drop: Math.max(20, this.row * T - y - 14) }); }
    jelly(dx, up, ay = 1.5, period = 3) { return this.foe({ type: 'jelly', x: (this.o + dx) * T, y: (this.row - up) * T, ay: ay * T, period }); }
    /** Fish that jumps `height` rows above the ledge. It must start in water. */
    leap(dx, height = 4, period = 2.4) {
      const L = this.level, tx = Math.floor(this.o + dx);
      let top = Math.max(0, this.row - 2);
      while (top < L.h && L.get(tx, top) !== TILES.WATER) top++;
      if (top === L.h) throw new Error(L.id + ': leaping fish without water at column ' + tx);
      return this.foe({ type: 'leaper', x: (this.o + dx) * T, y: (top + 1.6) * T, ay: (height + top - this.row + 1.6) * T, period });
    }
    /** Stone block that slams down `drop` rows. With a period it keeps time;
     *  without one it waits for you. (dx, up) is the middle of its underside. */
    crush(dx, up, drop, period = 0, phase = 0) { return this.foe({ type: 'crusher', x: (this.o + dx) * T, y: (this.row - up) * T, drop: drop * T, period, phase }); }
    /** Icicle or stalactite that shakes loose when you pass below. */
    loose(dx, up, drop) { return this.foe({ type: 'loose', x: (this.o + dx) * T, y: (this.row - up) * T, drop: drop * T }); }
    spider(dx, up, drop, period = 3, phase = 0) { return this.foe({ type: 'spider', x: (this.o + dx) * T, y: (this.row - up) * T, drop: drop * T, period, phase }); }
    ghost(dx, up, reach = 11) { return this.foe({ type: 'ghost', x: (this.o + dx) * T, y: (this.row - up) * T, reach: reach * T }); }
    /** Wall gun: dir -1 left, 1 right. */
    turret(dx, up, dir = -1, every = 2.2, phase = 0, speed = 130) { return this.foe({ type: 'turret', x: (this.o + dx) * T, y: (this.row - up) * T, dir, every, phase, speed }); }
    /** Falls across the sky over and over; lands `drop` rows below. */
    meteor(dx, up, drop, slide = -4, period = 3.4, phase = 0) { return this.foe({ type: 'meteor', x: (this.o + dx) * T, y: (this.row - up) * T, drop: drop * T, slide: slide * T, period, phase }); }

    /* ------------------------------- Pickups ----------------------------- */
    /** The next letter of P-I-X-E-L. */
    letter(dx, up = 1.5) {
      const L = this.level, i = L.letters.length;
      L.letters.push({ x: (this.o + dx) * T, y: (this.row - up) * T, i });
      return this.mark(this.o + dx, this.row - up, 0, { letter: i });
    }
    heart(dx, up = 1) { this.level.hearts.push({ x: (this.o + dx) * T, y: (this.row - up) * T }); return this; }
    flag(dx, up = 0) { this.level.checkpoints.push({ x: (this.o + dx) * T, y: (this.row - up) * T }); return this.via(dx, up, 0.8); }
    goal(dx, up = 0) { this.level.goal = { x: (this.o + dx) * T, y: (this.row - up) * T }; return this.via(dx, up, 0.9); }
    /* Things for Bear Force. A door opens while `need` of its plates are down. */
    crate(dx, up = 0) { this.level.crates.push({ x: (this.o + dx) * T, y: (this.row - up) * T }); return this; }
    plate(dx, id) { this.level.plates.push({ x: (this.o + dx) * T, y: this.row * T, id }); return this; }
    /** A gem for the next gem puzzle, put away somewhere he has to look. With
     *  `w` it lies on a ledge of its own. */
    stash(dx, up, hue = 0, w = 0) {
      const L = this.level;
      if (w) this.plank(this.o + Math.round(dx - w / 2), this.row - up, w);
      (this.stashed = this.stashed || []).push({ x: (this.o + dx) * T, y: (this.row - up) * T, hue, i: L.crates.length });
      L.crates.push({ x: (this.o + dx) * T, y: (this.row - up) * T, hue });
      return this;
    }
    door(dx, h, id, need = 1) { this.level.doors.push({ tx: this.o + dx, ty: this.row, h, id, need }); return this; }
    sign(dx, kind) { this.level.hints.push({ x: (this.o + dx) * T, y: this.row * T, kind }); return this; }
    /** A closed arena with a boss in it. */
    arena(type, n = 26) {
      this.run(n, 17); this.level.route = [];
      this.level.spawn = { x: 3 * T, y: 17 * T };
      this.level.boss = { type, x: (n - 7) * T, y: 17 * T, min: 2 * T, max: (n - 2) * T };
      return this;
    }

    /** Scatter the biome's plants. Placement is hashed, so it never changes. */
    dress() {
      const L = this.level, kinds = PBA.BIOMES[L.biome].plants, busy = new Set();
      const roll = (x, k) => { const v = Math.sin((x + 1) * 127.1 + k * 311.7 + L.id.length * 74.7) * 43758.5453; return v - Math.floor(v); };
      const block = (o, m) => { for (let d = -m; d <= m; d++) busy.add(Math.floor(o.x / T) + d + ',' + Math.round(o.y / T)); };
      for (const o of [...L.springs, ...L.checkpoints, ...L.hints, ...L.plates, ...L.crates, ...(L.goal ? [L.goal] : [])]) block(o, 1);
      for (const o of L.portals) block(o, 1);
      for (const o of [...L.targets, ...L.runes, ...L.sockets]) for (let k = 0; k < 6; k++) block({ x: o.x, y: o.y + k * T }, 1);
      for (let x = 0; x < L.w; x++) for (let y = 2; y < L.h; y++) {
        if (!L.solid(x, y) || L.solid(x, y - 1) || busy.has(x + ',' + y)) continue;
        const over = L.get(x, y - 1), wet = over === TILES.WATER;
        if (over !== TILES.EMPTY && !wet) continue;
        let room = 1;
        while (room < 6 && !L.solid(x, y - 1 - room) && y - 1 - room >= 0) room++;
        const inside = L.back[(y - 1) * L.w + x];
        const flat = L.solid(x - 1, y) && !L.solid(x - 1, y - 1) && L.solid(x + 1, y) && !L.solid(x + 1, y - 1);
        for (let k = 0; k < kinds.length; k++) {
          const [kind, chance, big, water] = kinds[k];
          if (!!water !== wet || (big && (!flat || room < 5 || inside)) || roll(x + y * 53, k) > chance) continue;
          L.decor.push({ kind, x: Math.round((x + 0.5) * T + (roll(x + y * 53, k + 20) - 0.5) * 8), y: y * T });
          break;
        }
      }
      return this;
    }
    /** Last floor of a level that goes down. */
    bottom(dy, x = 2, w = this.level.w - 4) {
      const L = this.level;
      this.row += dy; this.block(0, this.row, L.w, 4); this.lowest = this.row + 4;
      return this.at(x, this.row, w);
    }
    /** Keep only rows from..to; everything moves up by `from`. Doors and cracked
     *  walls count in tiles, everything else in pixels. */
    crop(from, to) {
      const L = this.level, d = from * T, at = from * L.w, end = to * L.w;
      L.tiles = L.tiles.slice(at, end); L.back = L.back.slice(at, end); L.wet = L.wet.slice(at, end); L.h = to - from;
      for (const k of LISTS) for (const o of L[k]) { o.y -= d; if (o.top !== undefined) o.top -= d; if (o.ty !== undefined) o.ty -= k === 'doors' || k === 'cracks' ? from : d; if (o.rail) for (const p of o.rail) p[1] -= d; }
      for (const o of [L.goal, L.spawn]) if (o) o.y -= d;
      if (L.flood) { L.flood.y = L.h * T; L.flood.trigger -= d; L.flood.top = Math.max(0, L.flood.top - d); }
      this.row -= from;
    }
    /** Spikes stacked in open air grow out of a floating block instead. */
    anchorSpikes() {
      const L = this.level;
      for (let x = 0; x < L.w; x++) for (let y = 1; y < L.h; y++) {
        if (!L.loneSpike(x, y)) continue;
        let n = 1;
        while (L.get(x, y + n) === TILES.SPIKE) n++;
        if (n < 2) continue; // a flat row: those hang on chains
        const i = (y + (n > 2 ? n >> 1 : 1)) * L.w + x;
        L.tiles[i] = TILES.SOLID; L.wet[i] = 0;
      }
    }
    /** Nobody lurks right where the bear comes back to life. */
    clearFlags() {
      const L = this.level, KEEP = 7 * T;
      if (L.boss || L.test) return;
      const open = (x, y) => { const tx = Math.floor(x / T), ty = Math.round(y / T); return L.stand(tx, ty) && !L.solid(tx, ty - 1) && L.get(tx, ty - 1) !== TILES.SPIKE; };
      const same = (e, c) => Math.abs(e.y - c.y) < 3 * T;
      const exits = L.portals.filter((o, i) => !(i & 1)).map((o) => ({ x: o.tx, y: o.ty, exit: true })); // where a door drops him
      for (const c of [L.spawn, ...L.checkpoints, ...exits]) for (const e of L.enemies) {
        if (e.min === undefined || !same(e, c) || Math.abs(e.x - c.x) >= KEEP) continue;
        const dir = e.x < c.x ? -1 : 1, spots = [];
        for (let d = KEEP; d >= 5 * T; d -= T / 2) spots.push(c.x + dir * d);
        const to = spots.find((x) => (dir > 0 ? x > e.x && x < e.max - 6 : x < e.x && x > e.min + 6) && (!e.walks || open(x, e.y)));
        if (to !== undefined) e.x = to;
        else if (c !== L.spawn && !c.exit) { // no room for him: the flag steps back instead
          const by = [48, 40, 32, 24, 16, 8].find((d) => { for (let k = 0; k <= d + 14; k += 8) if (!open(c.x - dir * k, c.y)) return false; return true; });
          if (by) c.x -= dir * by;
        }
      }
      for (const c of [L.spawn, ...L.checkpoints, ...exits]) for (const e of L.enemies) if (e.min !== undefined && same(e, c)) { // and patrols turn back before it
        if (e.x > c.x + 64) e.min = Math.max(e.min, Math.min(e.x - 24, c.x + 64)); else if (e.x < c.x - 64) e.max = Math.min(e.max, Math.max(e.x + 24, c.x - 64));
      }
      for (const c of L.checkpoints) { // room over the flag for its pole
        const free = (x) => open(x, c.y) && [2, 3].every((n) => !L.solid(Math.floor(x / T), Math.round(c.y / T) - n));
        const d = free(c.x) ? 0 : [16, -16, 32, -32, 48, -48, 64, -64].find((k) => { for (let j = 0; Math.abs(j) <= Math.abs(k); j += Math.sign(k) * 16) if (!open(c.x + j, c.y)) return false; return free(c.x + k); });
        if (d) c.x += d;
      }
    }
    /** Quicksand is a liquid: where it would spill into the open, a wall holds it. */
    holdSand() {
      const L = this.level, SAND = TILES.SAND, open = (x, y) => { const t = L.get(x, y); return t !== SAND && t !== TILES.SOLID; }, walls = [];
      for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) {
        if (L.get(x, y) !== SAND || L.get(x, y - 1) === SAND) continue;
        let n = 1, spill = false;
        while (L.get(x, y + n) === SAND) n++;
        for (let k = 0; k < n; k++) if (open(x - 1, y + k) || open(x + 1, y + k)) spill = true;
        if (spill) walls.push([x, y, n]);
        if (open(x, y + n)) walls.push([x, y + n - 1, 1]);
      }
      for (const [x, y, n] of walls) this.block(x, y, 1, n);
    }
    /** Falling spikes grow from a real ceiling and land on the real floor. */
    hangLoose() {
      const L = this.level;
      for (const e of L.enemies) if (e.type === 'loose') {
        const tx = Math.floor(e.x / T);
        e.x = tx * T + 8;
        let ty = Math.max(0, Math.floor((e.y - 9) / T)), n = 0;
        while (L.solid(tx, ty) || L.get(tx, ty) === TILES.SAND) ty++;
        while (n < 4 && ty - n > 0 && !L.solid(tx, ty - n - 1)) n++;
        if (n < 4 && ty - n > 0) ty -= n; else { // nothing up there: hang it from a lump of rock
          for (let x = tx - 1; x <= tx + 1; x++) if (L.get(x, ty - 1) === TILES.EMPTY) this.block(x, ty - 1, 1, 1);
          this.block(tx, ty - 1, 1, 1);
        }
        e.y = ty * T + 15;
        let to = ty + 1; while (to < L.h && !L.stand(tx, to) && L.get(tx, to) !== TILES.SPIKE) to++;
        if (to < L.h) e.drop = Math.max(T, to * T + (L.get(tx, to) === TILES.SPIKE ? 8 : 0) - e.y);
      }
    }
    /** Flags. The level files and puzzles offer more than are wanted; this keeps
     *  the ones that split the level most evenly: none near the start or the
     *  exit, no two close together, and each with firm ground on both sides. */
    spaceFlags() {
      const L = this.level;
      if (L.boss || L.test || !L.checkpoints.length || !L.goal) return;
      let len = 0;
      const path = L.route.filter((r) => r.fetch === undefined && r.plug === undefined); // not the errands
      const way = path.map((r, i) => {
        const a = path[i - 1], leap = a && L.portals.some((o) => Math.hypot(o.x - a.x, o.y - a.y) < 40 && Math.hypot(o.tx - r.x, o.ty - r.y) < 20 * T);
        if (a) len += leap ? 3 : Math.hypot(r.x - a.x, r.y - a.y) / T;
        return { r, len };
      });
      const at = (o) => (L.tall ? way.reduce((b, q) => { const d = Math.hypot(q.r.x - o.x, q.r.y - o.y); return d < b[0] ? [d, q.len] : b; }, [1e9, 0])[1] : o.x / T);
      const from = L.tall ? 0 : L.spawn.x / T, end = L.tall ? len : L.goal.x / T, least = Math.min(L.tall ? 60 : 48, (end - from) * (L.tall ? 0.24 : 0.34)), close = Math.min(L.tall ? 40 : 28, (end - from) * 0.3);
      const all = L.checkpoints.map((c) => ({ c, at: at(c), cost: 1e9, prev: null })).sort((a, c) => a.at - c.at), first = { at: from, cost: 0 };
      let last = null, best = 1e9;
      all.forEach((k, i) => {
        for (const q of [first, ...all.slice(0, i)]) if (k.at - q.at >= least && q.cost + (k.at - q.at) ** 2 < k.cost) { k.cost = q.cost + (k.at - q.at) ** 2; k.prev = q; }
        if (k.c.won) k.cost -= 700; // rather after a puzzle than before one
        if (k.cost < 1e8 && end - k.at >= close && k.cost + (end - k.at) ** 2 < best) { best = k.cost + (end - k.at) ** 2; last = k; }
      });
      const keep = [];
      for (let k = last; k && k.c; k = k.prev) keep.unshift(k.c);
      L.checkpoints = keep;
      const firm = (x, y) => [-14, 0, 14].every((d) => { const tx = Math.floor((x + d) / T), ty = Math.round(y / T); return L.stand(tx, ty) && !L.solid(tx, ty - 1) && L.get(tx, ty - 1) !== TILES.SPIKE; });
      for (const c of keep) {
        const d = [0, 4, -4, 8, -8, 12, -12, 16, -16, 20, -20, 24, -24, 32, -32, 40, -40].find((n) => firm(c.x + n, c.y));
        if (d === undefined) throw new Error(L.id + ': no firm ground for the flag at ' + (c.x / T).toFixed(1) + ',' + (c.y / T).toFixed(1));
        c.x += d;
      }
    }
    /** Trim the map to the cursor and check the author's work. */
    done() {
      const L = this.level;
      if (L.tall && L.goal && !L.exact) this.crop(Math.max(0, Math.round(Math.min(L.goal.y, L.spawn.y) / T) - 11), this.lowest || L.h);
      else if (!L.tall) L.route = L.route.map((r, i) => [r, i]).sort((a, c) => a[0].seg - c[0].seg || (a[0].pin || a[0].x) - (c[0].pin || c[0].x) || a[1] - c[1]).map((r) => r[0]); // within one segment, left to right
      if (this.cx && this.cx !== L.w) {
        const w = this.cx, cut = (from) => { const to = new Uint8Array(w * L.h); for (let y = 0; y < L.h; y++) to.set(from.subarray(y * L.w, y * L.w + w), y * w); return to; };
        const tiles = cut(L.tiles), back = cut(L.back), wet = cut(L.wet);
        L.tiles = tiles; L.back = back; L.wet = wet; L.w = w;
      }
      const bad = (what, o) => { throw new Error(L.id + ': ' + what + ' at ' + (o.x / T).toFixed(1) + ',' + (o.y / T).toFixed(1)); };
      const floor = (o) => L.stand(Math.floor(o.x / T), Math.round(o.y / T)) && !L.solid(Math.floor(o.x / T), Math.round(o.y / T) - 1);
      for (const e of L.enemies) if (e.walks && !floor(e)) bad(e.type + ' has no floor', e);
      for (const o of [...L.springs, ...L.checkpoints, ...(L.goal ? [L.goal] : [])]) if (!floor(o)) bad('no floor for spring, flag or goal', o);
      for (const o of [...L.letters, ...L.hearts, ...L.barrels]) if (L.solid(Math.floor(o.x / T), Math.floor(o.y / T))) bad('pickup or barrel inside a wall', o);
      if (!L.tall) { // spell the word from left to right, whichever branch came first
        const order = L.letters.slice().sort((a, c) => a.x - c.x), to = L.letters.map((l) => order.indexOf(l));
        for (const r of L.route) if (r.letter !== undefined) r.letter = to[r.letter];
        order.forEach((l, i) => (l.i = i)); L.letters = order;
      }
      this.holdSand();
      this.spaceFlags();
      this.anchorSpikes();
      this.hangLoose();
      this.clearFlags();
      if (L.goal && L.tall) { // the arrow points on, not back: which side does he come from?
        const way = L.route.filter((r) => r.letter === undefined && Math.abs(r.x - L.goal.x) > 24), same = way.filter((r) => Math.abs(r.y - L.goal.y) < 8).pop(), before = same || way.pop();
        L.goal.left = !!(before && before.x > L.goal.x);
      }
      if (!L.boss && !L.test && (L.letters.length !== 5 || !L.goal)) throw new Error(L.id + ': has ' + L.letters.length + ' letters' + (L.goal ? '' : ' and no goal'));
      return L;
    }
  }

  PBA.Level = Level;
  PBA.LevelBuilder = LevelBuilder;
  PBA.levels = {};
  PBA.levelMeta = {};
  PBA.LEVEL_ORDER = [];
  PBA.registerLevel = function (id, meta, build) {
    if (!PBA.levels[id] && !meta.extra) PBA.LEVEL_ORDER.push(id);
    PBA.levelMeta[id] = meta;
    PBA.levels[id] = function () {
      const b = new LevelBuilder(Object.assign({ id, w: meta.h === 'tall' ? 24 : 460, biome: 'woods' }, meta, { h: meta.h === 'tall' ? 320 : meta.h || 26 }));
      build(b);
      const level = b.done();
      if (!level.bare) b.dress();
      return level;
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
