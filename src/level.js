/* Tile map plus the builder that level files are written with.
 * A level file calls PBA.registerLevel(id, meta, build); PBA.LEVEL_ORDER is the
 * order they appear on the map. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const T = PBA.TILE;

  const TILES = (PBA.TILES = { EMPTY: 0, SOLID: 1, PLANK: 2, CAVE: 3, WATER: 4, SPIKE: 5 });

  class Level {
    constructor(meta) {
      Object.assign(this, meta); // id, name, biome, w, h
      this.tiles = new Uint8Array(this.w * this.h);
      this.spawn = { x: 32, y: 32 };
      for (const k of ['enemies', 'drops', 'pots', 'hearts', 'platforms', 'springs', 'checkpoints', 'hints', 'decor', 'secrets']) this[k] = [];
      this.goal = null;
      this.boss = null;
      this.peppermint = null;
      this.slippery = !!(PBA.BIOMES && PBA.BIOMES[this.biome] && PBA.BIOMES[this.biome].slippery);
    }
    get(tx, ty) {
      if (tx < 0 || tx >= this.w) return TILES.SOLID; // side walls
      if (ty < 0) return this.roofed ? TILES.SOLID : TILES.EMPTY;
      if (ty >= this.h) return TILES.EMPTY;
      return this.tiles[ty * this.w + tx];
    }
    solid(tx, ty) { return this.get(tx, ty) === TILES.SOLID; }
    /** Can something rest on top of this tile? */
    stand(tx, ty) { const t = this.get(tx, ty); return t === TILES.SOLID || t === TILES.PLANK; }
    get pxW() { return this.w * T; }
    get pxH() { return this.h * T; }
  }

  /** All coordinates are in tiles; fractions are fine for entities and decor. */
  class LevelBuilder {
    constructor(meta) {
      this.level = new Level(meta);
      this.cx = 0; // cursor: next free column
      this.o = 0; this.n = 0; this.row = 17; this.roof = 0; // current segment
    }

    /* ------------------------ Absolute placement ------------------------- */
    fill(x, y, w, h, tile) {
      const L = this.level;
      for (let ty = Math.max(0, y); ty < Math.min(L.h, y + h); ty++)
        for (let tx = Math.max(0, x); tx < Math.min(L.w, x + w); tx++) L.tiles[ty * L.w + tx] = tile;
      return this;
    }
    /** Ground from column x0 up to (not including) x1, surface at `row`. */
    ground(x0, x1, row) { return this.fill(x0, row, x1 - x0, this.level.h - row, TILES.SOLID); }
    block(x, y, w, h) { return this.fill(x, y, w, h, TILES.SOLID); }
    plank(x, y, w) { return this.fill(x, y, w, 1, TILES.PLANK); }
    cave(x, y, w, h) { return this.fill(x, y, w, h, TILES.CAVE); }

    /** First standable row in a column, at or below `from`. */
    surface(x, from = 0, solidOnly = false) {
      const L = this.level;
      for (let y = from; y < L.h; y++) {
        const t = L.get(Math.floor(x), y);
        if (t === TILES.SOLID || (t === TILES.PLANK && !solidOnly)) return y;
      }
      throw new Error(L.id + ': no ground at column ' + x);
    }
    spawn(x) { this.level.spawn = { x: x * T, y: this.surface(x, this.roof) * T }; return this; }

    /** Walkers: `range` limits the patrol, otherwise edges and walls do. */
    walker(type, x, range, from) {
      this.level.enemies.push({
        type, x: x * T, y: this.surface(x, from) * T,
        min: range ? range[0] * T : -Infinity, max: range ? range[1] * T : Infinity,
      });
      return this;
    }
    slime(x, range, from) { return this.walker('slime', x, range, from); }
    mushroom(x, range, from) { return this.walker('mushroom', x, range, from); }
    /** Bee: centre point, travel in tiles either side, seconds per loop. */
    bee(x, y, ax, ay, period = 3, phase = 0) {
      this.level.enemies.push({ type: 'bee', x: x * T, y: y * T, ax: ax * T, ay: ay * T, period, phase });
      return this;
    }
    drop(x, y) { this.level.drops.push({ x: x * T, y: y * T }); return this; }
    line(x, y, n, dx = 1, dy = 0) {
      for (let i = 0; i < n; i++) this.drop(x + i * dx, y + i * dy);
      return this;
    }
    /** Drops along a jump-shaped arc from x0 to x1 that peaks `rise` above y. */
    arc(x0, x1, y, rise, n) {
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0.5 : i / (n - 1);
        this.drop(x0 + (x1 - x0) * u, y - rise * 4 * u * (1 - u));
      }
      return this;
    }
    pot(x, y) { this.level.pots.push({ x: x * T, y: y * T }); return this; }
    /** Moving platform: travels from (x,y) to (x+ax, y+ay) and back. */
    mover(x, y, ax, ay, period, phase = 0) {
      this.level.platforms.push({ x: x * T, y: y * T, ax: ax * T, ay: ay * T, w: 48, period, phase });
      return this;
    }
    checkpoint(x) { this.level.checkpoints.push({ x: x * T, y: this.surface(x, this.roof) * T }); return this; }
    goal(x) { this.level.goal = { x: x * T, y: this.surface(x, this.roof) * T }; return this; }
    hint(x, kind) { this.level.hints.push({ x: x * T, y: this.surface(x, this.roof) * T, kind }); return this; }
    /** Region hidden behind a false wall until the player steps inside. */
    secret(x, y, w, h) { this.level.secrets.push({ x: x * T, y: y * T, w: w * T, h: h * T }); return this; }
    deco(kind, xs, from) {
      for (const x of [].concat(xs))
        this.level.decor.push({ kind, x: Math.round(x * T), y: this.surface(x, from, true) * T }); // plants need soil
      return this;
    }
    fence(x0, x1, from) {
      for (let x = x0; x < x1; x++) this.level.decor.push({ kind: 'fence', x: x * T + 8, y: this.surface(x, from) * T });
      return this;
    }
    air(kind, x, y) { this.level.decor.push({ kind, x: x * T, y: y * T }); return this; }

    /* --------------- Cursor style: one segment after another --------------
     * run() and gap() append a segment. Everything after them is placed
     * relative to it: dx = columns from its left edge, up = rows above it. */
    seg(n) {
      this.o = this.cx; this.n = n; this.cx += n;
      if (this.roof) this.block(this.o, 0, n, this.roof);
      return this;
    }
    ceiling(row) { this.roof = row; if (row) this.level.roofed = true; return this; }
    run(n, row = this.row) { this.row = row; this.seg(n); return this.ground(this.o, this.cx, row); }
    /** A pit; `drops` traces the jump across it. */
    gap(n, drops = 0) { this.seg(n); return drops ? this.arc(this.o - 0.6, this.cx + 0.6, this.row - 1.6, 1.8, drops) : this; }
    /** A gap with water two rows down instead of a drop. You can climb out. */
    moat(n, drops = 0) {
      this.gap(n, drops);
      return this.ground(this.o, this.cx, 24).fill(this.o, this.row + 2, n, 22 - this.row, TILES.WATER);
    }
    /** Water you can swim in, `depth` rows down to the bed. */
    pool(n, depth, row = this.row) {
      this.row = row; this.seg(n);
      return this.ground(this.o, this.cx, row + depth).fill(this.o, row, n, depth, TILES.WATER);
    }
    start(n, row) { return this.run(n, row).spawn(this.o + 4); }
    e(type, dx, from) { return this.walker(type, this.o + dx, [this.o, this.o + this.n], from === undefined ? this.roof : from); }
    /** Flier or swimmer patrolling between two offsets. */
    fly(type, dx, up, a = -5, z = 5) {
      const x = this.o + dx;
      this.level.enemies.push({ type, x: x * T, y: (this.row - up) * T, min: (x + a) * T, max: (x + z) * T });
      return this;
    }
    buzz(dx, up, ax, ay, period, phase) { return this.bee(this.o + dx, this.row - up, ax, ay, period, phase); }
    /** Bat hanging `up` rows above, or from the roof when there is one. */
    bat(dx, up) {
      const y = up ? (this.row - up) * T : this.roof * T + 11;
      this.level.enemies.push({ type: 'bat', x: (this.o + dx) * T, y, drop: Math.max(20, this.row * T - y - 14) });
      return this;
    }
    jelly(dx, up, ay = 1.5, period = 3) { this.level.enemies.push({ type: 'jelly', x: (this.o + dx) * T, y: (this.row - up) * T, ay: ay * T, period }); return this; }
    /** Fish that jumps `height` rows above the ledge. It must start in water. */
    leap(dx, height = 4, period = 2.4) {
      const L = this.level, tx = Math.floor(this.o + dx);
      let top = 0;
      while (top < L.h && L.get(tx, top) !== TILES.WATER) top++;
      if (top === L.h) throw new Error(L.id + ': leaping fish without water at column ' + tx);
      L.enemies.push({ type: 'leaper', x: (this.o + dx) * T, y: (top + 1.6) * T, ay: (height + top - this.row + 1.6) * T, period });
      return this;
    }
    h(dx, n = 3, up = 1, step = 1) { return this.line(this.o + dx, this.row - up, n, step); }
    pl(dx, up, w = 3, drops = true) { this.plank(this.o + dx, this.row - up, w); return drops ? this.line(this.o + dx + 0.5, this.row - up - 1, w) : this; }
    bl(dx, up, w = 3, h = 2, drops = true) { this.block(this.o + dx, this.row - up, w, h); return drops ? this.line(this.o + dx + 0.5, this.row - up - 1, w) : this; }
    mv(dx, up, ax, ay, period = 4.6, phase = 0) { return this.mover(this.o + dx, this.row - up, ax, ay, period, phase); }
    /** Crumbling ledges, `n` in a row. */
    cr(dx, up = 0, n = 1, step = 4, rise = 0) {
      for (let i = 0; i < n; i++) this.level.platforms.push({ x: (this.o + dx + i * step) * T, y: (this.row - up - i * rise) * T, w: 32, crumble: true });
      return this;
    }
    spring(dx, from) { const x = this.o + dx; this.level.springs.push({ x: x * T, y: this.surface(x, from === undefined ? this.roof : from) * T }); return this; }
    spikes(dx, n = 2) { return this.fill(this.o + dx, this.row - 1, n, 1, TILES.SPIKE); }
    heart(dx, up = 1) { this.level.hearts.push({ x: (this.o + dx) * T, y: (this.row - up) * T }); return this; }
    prize(dx, up = 0) { return this.pot(this.o + dx, this.row - up); }
    flag(dx) { return this.checkpoint(this.o + dx); }
    sign(dx, kind) { return this.hint(this.o + dx, kind); }
    /** A shaft with a hidden cave behind its right wall, under `n` of ground.
     *  Needs ground at row 17 on both sides. */
    den(n = 22, cave = 12) {
      this.row = 17; this.seg(4);
      const x = this.o;
      this.ground(x, x + 4, 24).plank(x, 21, 2).line(x + 2, 18.5, 3, 0, 1.6);
      this.run(n, 17).cave(x + 4, 20, cave, 4).secret(x + 4, 20, cave, 4);
      return this.line(x + 3.6, 23, 5, 1.6).pot(x + cave + 1, 24);
    }
    home(n = 22) { return this.run(n).goal(this.o + Math.min(12, n - 6)); }
    /** A closed arena with a boss in it. */
    arena(type, n = 26) {
      this.run(n, 17).spawn(3);
      this.level.boss = { type, x: (n - 7) * T, y: 17 * T, min: 2 * T, max: (n - 2) * T };
      return this;
    }

    /** Scatter the biome's plants. Placement is hashed, so it never changes. */
    dress() {
      const L = this.level, kinds = PBA.BIOMES[L.biome].plants;
      const roll = (x, k) => { const v = Math.sin((x + 1) * 127.1 + k * 311.7 + L.id.length * 74.7) * 43758.5453; return v - Math.floor(v); };
      const busy = new Set();
      for (const o of [...L.springs, ...L.checkpoints, ...L.hints, ...(L.goal ? [L.goal] : [])]) for (const d of [-1, 0, 1]) busy.add(Math.floor(o.x / T) + d);
      if (L.peppermint) for (let d = -3; d < 3; d++) busy.add(Math.floor(L.peppermint.x / T) + d);
      for (let x = 0; x < L.w; x++) {
        let y = 0;
        while (y < L.h && !L.solid(x, y)) y++;
        if (this.roof || L.roofed) { while (y < L.h && L.solid(x, y)) y++; while (y < L.h && !L.solid(x, y)) y++; }
        if (y >= L.h || y < 2 || busy.has(x)) continue;
        const over = L.get(x, y - 1);
        if (over === TILES.SPIKE) continue;
        const wet = over === TILES.WATER, flat = L.solid(x - 1, y) && !L.solid(x - 1, y - 1) && L.solid(x + 1, y) && !L.solid(x + 1, y - 1);
        for (let k = 0; k < kinds.length; k++) {
          const [kind, chance, big, water] = kinds[k];
          if (!!water !== wet || (big && !flat) || roll(x, k) > chance) continue;
          L.decor.push({ kind, x: Math.round((x + 0.5) * T + (roll(x, k + 20) - 0.5) * 8), y: y * T });
          break;
        }
      }
      return this;
    }
    /** Trim the map to the cursor. */
    done() {
      const L = this.level;
      // Arcs that end on a higher ledge are lifted to rest just above it.
      const buried = (d) => L.solid(Math.floor(d.x / T), Math.floor((d.y - 3) / T)) || L.solid(Math.floor(d.x / T), Math.floor((d.y + 9) / T));
      for (const d of L.drops) for (let i = 0; i < 12 && buried(d); i++) d.y -= 4;
      if (!this.cx || this.cx === L.w) return L;
      const w = this.cx, tiles = new Uint8Array(w * L.h);
      for (let y = 0; y < L.h; y++) tiles.set(L.tiles.subarray(y * L.w, y * L.w + w), y * w);
      L.tiles = tiles; L.w = w;
      return L;
    }
  }

  PBA.Level = Level;
  PBA.levels = {};
  PBA.levelMeta = {};
  PBA.LEVEL_ORDER = [];
  PBA.registerLevel = function (id, meta, build) {
    if (!PBA.levels[id]) PBA.LEVEL_ORDER.push(id);
    PBA.levelMeta[id] = meta;
    PBA.levels[id] = function () {
      const b = new LevelBuilder(Object.assign({ id, w: 420, h: 26, biome: 'woods' }, meta));
      build(b);
      if (b.cx) b.dress(); // cursor-built levels dress themselves
      return b.done();
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
