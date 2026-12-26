/* Bear Force: grab things with the mind, carry them, throw them. One
 * button does it all: a tap grabs, a tap puts down, and holding it while carrying
 * charges a throw. Runs inside the World and follows its rules: no drawing, no
 * randomness, everything reported through emit().
 *
 * It also runs the puzzle machinery. Plates, bullseyes, power sockets, stones on
 * a timer and gangs of foes each power a circuit (`id`); a door or a bridge on
 * that circuit moves once `need` of them are on.
 *
 * A "body" is a crate, a power gem or an enemy. While `held` it floats beside the bear, while
 * `loose` it obeys gravity, and either way its own behaviour is switched off. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const T = PBA.TILE, { SPIKE, PLANK, SOLID, EMPTY, WATER } = PBA.TILES;
  const REACH = 124, GRAVITY = 900, CHARGE = 0.7;
  const TAP = 0.17; // let go sooner than this and it is only put down
  const DAZE = 1.5; // how long a foe sees stars after being put down
  const WEAK = 0.35; // a throw with less charge than this only annoys
  const FRAIL = { bat: true, bird: true, vulture: true, bee: true, ufo: true, jelly: true }; // and these never survive one
  const SWIMS = { fish: true, leaper: true };
  const HEAVY = { crate: true, gem: true, crusher: true, turret: true };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const overlap = (a, b, m = 0) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + m && a.y > b.y - b.h - m && a.y - a.h < b.y + m;

  class Crate {
    constructor(def) {
      this.type = def.hue === undefined ? 'crate' : 'gem'; this.def = def; this.hue = def.hue; this.w = this.h = this.type === 'gem' ? 12 : 16;
      // What the bear stands on: same shape as a platform.
      const c = this;
      this.deck = { crate: this, w: 16, dx: 0, dy: 0, get x() { return c.x - 8; }, get y() { return c.y - 16; }, get py() { return c.py - 16; }, get gone() { return c.held || c.off || c.type === 'gem'; } };
      this.home();
    }
    home() { this.x = this.def.x; this.y = this.py = this.def.y; this.vx = this.vy = 0; this.held = false; this.loose = true; this.thrown = 0; this.lost = 0; this.dir = 1; this.deck.dx = this.deck.dy = 0; this.off = false; this.back = this.idle = 0; this.hard = false; this.socket = null; }
    get away() { return Math.abs(this.x - this.def.x) + Math.abs(this.y - this.def.y) > 12; }
  }

  class Force {
    constructor(world) {
      this.W = world;
      const L = world.level;
      this.crates = L.crates.map((d) => new Crate(d));
      this.decks = this.crates.map((c) => c.deck);
      this.doors = L.doors.map((d) => ({ def: d, open: 0, on: 0, side: 0, passed: false }));
      this.targets = L.targets.map((d) => ({ def: d, x: d.x, y: d.y, w: 18, h: 18, hit: false, t: 9, no: 0 }));
      this.runes = L.runes.map((d) => ({ type: 'rune', def: d, x: d.x, y: d.y, w: 16, h: 16, left: 0 }));
      this.sockets = L.sockets.map((d) => ({ def: d, x: d.x, y: d.y, full: null }));
      this.cracks = L.cracks.map((d) => ({ def: d, broken: false }));
      this.gangs = [...new Set(L.enemies.filter((e) => e.gang).map((e) => e.gang))].map((id) => ({ id, done: false }));
      this.charge = this.hold = 0; this.charging = false;
      this.plates = L.plates.map((d) => ({ def: d, down: false }));
      this.held = this.target = null;
      this.glow = 0; this.push = 0;
      this.cut = L.intro ? { t: 0, n: 0, done: false, after: 0 } : null;
      for (const d of this.doors) this.setDoor(d, !d.def.bridge);
      for (const c of this.cracks) this.fill(c.def, SOLID);
    }
    fill(d, tile) { const L = this.W.level; for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) L.tiles[(d.ty + y) * L.w + d.tx + x] = tile; }
    /** Back at a flag: things return to their places, the opening does not. */
    respawn() {
      this.held = this.target = null; this.glow = this.push = 0;
      this.charge = this.hold = 0; this.charging = false;
      for (const c of this.crates) if (!c.socket) c.home();
    }

    /* ------------------------------ The mind ------------------------------ */
    get bodies() { return this.crates.concat(this.W.enemies); }
    canHold(b) { return b.type === 'rune' ? b.left <= 0 : !b.held && !b.dead && !b.off && !b.socket && b.type !== 'meteor' && b.type !== 'loose' && b.type !== 'ghost'; } // nobody can hold on to a ghost
    clear(b) { // nothing solid between his paw and it
      const L = this.W.level, p = this.W.player, x0 = p.x, y0 = p.y - 9, x1 = b.x, y1 = b.y - b.h / 2, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7);
      for (let i = 1; i < n; i++) if (L.solid(Math.floor((x0 + ((x1 - x0) * i) / n) / T), Math.floor((y0 + ((y1 - y0) * i) / n) / T))) return false;
      return true;
    }
    find() {
      const p = this.W.player;
      let best = null, score = 1e9;
      for (const b of this.runes.length ? this.bodies.concat(this.runes) : this.bodies) {
        const dx = (b.x - p.x) * p.face, dy = Math.abs(b.y - p.y);
        if (dx < -18 || dx > REACH || dy > 84 || !this.canHold(b) || (b.type === 'rune' && dx > 72)) continue;
        const s = Math.abs(dx) + dy * 0.6 + (dx < 0 ? 40 : 0);
        if (s < score && this.clear(b)) { best = b; score = s; }
      }
      return best;
    }
    press() {
      const W = this.W, p = W.player;
      this.push = 0.3;
      if (this.held) { this.charging = true; this.charge = this.hold = 0; return; }
      if (this.turnShots()) return;
      if (this.target && this.target.type === 'rune') { this.target.left = this.target.def.time; W.emit('rune', this.target); this.target = null; } else if (this.target && this.canHold(this.target)) this.grab(this.target);
      else W.emit('forceMiss', { x: p.x + p.face * 12, y: p.y - 9 });
    }
    grab(b) {
      if (this.W.player.ride && this.W.player.ride.crate === b) this.W.player.ride = null;
      b.held = true; b.loose = false; b.tossed = false; b.weak = false; b.flop = false; b.flip = 0; b.skid = 0; b.thrown = 0; b.vx = b.vy = 0; b.gun = 0.35; b.inert = false; b.far = 0; b.hard = false; b.idle = 0; b.daze = 0; this.charging = false; this.charge = 0;
      this.held = b; this.target = null;
      this.W.emit('grab', b);
    }
    drop() {
      const b = this.held;
      this.held = null; this.charging = false; this.charge = 0; b.held = false; b.loose = true; b.vx = 0; b.vy = 0; b.thrown = 0;
      if (!HEAVY[b.type]) b.daze = DAZE; // time to step away from it
      this.W.emit('letGo', b);
    }
    /** Let fly. `c` is the charge, 0 for the shortest hold up to 1 for a very hard throw. */
    fling(c = 0) {
      const b = this.held, p = this.W.player, wood = b.type === 'crate' || b.type === 'gem', big = b.type === 'crusher' || b.type === 'turret';
      this.held = null; this.charging = false; this.charge = 0; b.held = false; b.loose = true; b.thrown = 1.6; b.dir = p.face; b.hard = c > 0.8; b.tossed = true; b.weak = c < WEAK && !HEAVY[b.type] && !FRAIL[b.type]; b.flop = false;
      const [slow, fast] = wood ? [145, 450] : big ? [250, 480] : [340, 620], lift = wood ? -110 : big ? -70 + 150 * c : -70; // the big ones sink
      b.vx = p.face * (slow + (fast - slow) * (wood ? c ** 1.6 : c)) + p.vx * 0.35; // a short hold is a gentle lob
      b.vy = lift * (1 - 0.35 * c);
      this.push = 0.3;
      this.W.emit('fling', b);
    }
    /** Shots in front of his paw turn round and work for him. */
    turnShots() {
      const W = this.W, p = W.player;
      let any = false;
      for (const s of W.projectiles) {
        const dx = (s.x - p.x) * p.face;
        if (s.mine || s.ghost || s.delay > 0 || dx < -6 || dx > 62 || Math.abs(s.y - (p.y - 8)) > 26) continue;
        s.mine = true; s.vx = p.face * Math.max(190, Math.hypot(s.vx, s.vy) * 1.4); s.vy = 0;
        const B = W.boss; if (B && !B.dead) { const a = Math.atan2(B.y - B.h / 2 - s.y, B.x - s.x); s.vx = Math.cos(a) * 230; s.vy = Math.sin(a) * 230; }
         s.g = 0; s.life = 3; any = true;
        W.emit('turned', s);
      }
      return any;
    }

    /* ------------------------------ The body ------------------------------ */
    boxed(l, t, r, b) {
      const L = this.W.level;
      for (let ty = Math.floor(t / T); ty <= Math.floor((b - 0.01) / T); ty++) for (let tx = Math.floor(l / T); tx <= Math.floor((r - 0.01) / T); tx++) if (L.solid(tx, ty)) return true;
      return false;
    }
    /** Move through the level; returns which sides were hit. */
    shift(b, dx, dy, floors) {
      const hit = { x: false, y: false }, L = this.W.level, half = b.w / 2;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 7));
      for (let i = 0; i < steps; i++) {
        if (dx && !hit.x) {
          const x = b.x + dx / steps;
          if (this.boxed(x - half, b.y - b.h, x + half, b.y)) { hit.x = true; b.x = dx > 0 ? Math.floor((x + half) / T) * T - half : Math.ceil((x - half) / T) * T + half; if (this.boxed(b.x - half, b.y - b.h, b.x + half, b.y)) b.x = x - dx / steps; } else b.x = x;
        }
        if (dy && !hit.y) {
          const y = b.y + dy / steps;
          if (this.boxed(b.x - half, y - b.h, b.x + half, y)) { hit.y = true; if (dy > 0) b.y = Math.floor((y - 0.01) / T) * T; } else if (dy > 0 && floors) {
            const row = Math.floor(y / T), top = row * T;
            if (top >= b.y - 0.01) for (let tx = Math.floor((b.x - half) / T); tx <= Math.floor((b.x + half - 0.01) / T); tx++) if (L.get(tx, row) === PLANK) { hit.y = true; b.y = top; break; }
            if (!hit.y) for (const c of this.crates) if (c !== b && !c.held && Math.abs(c.x - b.x) < half + 6 && b.y <= c.y - 16 + 0.5 && y >= c.y - 16) { hit.y = true; hit.on = c; b.y = c.y - 16; break; }
            if (!hit.y) b.y = y;
          } else b.y = y;
        }
      }
      return hit;
    }
    knock(e, by) {
      if (e.dead || e.type === 'crusher' || e.type === 'ghost') return;
      if (e.held) { e.held = false; this.held = null; }
      e.loose = false; e.dead = true; e.deadT = 0; e.flung = true; e.dir = by && by.vx < 0 ? 1 : -1;
      this.W.emit('knock', e);
    }
    /** A foe set down gently carries on from where it stands. */
    wake(e, friendly) {
      const L = this.W.level, row = Math.round(e.y / T);
      let a = Math.floor(e.x / T), z = a;
      while (e.x - a * T < 6 * T && L.stand(a - 1, row) && !L.solid(a - 1, row - 1)) a--;
      while (z * T - e.x < 6 * T && L.stand(z + 1, row) && !L.solid(z + 1, row - 1)) z++;
      e.loose = false; e.mode = 0; e.s = 0; e.cool = 0; e.vx = e.vy = 0;
      e.def = Object.assign({}, e.def, { x: e.x, y: e.y, min: a * T, max: (z + 1) * T });
      if (friendly) { e.friendly = true; e.def.dir = e.dir; e.t00 = e.t; }
    }
    tumble(b, dt) {
      const W = this.W, L = W.level, was = b.vy, crate = b.type === 'crate' || b.type === 'gem';
      const wet = crate && L.get(Math.floor(b.x / T), Math.floor((b.y - 5) / T)) === WATER;
      if (wet) { // wood floats, a third of it under
        const col = Math.floor(b.x / T); let top = Math.floor((b.y - 5) / T);
        while (L.get(col, top - 1) === WATER) top--;
        b.vy += (clamp((top * T + 6 - b.y) * 5, -110, 60) - b.vy) * Math.min(1, 7 * dt); b.vx *= 1 - 1.6 * dt;
      } else b.vy = Math.min(420, b.vy + GRAVITY * L.gravity * dt);
      b.thrown = Math.max(0, b.thrown - dt);
      const ox = b.x, oy = b.y, pace = Math.abs(b.vx), hit = this.shift(b, b.vx * dt, b.vy * dt, true);
      if (crate) { b.deck.dx = b.x - ox; b.deck.dy = b.y - oy; }
      if (b.thrown > 0 || was > 150) for (const o of W.enemies) { // bowling
        if (o === b || o.dead || o.off || o.held || (o.loose && !o.flop) || o.type === 'crusher' || o.type === 'ghost' || !overlap(b, o, 1) || Math.abs(b.vx) + Math.abs(b.vy) < 90) continue;
        this.knock(o, b);
        if (crate && !b.hard) b.vx *= 0.8;
      }
      if (b.thrown > 0) {
        for (const o of this.targets) if (!o.hit && overlap(b, { x: o.x, y: o.y + 9, w: 18, h: 18 })) { this.bull(o); if (crate) { b.vx *= -0.2; b.thrown = 0; return; } }
        if (this.slug(b)) return;
      }
      const light = !HEAVY[b.type];
      if (light && L.get(Math.floor(b.x / T), Math.floor((b.y - 3) / T)) === SPIKE) { this.knock(b, b); return; }
      if (hit.x) {
        if (pace > 60) W.emit('bump', { x: b.x + Math.sign(b.vx) * b.w / 2, y: b.y - b.h / 2, vx: b.vx, type: b.type });
        if (b.hard || (b.type === 'crusher' && b.thrown > 0)) this.smash(b);
        if (b.type === 'crusher' && b.tossed) { this.wreck(b); return; }
        if (light && b.thrown > 0 && !b.weak && !b.flop) { this.knock(b, b); return; }
        b.vx *= -0.22;
      }
      if (hit.y && was >= 0) {
        if (was > 110) W.emit('bump', { x: b.x, y: b.y, vx: 0, type: b.type, heavy: !light });
        b.vy = 0;
        if (light) { this.landed(b, dt); return; }
        // Ice is slippery, but a plate always catches what lands on it.
        const caught = this.plates.some((q) => Math.abs(q.def.x - b.x) < 17 && Math.abs(q.def.y - b.y) < 3);
        // A thrown crusher skids a little way, then goes to pieces.
        if (b.type === 'crusher' && b.tossed && !caught && ((b.skid += dt) > (b.hard ? 0.34 : 0.12) || Math.abs(b.vx) < 60)) { this.wreck(b); return; }
        const drag = (caught ? 2600 : L.slippery ? 330 : 640) * dt;
        b.vx = Math.abs(b.vx) < drag ? 0 : b.vx - Math.sign(b.vx) * drag;
        if (b.vx) return;
        b.thrown = 0; b.hard = false;
        if (b.type === 'turret') this.wake(b, true);
        else if (b.type === 'crusher') { b.loose = false; b.inert = true; W.emit('slam', b); }
      } else if (hit.y) b.vy = 0;
      if (light && SWIMS[b.type]) { if (L.get(Math.floor(b.x / T), Math.floor((b.y - 4) / T)) === WATER && (b.weak || b.flop || b.thrown <= 0)) { W.emit('splash', { x: b.x, y: Math.floor((b.y - 4) / T) * T }); this.wake(b); return; } } else if (light && b.type !== 'spider' && b.thrown <= 0 && PBA.ENEMIES[b.type].flying) this.wake(b);
      if (b.y - b.h > L.pxH) { if (crate) { b.home(); W.emit('crateBack', b); } else if (b.type === 'crusher') { b.loose = false; b.dead = true; b.deadT = 0; } else this.knock(b, b); }
    }
    /** A foe comes down. A hard throw is the end of it; after a weak one, or
     *  when he only puts it down, it gets up and goes about its business. */
    landed(b, dt) {
      if (SWIMS[b.type] && (b.weak || b.flop || b.thrown <= 0)) { // out of water it can only flap about
        if (!b.flop) { b.flop = true; b.nap = 0.25; b.thrown = 0; b.weak = false; }
        b.t += dt; b.vx = 0; b.nap -= dt;
        if (b.nap <= 0) { b.nap = 0.32 + 0.3 * Math.abs(Math.sin(b.t * 7)); b.dir = Math.sin(b.t * 5) < 0 ? -1 : 1; b.vy = -130; b.vx = b.dir * 34; this.W.emit('flop', b); }
        return;
      }
      if (b.thrown > 0 && !b.weak) { this.knock(b, b); return; }
      if (!b.def.walks && b.type !== 'spider') { this.knock(b, b); return; }
      const rolled = b.weak && b.type === 'hedgehog';
      this.wake(b);
      if (b.type === 'spider') b.def.walks = true; // it has lost its thread
      if (rolled) { b.flip = 3.2; this.W.emit('flipped', b); }
    }
    wreck(b) { b.loose = false; b.dead = true; b.deadT = 0; b.wrecked = true; b.vx = b.vy = 0; b.thrown = 0; this.W.emit('wreck', b); }
    /** Bullseyes with numbers want to be hit in that order, or all go dark. */
    bull(o) {
      const all = this.targets.filter((q) => q.def.id === o.def.id);
      o.t = 0;
      if (o.def.order && o.def.order !== all.filter((q) => q.hit).length + 1) { for (const q of all) { q.hit = false; q.t = 0; q.no = 0.6; } this.W.emit('bullWrong', o); return; }
      o.hit = true; this.W.emit('bull', o);
    }
    /** A cracked wall gives way to a hard throw. */
    smash(b) {
      for (const c of this.cracks) {
        const d = c.def, x = (d.tx + d.w / 2) * T;
        if (c.broken || Math.abs(b.x - x) > (d.w * T + b.w) / 2 + 3 || b.y < d.ty * T || b.y - b.h > (d.ty + d.h) * T) continue;
        c.broken = true; this.fill(d, EMPTY);
        this.W.emit('smash', { x, y: (d.ty + d.h / 2) * T });
      }
    }
    /** Something thrown at a boss, or at the thing rolling after him. */
    slug(b) {
      const W = this.W, B = W.boss, c = W.chaser;
      if (B && !B.dead && !B.hidden && B.mode !== 'intro' && overlap(b, B)) {
        // Any thrown box hurts the king, and only a box does.
        if (B.safe <= 0 && (B.type === 'king' ? b.type === 'crate' : b.hard)) { B.hit(W); this.shatter(b); } else { b.vx *= -0.4; b.vy = -120; b.thrown = 0; W.emit('clang', { x: b.x, y: b.y - 8 }); }
        return true;
      }
      if (c && c.on && !c.over && Math.hypot(b.x - c.x, b.y - 8 - (c.y - W.level.chaser.r)) < W.level.chaser.r + 8) { c.stun = b.hard ? 2.4 : 1.4; W.emit('bonk', b); this.shatter(b); return true; }
      return false;
    }
    shatter(b) {
      if (b.type !== 'crate') { if (b.type !== 'gem') this.knock(b, b); return; }
      b.off = true; b.back = 5; b.loose = false; b.thrown = 0; b.vx = b.vy = 0;
      this.W.emit('splinter', b);
    }

    /* ------------------------------ Every step ---------------------------- */
    update(dt, input) {
      const W = this.W, p = W.player, L = W.level, live = p.state === 'play' && !p.barrel;
      this.push = Math.max(0, this.push - dt);
      this.glow = clamp(this.glow + (this.held || this.push > 0 ? 7 : -3) * dt, 0, 1);
      if (!live && this.held) this.drop();
      this.target = live && !this.held ? this.find() : null;
      if (live && input.forcePressed) this.press();
      if (this.charging && this.held) {
        const was = this.charge;
        if (input.force) {
          const had = this.hold;
          this.hold += dt; this.push = 0.3;
          if (this.hold > TAP) { if (had <= TAP) W.emit('charge', this.held); this.charge = Math.min(1, this.charge + dt / CHARGE); }
          if (was < 1 && this.charge >= 1) W.emit('charged', this.held);
        } else if (this.hold > TAP) this.fling(this.charge); else this.drop();
      }

      for (const b of this.bodies) {
        b.py = b.y;
        if (b.held) {
          const top = p.y - 22, tx = p.x + p.face * (12 + b.w / 2 + 4 - this.charge * 5), dx = tx - b.x, dy = top - b.y;
          this.shift(b, clamp(dx * 15, -400, 400) * dt, clamp(dy * 15, -400, 400) * dt, false);
          b.dir = p.face;
          b.far = Math.hypot(tx - b.x, top - b.y) > 60 ? b.far + dt : 0; // stuck behind something
          if (b.far > 0.6) { this.drop(); continue; }
          if (b.type === 'turret') { // make the guns switch sides
            b.gun -= dt; b.mode = b.gun < 0.2 ? 1 : 0;
            if (b.gun <= 0) { b.gun = 0.75; W.shoot({ kind: 'bolt', x: b.x + p.face * 10, y: b.y - 7, vx: p.face * 210, vy: 0, g: 0, r: 4, life: 2, mine: true }); }
          }
        } else if (b.off) { if (b.back && (b.back -= dt) <= 0) { b.home(); W.emit('crateBack', b); } } else if (b.loose && !b.dead && !b.socket && Math.abs(b.x - p.x) < 640) this.tumble(b, dt);
      }
      this.watchShots();
      this.tidy(dt);
      this.runDoors(dt);
    }
    /** Nothing a puzzle needs can be lost: stray crates and gems find their way
     *  home when he cannot reach them, and foes that are needed come back. */
    tidy(dt) {
      const W = this.W, p = W.player;
      for (const c of this.crates) {
        if (c.held || c.off || c.socket) continue;
        if (c.type === 'gem') for (const k of this.sockets) if (!k.full && k.def.hue === c.hue && Math.abs(k.x - c.x) < 16 && Math.abs(k.y - c.y + 6) < 20) this.plug(k, c);
        const near = Math.abs(c.x - p.x) < 640; // further off, nothing moves
        const used = (near && Math.abs(c.vx) > 6) || !c.away || (p.ride && p.ride.crate === c) || this.plates.some((q) => q.down && Math.abs(q.def.x - c.x) < 21 && Math.abs(q.def.y - c.y) < 4) || (Math.abs(c.x - p.x) < REACH && Math.abs(c.y - p.y) < 84 && this.clear(c));
        c.idle = used ? 0 : c.idle + dt;
        if (c.idle > 5) { c.home(); W.emit('crateBack', c); }
      }
      const h = this.held;
      if (h && h.type === 'gem') for (const k of this.sockets) if (!k.full && k.def.hue === h.hue && Math.abs(k.x - h.x) < 15 && Math.abs(k.y - h.y + 6) < 22) { this.held = null; this.charging = false; this.charge = 0; h.held = false; this.plug(k, h); }
      W.enemies.forEach((e, i) => {
        const d = e.first;
        if ((!d.again && !d.gang) || e.held || (d.gang && this.gangs.some((g) => g.done && g.id === d.gang))) return;
        let back = d.again && e.dead && e.deadT > 2.2;
        if (!e.dead && e.def !== d || e.inert || (e.loose && !e.dead)) { // moved by the bear, and still about
          const far = Math.abs(e.x - d.x) > 24 || Math.abs(e.y - d.y) > (e.type === 'crusher' ? d.drop : 0) + 24;
          const used = !far || (e.loose && Math.abs(e.vx) > 6 && Math.abs(e.x - p.x) < 640) || this.plates.some((q) => q.down && Math.abs(q.def.x - e.x) < 28 && Math.abs(q.def.y - e.y) < 4) || (Math.abs(e.x - p.x) < REACH && Math.abs(e.y - p.y) < 84 && this.clear(e));
          e.lost = used ? 0 : (e.lost || 0) + dt;
          back = back || e.lost > 6;
        }
        if (!back || (Math.abs(p.x - d.x) < 22 && Math.abs(p.y - d.y) < 30)) return; // never on top of him
        W.enemies[i] = new PBA.Enemy(d, i); W.emit('crateBack', W.enemies[i]);
      });
    }
    plug(k, c) { k.full = c; c.socket = k; c.x = k.x; c.y = k.y + 6; c.vx = c.vy = 0; c.thrown = 0; this.W.emit('plug', k); }
    watchShots() {
      const W = this.W, h = this.held;
      for (const s of W.projectiles) {
        if (s.life <= 0 || s.delay > 0) continue;
        const box = { x: s.x, y: s.y + s.r, w: s.r * 2, h: s.r * 2 };
        if (s.mine) {
          for (const o of this.targets) if (!o.hit && Math.abs(o.x - s.x) < 11 && Math.abs(o.y - s.y) < 11) { this.bull(o); s.life = 0; }
          const B = W.boss;
          if (B && !B.dead && !B.hidden && B.mode !== 'intro' && B.safe <= 0 && overlap(box, B)) { s.life = 0; W.emit('splat', s); B.chip = B.type === 'king' ? 0 : (B.chip || 0) + 1; // the king only minds boxes
            if (B.chip >= 3) { B.chip = 0; B.hit(W); } else W.emit('clang', { x: s.x, y: s.y }); }
          if (s.life > 0) for (const e of W.enemies) if (!e.dead && !e.off && !e.held && !e.friendly && !e.inert && e.type !== 'ghost' && overlap(box, e)) { s.life = 0; W.emit('splat', s); this.knock(e, s); break; }
          continue;
        }
        if (this.held && overlap(box, h, 1)) { s.life = 0; W.emit('splat', s); if (!HEAVY[h.type]) this.knock(h, s); continue; } // a shield
        for (const c of this.crates) if (!c.held && !c.off && c.type === 'crate' && overlap(box, c)) { s.life = 0; W.emit('splat', s); break; }
      }
    }
    setDoor(d, shut) {
      const L = this.W.level, D = d.def;
      this.fill(D.bridge ? D : { tx: D.tx, ty: D.ty - D.h, w: 1, h: D.h }, shut ? SOLID : EMPTY);
      d.shut = shut;
    }
    runDoors(dt) {
      const W = this.W, p = W.player, on = {};
      for (const q of this.plates) {
        const d = q.def, was = q.down, near = (o, m) => Math.abs(o.x - d.x) < m && Math.abs(o.y - d.y) < 3;
        if (Math.abs(d.x - p.x) > 700) continue;
        if (d.heavy) q.down = W.enemies.some((e) => (e.inert || e.friendly) && !e.held && !e.dead && near(e, 27));
        else q.down = (p.grounded && near(p, 16)) || this.crates.some((c) => !c.held && !c.off && c.type === 'crate' && near(c, 20)) || W.enemies.some((e) => !e.held && !e.dead && !PBA.ENEMIES[e.type].flying && near(e, 17)) || W.enemies.some((e) => (e.inert || e.friendly) && !e.held && !e.dead && near(e, 20));
        if (q.down !== was) W.emit(q.down ? 'plateDown' : 'plateUp', d);
        if (q.down) on[d.id] = (on[d.id] || 0) + 1;
      }
      const add = (id) => { on[id] = (on[id] || 0) + 1; };
      for (const o of this.targets) { o.t += dt; if (o.no > 0) o.no -= dt; if (o.hit) add(o.def.id); }
      for (const o of this.runes) if (o.left > 0) { o.left -= dt; add(o.def.id); }
      for (const o of this.sockets) if (o.full) add(o.def.id);
      for (const o of this.gangs) {
        if (!o.done && W.enemies.every((e) => (e.first || e.def).gang !== o.id || e.dead || e.friendly)) { o.done = true; W.emit('gang', p); }
        if (o.done) add(o.id);
      }
      for (const d of this.doors) {
        const D = d.def;
        if (!D.bridge && !d.passed) { // once he has been through, it stays open: nobody gets shut in
          const dx = p.x - (D.tx + 0.5) * T, by = Math.abs(dx) < 70 && p.y <= D.ty * T + 1 && p.y > (D.ty - D.h) * T, side = dx < -12 ? -1 : dx > 12 ? 1 : 0;
          if (!by) d.side = 0; else if (side) { if (d.side === -side) { d.passed = true; W.emit('latch', { x: (D.tx + 0.5) * T, y: D.ty * T }); } d.side = side; }
        }
        const go = d.passed || (on[D.id] || 0) >= D.need;
        d.on = on[D.id] || 0;
        const was = d.open;
        d.open = clamp(d.open + (go ? 3.4 : D.slow ? -0.8 : -5) * dt, 0, 1);
        if (go && !was) W.emit('door', { x: (D.tx + 0.5) * T, y: D.ty * T });
        const shut = D.bridge ? d.open > 0.4 : d.open < 0.55;
        if (D.bridge) { if (shut !== d.shut && !(shut && p.right > D.tx * T && p.left < (D.tx + D.w) * T && p.y > D.ty * T + 0.5 && p.top < (D.ty + D.h) * T)) this.setDoor(d, shut); } else if (shut !== d.shut && !(shut && Math.abs(p.x - (D.tx + 0.5) * T) < 14 && p.y <= D.ty * T && p.y > (D.ty - D.h) * T) && !(shut && this.crates.some((c) => !c.off && !c.socket && Math.abs(c.x - (D.tx + 0.5) * T) < 16 && c.y <= D.ty * T + 1 && c.y > (D.ty - D.h) * T))) this.setDoor(d, shut);
      }
    }

    /** The opening: floating in the tank until the experiment goes wrong. */
    scene(dt, input) {
      const c = this.cut, W = this.W, p = W.player, lab = W.level.lab;
      if (c.done) { c.after += dt; if (c.after > 1.5 && c.n < 6) { c.n = 6; W.emit('pepGone', { x: lab.pep, y: lab.y }); } return false; }
      c.t += dt;
      if ((input.jumpPressed || input.forcePressed) && c.t > 0.4) c.t = Math.max(c.t, 4.6);
      p.x = lab.tank; p.y = p.py = lab.y - 15 + Math.sin(c.t * 2.2) * 2; p.vx = p.vy = 0; p.grounded = false; p.anim = 'swim'; p.face = 1;
      const at = [1.3, 2.1, 2.8, 3.4, 5];
      if (c.n < 5 && c.t > at[c.n]) { c.n++; W.emit(c.n < 4 ? 'zap' : c.n === 4 ? 'rumble' : 'freed', p); }
      this.glow = c.n >= 4 ? 1 : c.n ? 0.5 + 0.5 * Math.sin(c.t * 20) : 0;
      if (c.n < 5) return true;
      c.done = true; p.vy = -250; p.vx = 70; p.airJumps = 1; p.invuln = 1.2; this.push = 0.8;
      return false;
    }
  }
  PBA.Force = Force;
})(typeof window !== 'undefined' ? window : globalThis);
