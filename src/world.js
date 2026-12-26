/* The simulation: player, enemies, platforms, pickups. No drawing, no audio and
 * no randomness here. It reports what happened through emit(name, data), which
 * keeps it deterministic and lets it run headless for testing. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const T = PBA.TILE;
  const K = PBA.TUNING;
  const { WATER, SPIKE, SAND } = PBA.TILES;
  const EDGE = 0.001;

  const approach = (v, target, amount) => (v < target ? Math.min(target, v + amount) : Math.max(target, v - amount));

  /* x is the horizontal centre, y is the feet. */
  class Player {
    constructor(spawn) {
      this.w = 10;
      this.h = 14;
      this.reset(spawn);
    }
    reset(spawn) {
      this.x = spawn.x; this.y = spawn.y;
      this.px = this.x; this.py = this.y;
      this.vx = 0; this.vy = 0;
      this.face = 1;
      this.grounded = true;
      this.ride = null;
      this.coyote = 0; this.buffer = 0; this.airJumps = 1;
      this.jumping = false; // true while the current rise can still be cut short
      this.hp = K.hearts;
      this.invuln = 0; this.lock = 0;
      this.state = 'play'; // play | dead | win
      this.stateT = 0;
      this.anim = 'idle'; this.animT = 0; this.idleT = 0;
      this.flipT = 0; this.landT = 0;
      this.squash = 0; // px: >0 squashed, <0 stretched
      this.stepT = 0;
      this.wet = false; this.slick = false; this.sunk = false;
      this.barrel = null; this.heldT = 0; this.blast = this.reach = 0; // inside / fired from a barrel
      this.exit = null; // portal just used, ignored until stepped away from
    }
    get left() { return this.x - this.w / 2; }
    get right() { return this.x + this.w / 2; }
    get top() { return this.y - this.h; }
  }

  /* One class for everything you can ride: sliding, circling, swinging,
   * crumbling, blinking, and vehicles on rails that leave when boarded. */
  class Platform {
    constructor(def) {
      this.def = def; this.w = def.w; this.crumble = !!def.crumble;
      this.dx = this.dy = 0; this.c = 0; this.gone = false; this.warn = false;
      this.d = 0; this.on = false; this.idle = 0;
      this.place(0); this.py = this.y;
    }
    place(t) {
      const d = this.def, a = Math.PI * 2 * (t / d.period + d.phase);
      if (d.crumble || d.blink) { this.x = d.x; this.y = d.y; } else if (d.orbit) {
        this.x = d.x + Math.cos(a) * d.orbit - this.w / 2; this.y = d.y + Math.sin(a) * d.orbit;
      } else if (d.swing) {
        const s = Math.sin(a) * d.angle;
        this.x = d.x + Math.sin(s) * d.swing - this.w / 2; this.y = d.y + Math.cos(s) * d.swing;
      } else if (d.rail) {
        let left = this.d, i = 1, n = 0;
        for (; i < d.rail.length; i++) { n = Math.hypot(d.rail[i][0] - d.rail[i - 1][0], d.rail[i][1] - d.rail[i - 1][1]); if (left <= n) break; left -= n; }
        if (i === d.rail.length) { i--; left = n; }
        const [x0, y0] = d.rail[i - 1], [x1, y1] = d.rail[i];
        this.x = x0 + ((x1 - x0) * left) / n; this.y = y0 + ((y1 - y0) * left) / n;
      } else {
        const u = 0.5 - 0.5 * Math.cos(a);
        this.x = d.x + (d.ax || 0) * u; this.y = d.y + (d.ay || 0) * u;
      }
    }
    home() { this.d = 0; this.on = false; this.idle = 0; this.c = 0; this.gone = false; }
    update(t, dt, ridden, emit) {
      const d = this.def, ox = this.x, oy = this.y;
      if (d.rail) {
        if (ridden && !this.on) { this.on = true; emit('board', this); }
        if (this.on) { this.d += d.speed * dt; this.idle = ridden ? 0 : this.idle + dt; if (this.idle > 4) this.home(); }
      }
      this.place(t);
      this.dx = this.x - ox; this.dy = this.y - oy; this.py = oy;
      if (Math.abs(this.dy) > 12) { this.dx = this.dy = 0; this.py = this.y; } // it went home: nobody is swept along
      if (d.blink) { const u = (t / d.period + d.phase) % 1; this.gone = u >= d.blink; this.warn = !this.gone && u > d.blink - 0.16; }
      if (!this.crumble) return;
      if (ridden && !this.c) { this.c = 0.0001; emit('crumble', this); }
      if (this.c) {
        this.c += dt;
        this.gone = this.c > K.crumbleTime;
        if (this.c > 2.6) { this.c = 0; this.gone = false; }
      }
    }
  }

  /* Blast barrel: may slide along a path and click through several aims. */
  class Barrel {
    constructor(def) { this.def = def; this.cool = 0; this.place(0); }
    place(t) {
      const d = this.def, u = 0.5 - 0.5 * Math.cos(Math.PI * 2 * (t / d.period + d.phase));
      this.x = d.x + d.ax * u; this.y = d.y + d.ay * u;
      this.angle = d.aims ? d.aims[Math.floor(t / d.beat + d.phase * d.aims.length) % d.aims.length] : d.angle;
    }
  }

  class World {
    constructor(level, emit) {
      this.level = level;
      this.emit = emit || (() => {});
      this.player = new Player(level.spawn);
      this.reset();
    }

    /** Full restart: nothing carries over. */
    reset() {
      const L = this.level;
      this.t = 0; // drives moving platforms
      this.time = 0; // completion clock
      this.deaths = 0;
      this.letters = L.letters.map((d) => ({ x: d.x, y: d.y, i: d.i, got: false }));
      this.barrels = L.barrels.map((d) => new Barrel(d));
      this.pep = L.peppermint ? { x: L.peppermint.x, y: L.peppermint.y, fate: L.peppermint.fate, vy: 0, stage: 0, t: 0 } : null;
      this.checkpoints = L.checkpoints.map((c) => ({ x: c.x, y: c.y, active: false, t: 0 }));
      this.platforms = L.platforms.map((d) => new Platform(d));
      this.springs = L.springs.map((d) => ({ x: d.x, y: d.y, t: 9 }));
      this.hearts = L.hearts.map((d) => ({ x: d.x, y: d.y, got: false }));
      this.respawnPoint = L.spawn;
      this.collected = 0; // bit per letter
      this.finished = false;
      this.force = L.force ? new PBA.Force(this) : null;
      this.spawnEnemies();
      this.player.reset(this.respawnPoint);
      this.resetHunters(false);
    }
    spawnEnemies() {
      this.enemies = this.level.enemies.map((d, i) => new PBA.Enemy(d, i));
      this.boss = this.level.boss ? new PBA.Boss(this.level.boss) : null;
      this.projectiles = [];
    }
    /** The rising flood and the rolling thing start well behind the bear. */
    resetHunters(again) {
      const L = this.level, at = this.respawnPoint;
      this.flood = L.flood ? { y: again ? Math.min(L.flood.y, at.y + 8 * T) : L.flood.y, on: false, wait: again ? 1.2 : 1e9 } : null;
      this.chaser = L.chaser ? { x: again ? Math.max(L.chaser.start, at.x - 200) : L.chaser.start, y: at.y, on: false, wait: again ? 0.9 : 1e9, over: false } : null;
    }
    /** Add a projectile: { kind, x, y, vx, vy, g, r, delay, life, ghost } */
    shoot(o) {
      this.projectiles.push(Object.assign({ t: 0, delay: 0, life: 5, ghost: false, r: 4 }, o));
      this.emit('shoot', o);
    }
    /** Two low waves that roll away from a heavy landing. */
    ripples(x, y, speed) {
      for (const d of [-1, 1]) this.projectiles.push({ kind: 'ripple', x: x + d * 20, y: y - 5, vx: d * speed, vy: 0, g: 0, r: 4, t: 0, delay: 0, life: 1.5, ghost: true });
    }

    /** Back to the last flag. Letters stay collected; enemies return. */
    respawn() {
      this.spawnEnemies();
      this.player.reset(this.respawnPoint);
      this.resetHunters(true);
      if (this.force) this.force.respawn();
      for (const pl of this.platforms) if (pl.def.rail || pl.crumble) pl.home();
      for (const o of this.level.portals) if (Math.hypot(o.x - this.player.x, o.y - this.player.y) < 30) this.player.exit = { x: o.x, y: o.y }; // not straight into a doorway
      this.player.invuln = 0.6;
      this.emit('respawn', this.player);
    }

    /** input: { left, right, down, jump, jumpPressed, forcePressed } */
    step(dt, input) {
      const p = this.player;
      this.t += dt;
      this.jumpHeld = !!input.jump;
      const F = this.force;
      if (F && F.cut && F.scene(dt, input)) { this.player.animT += dt; return; }
      if (!this.finished) this.time += dt;
      if (this.player.ride && this.player.ride.gone) this.player.ride = null;
      for (const pl of this.platforms) pl.update(this.t, dt, this.player.ride === pl, this.emit);
      for (const b of this.barrels) { b.place(this.t); b.cool = Math.max(0, b.cool - dt); }
      for (const sp of this.springs) sp.t += dt;
      for (const c of this.checkpoints) if (c.active) c.t += dt;
      for (const e of this.enemies) { // creatures more than a screen away only keep time
        if ((e.held || e.loose || e.inert) && !e.dead) continue; // in the bear's grip
        if (Math.abs(e.x - p.x) > 460 || Math.abs(e.y - p.y) > 420) { if (!e.dead) e.t += dt; e.py = e.y; } else e.update(dt, this);
      }
      if (this.boss) this.boss.update(dt, this);
      this.moveProjectiles(dt);
      if (F) F.update(dt, input);

      p.px = p.x; p.py = p.y;
      p.stateT += dt; p.animT += dt;
      p.squash = approach(p.squash, 0, 22 * dt);
      if (p.state === 'dead') {
        if (p.deathKind !== 'pit') { p.vy = Math.min(K.maxFall, p.vy + 900 * dt); p.y += p.vy * dt; }
        return;
      }
      this.movePlayer(dt, p.state === 'win' ? {} : input);
      if (this.pep) this.freePeppermint(dt);
      if (p.state === 'play') {
        if (!p.barrel) {
          this.touchEnemies();
          if (p.state === 'play') this.touchBoss();
          if (p.state === 'play') this.touchHazards();
          if (p.state === 'play') this.touchGadgets();
        }
        if (p.state === 'play') this.touchPickups();
        if (p.state === 'play') this.moveHunters(dt);
        if (p.state === 'play' && p.top > this.level.pxH + 8) this.kill('pit');
      }
      this.animate(dt);
    }

    movePlayer(dt, input) {
      const p = this.player;
      p.invuln = Math.max(0, p.invuln - dt);
      p.lock = Math.max(0, p.lock - dt);
      p.landT = Math.max(0, p.landT - dt);
      p.flipT = Math.max(0, p.flipT - dt);

      if (p.barrel) { this.holdBarrel(dt, input); return; }
      if (p.blast > 0) { this.flyBlast(dt); return; }

      // Ride first, so the platform's own motion never fights the landing test.
      if (p.ride) {
        this.moveX(p.ride.dx);
        const y = this.carry(p.ride.y);
        if (y !== p.ride.y) p.ride = null; // set down on the ground, or stopped by the roof
        p.y = p.py = y;
      }

      const L = this.level, wasWet = p.wet;
      p.wet = L.get(Math.floor(p.x / T), Math.floor((p.y - 6) / T)) === WATER;
      p.sunk = L.get(Math.floor(p.x / T), Math.floor((p.y - 3) / T)) === SAND;
      if (p.sunk && L.get(Math.floor(p.x / T), Math.floor((p.top - 9) / T)) === SAND) { this.kill('sand'); return; }
      if (p.wet !== wasWet) this.emit('splash', { x: p.x, y: Math.round((p.y - 6) / T) * T });

      const want = p.lock > 0 ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (want) {
        p.face = want;
        const turning = p.vx * want < 0 ? 1.6 : 1;
        const accel = p.wet ? K.swimAccel : !p.grounded ? K.airAccel : p.slick ? K.iceAccel : K.groundAccel;
        p.vx = approach(p.vx, want * (p.wet ? K.swimSpeed : p.sunk ? K.sandSpeed : K.runSpeed), accel * turning * dt);
      } else if (p.lock <= 0) {
        p.vx = approach(p.vx, 0, (p.wet ? K.swimAccel : !p.grounded ? K.airDecel : p.slick ? K.iceDecel : K.groundDecel) * dt);
      }

      p.coyote = p.grounded ? K.coyote : Math.max(0, p.coyote - dt);
      p.buffer = input.jumpPressed ? K.jumpBuffer : Math.max(0, p.buffer - dt);
      if (p.buffer > 0 && p.lock <= 0) {
        if (p.wet) this.stroke();
        else if (p.sunk) this.hop();
        else if (p.coyote > 0) this.jump(false);
        // Just above the ground, hold the press for a real jump instead of
        // wasting the double jump a few pixels early.
        else if (p.airJumps > 0 && !(p.vy > 60 && this.groundWithin(p.vy * 0.06))) this.jump(true);
      }
      if (p.jumping && !input.jump) {
        if (p.vy < 0) p.vy *= K.jumpCut;
        p.jumping = false;
      }
      if (p.vy >= 0) p.jumping = false;

      let g = p.vy < 0 ? K.gravityUp : K.gravityDown;
      if (input.jump && !p.grounded && Math.abs(p.vy) < K.apexSpeed) g *= K.apexGravity;
      if (p.wet) {
        // Buoyant: sink slowly, and shed the speed of a dive.
        p.vy += K.swimGravity * dt;
        if (p.vy > K.swimSink) p.vy = approach(p.vy, K.swimSink, 1500 * dt);
        p.airJumps = 1;
      } else p.vy = Math.min(K.maxFall * (0.5 + 0.5 * L.gravity), p.vy + g * L.gravity * dt);
      if (p.sunk) { p.airJumps = 1; if (p.vy > K.sandSink) p.vy = K.sandSink; }
      for (const w of L.winds) {
        if (p.x < w.x || p.x > w.x + w.w || p.y - 6 < w.y || p.y - 6 > w.y + w.h || !PBA.blowing(w, this.t)) continue;
        if (w.vy) { p.vy = approach(p.vy, w.vy, 1900 * dt); p.airJumps = 1; if (w.vy < 0 && p.grounded) { p.grounded = false; p.ride = null; } }
        if (w.vx) this.moveX(w.vx * dt);
      }
      if (p.grounded) for (const b of L.belts) if (Math.abs(p.y - b.y) < 1 && p.x > b.x && p.x < b.x + b.w) this.moveX(b.v * dt);

      this.moveX(p.vx * dt);
      const fall = p.vy, was = p.grounded;
      this.moveY(p.vy * dt);
      if (p.grounded) {
        p.airJumps = 1;
        p.flipT = 0;
        if (!was) {
          p.landT = 0.12;
          p.squash = Math.min(4, 1 + fall / 90);
          this.emit('land', { x: p.x, y: p.y, speed: fall });
        }
      }
    }

    /** How far a ride can really take him: never into the ground or a roof. */
    carry(y) {
      const p = this.player, L = this.level, down = y > p.y;
      if (Math.abs(y - p.y) > 12) return p.y; // the crate under him went home without him
      const row = Math.floor((down ? y - EDGE : y - p.h) / T);
      for (let tx = Math.floor(p.left / T); tx <= Math.floor((p.right - EDGE) / T); tx++) if (L.solid(tx, row)) return down ? (row * T >= p.y - 1 ? row * T : p.y) : p.y;
      return y;
    }
    jump(isDouble) {
      const p = this.player;
      p.buffer = 0; p.coyote = 0;
      p.vy = -(isDouble ? K.doubleJumpSpeed : K.jumpSpeed);
      p.grounded = false; p.ride = null; p.jumping = true;
      p.squash = -3;
      if (isDouble) { p.airJumps--; p.flipT = 0.34; }
      this.emit(isDouble ? 'doubleJump' : 'jump', { x: p.x, y: p.y });
    }

    /** A desperate little hop out of quicksand. */
    hop() {
      const p = this.player;
      const free = this.level.get(Math.floor(p.x / T), Math.floor((p.y - 9) / T)) !== SAND;
      p.buffer = 0; p.vy = -(free ? K.sandHop * 1.25 : K.sandHop * 0.6); p.jumping = false; p.squash = -2;
      this.emit('sandhop', { x: p.x, y: p.y });
    }

    /* Barrels: the bear waits inside, then flies dead straight. */
    holdBarrel(dt, input) {
      const p = this.player, b = p.barrel;
      p.x = b.x; p.y = b.y + 7; p.py = p.y; p.vx = p.vy = 0; p.grounded = false; p.airJumps = 1;
      p.heldT += dt;
      p.buffer = input.jumpPressed ? K.jumpBuffer : Math.max(0, p.buffer - dt);
      if (!(b.def.auto ? p.heldT > 0.28 : p.buffer > 0 && p.heldT > 0.1)) return;
      const a = (b.angle * Math.PI) / 180;
      p.buffer = 0; p.barrel = null; b.cool = 0.45; p.jumping = false; p.ride = null;
      p.vx = Math.cos(a) * K.blastSpeed; p.vy = -Math.sin(a) * K.blastSpeed;
      if (Math.abs(p.vx) < 1) p.vx = 0;
      if (Math.abs(p.vy) < 1) p.vy = 0;
      if (p.vx) p.face = Math.sign(p.vx);
      p.blast = (b.def.range * T) / K.blastSpeed; p.reach = 0.3; p.flipT = p.blast + 0.1;
      this.emit('blast', { x: b.x, y: b.y, angle: b.angle });
    }
    flyBlast(dt) {
      const p = this.player, vx = p.vx, vy = p.vy;
      p.blast -= dt; p.grounded = false;
      // A shot aimed near enough at another barrel always gets there: it flies
      // on for as long as it takes, and bends a little to meet the barrel.
      const s = K.blastSpeed; let goal = null;
      for (const b of this.barrels) {
        const dx = b.x - p.x, dy = b.y - (p.y - 7), on = (dx * vx + dy * vy) / s, off = (dx * vy - dy * vx) / s; // ahead, and to the side
        if (b.cool <= 0 && on > 0 && Math.abs(off) < 34 && on < (Math.max(0, p.blast) + p.reach) * s && (!goal || on < goal.on)) goal = { on, off };
      }
      if (p.blast <= 0 && p.reach > 0 && goal) { p.blast = dt; p.reach -= dt; }
      const side = goal ? Math.max(-150, Math.min(150, (goal.off / Math.max(14, goal.on)) * s)) : 0, sx = (vy / s) * side, sy = (-vx / s) * side;
      if (vx + sx) { this.moveX((vx + sx) * dt); }
      if (vy + sy) { this.moveY((vy + sy) * dt); }
      if (p.vx !== vx || p.vy !== vy || p.grounded) p.blast = 0;
      if (p.blast > 0) return;
      p.blast = 0; p.airJumps = 1; p.vx *= 0.72; p.vy *= 0.55; p.flipT = Math.min(p.flipT, 0.2);
    }

    /** Swim stroke. With the head above water it becomes a proper jump out. */
    stroke() {
      const p = this.player;
      const surface = this.level.get(Math.floor(p.x / T), Math.floor((p.top - 3) / T)) !== WATER;
      if (surface) { this.jump(false); return; }
      p.buffer = 0; p.vy = -K.swimStroke; p.jumping = false; p.squash = -2; p.strokeT = 0.25;
      this.emit('stroke', { x: p.x, y: p.y });
    }

    moveX(dx) {
      if (!dx) return;
      const p = this.player, L = this.level, dir = Math.sign(dx);
      p.x += dx;
      const lead = dir > 0 ? p.right - EDGE : p.left;
      const tx = Math.floor(lead / T);
      const y0 = Math.floor(p.top / T), y1 = Math.floor((p.y - EDGE) / T);
      for (let ty = y0; ty <= y1; ty++) {
        if (!L.solid(tx, ty)) continue;
        p.x = dir > 0 ? tx * T - p.w / 2 : (tx + 1) * T + p.w / 2;
        if (p.vx * dir > 0) p.vx = 0;
        return;
      }
    }

    moveY(dy) {
      const p = this.player, L = this.level, before = p.y;
      p.grounded = false; p.ride = null;
      p.y += dy;
      if (dy >= 0) {
        const hit = this.floorBetween(before, p.y);
        if (hit) {
          p.y = hit.y; p.vy = 0; p.grounded = true; p.ride = hit.platform;
          p.slick = hit.slick;
        }
        return;
      }
      const ty = Math.floor(p.top / T);
      const blocked = (l, r) => {
        for (let tx = Math.floor(l / T); tx <= Math.floor((r - EDGE) / T); tx++) if (L.solid(tx, ty)) return true;
        return false;
      };
      if (!blocked(p.left, p.right)) return;
      // Clipping a corner by a few pixels slides the bear around it.
      for (let n = 1; n <= 4; n++)
        for (const s of [n, -n]) if (!blocked(p.left + s, p.right + s)) { p.x += s; return; }
      p.y = (ty + 1) * T + p.h;
      p.vy = 0;
    }

    /** Highest floor crossed while the feet move from y0 down to y1. */
    floorBetween(y0, y1) {
      const p = this.player, L = this.level;
      let best = null;
      for (let ty = Math.floor(y0 / T); ty <= Math.floor(y1 / T); ty++) {
        const top = ty * T;
        if (top < y0 - 0.01) continue;
        for (let tx = Math.floor(p.left / T); tx <= Math.floor((p.right - EDGE) / T); tx++) {
          if (L.stand(tx, ty)) { best = { y: top, platform: null, slick: L.slippery && L.solid(tx, ty) }; break; }
        }
        if (best) break;
      }
      for (const list of [this.platforms, this.force ? this.force.decks : []]) for (const pl of list) {
        if (pl.gone || p.right <= pl.x || p.left >= pl.x + pl.w) continue;
        // Compare with where the platform was, so a rising one still catches.
        if (y0 <= Math.max(pl.y, pl.py) + 0.01 && y1 >= pl.y && (!best || pl.y < best.y)) best = { y: pl.y, platform: pl, slick: false };
      }
      return best;
    }
    groundWithin(dist) { return !!this.floorBetween(this.player.y, this.player.y + dist); }

    touchEnemies() {
      const p = this.player;
      for (const e of this.enemies) {
        if (e.dead || e.off || e.held || (e.loose && !e.flop) || e.inert || e.friendly) continue;
        if (Math.abs(p.x - e.x) >= (p.w + e.w) / 2 || p.y <= e.top || p.top >= e.y) continue;
        // A stomp needs both: moving down, and feet above the enemy last frame.
        const above = p.py <= e.py - e.h + 5;
        if (e.type === 'mummy' && e.mode === 3) continue; // a heap of bandages
        if (p.vy > 0 && !p.grounded && above && !e.spiky) {
          if (e.type === 'mummy') { e.mode = 3; e.s = 0; } else { e.dead = true; e.loose = e.flop = false; }
          p.y = e.top;
          p.vy = -(this.jumpHeld ? K.stompBounceHeld : K.stompBounce);
          p.jumping = false; p.airJumps = 1; p.flipT = 0; p.squash = -3;
          this.emit('stomp', e);
        } else if (p.invuln <= 0 && !e.flop && !(e.flip > 0) && !(e.daze > 0)) {
          this.hurt(e);
          return;
        }
      }
    }

    touchBoss() {
      const p = this.player, b = this.boss;
      if (!b) return;
      if (b.dead) {
        if (b.deadT > 2.2 && p.grounded && (!this.pep || this.pep.stage > 3)) this.finish(this.pep || b);
        return;
      }
      if (b.beam && p.invuln <= 0 && Math.abs(p.x - b.x) < 11 && p.y > b.y) { this.hurt(b); return; }
      if (b.hidden || Math.abs(p.x - b.x) >= (p.w + b.w) / 2 || p.y <= b.top || p.top >= b.y) return;
      if (p.vy > 0 && !p.grounded && p.py <= b.py - b.h + 9) {
        const away = p.x < b.x ? -1 : 1;
        if (b.type === 'king' && p.invuln <= 0 && b.mode !== 'intro') { p.y = b.top; this.emit('clang', { x: p.x, y: p.y }); this.hurt(b); return; } // that crown has points
        p.y = b.top; p.vy = -K.stompBounceHeld; p.vx = away * 110;
        p.jumping = false; p.airJumps = 1; p.flipT = 0; p.squash = -3;
        if (b.open && b.safe <= 0 && b.type !== 'king') b.hit(this);
        else this.emit('clang', { x: p.x, y: p.y });
      } else if (p.invuln <= 0 && b.safe <= 0 && b.mode !== 'intro') this.hurt(b);
    }

    moveProjectiles(dt) {
      const L = this.level;
      for (const s of this.projectiles) {
        s.t += dt;
        if (s.delay > 0) { s.delay -= dt; continue; }
        s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        s.life -= dt;
        if (!s.ghost && (s.vy > 0 || !s.g) && L.solid(Math.floor(s.x / T), Math.floor((s.y + s.r) / T))) { s.life = 0; this.emit('splat', s); }
      }
      if (this.projectiles.some((s) => s.life <= 0)) this.projectiles = this.projectiles.filter((s) => s.life > 0);
    }

    touchHazards() {
      const p = this.player, L = this.level;
      for (const s of this.springs) {
        if (Math.abs(p.x - s.x) > 10 || p.vy < 0 || p.y < s.y - 8 || p.y > s.y + 1) continue;
        p.vy = -K.springSpeed; p.grounded = false; p.ride = null; p.jumping = false; p.coyote = 0;
        p.airJumps = 1; p.squash = -4; p.flipT = 0; s.t = 0;
        this.emit('spring', s);
      }
      if (p.invuln > 0) return;
      for (const s of this.projectiles) if (s.delay <= 0 && !s.mine && Math.abs(p.x - s.x) < 4 + s.r && s.y + s.r > p.top + 1 && s.y - s.r < p.y) {
        if (!s.ghost) { s.life = 0; this.emit('splat', s); }
        this.hurt(s);
        return;
      }
      // Spikes: a slightly smaller box than the bear, tested against the points.
      const x0 = p.x - 3.5, x1 = p.x + 3.5, y0 = p.top + 3, y1 = p.y - 1;
      for (let ty = Math.floor(y0 / T); ty <= Math.floor(y1 / T); ty++) for (let tx = Math.floor(x0 / T); tx <= Math.floor(x1 / T); tx++) {
        if (L.get(tx, ty) !== SPIKE) continue;
        const d = L.spikeDir(tx, ty), l = tx * T, t = ty * T;
        if (d === 'up' ? y1 > t + 5 : d === 'down' ? y0 < t + 10 : d === 'right' ? x0 < l + 10 : x1 > l + 5) {
          this.hurt({ x: d === 'right' ? p.x - 1 : d === 'left' ? p.x + 1 : p.x + (p.vx < 0 ? -1 : 1), down: d === 'down' });
          return;
        }
      }
      for (const b of L.bars) {
        const reach = b.n * 9 + 12;
        if (Math.abs(b.x - p.x) > reach || Math.abs(b.y - p.y) > reach + 14) continue;
        for (let k = 0; k < b.arms; k++) {
          const a = Math.PI * 2 * (this.t / b.period + b.phase + k / b.arms), c = Math.cos(a), s = Math.sin(a);
          for (let i = 1; i <= b.n; i++) if (Math.abs(b.x + c * i * 9 - p.x) < 7 && Math.abs(b.y + s * i * 9 - (p.y - 7)) < 9) { this.hurt({ x: b.x + c * i * 9 }); return; }
        }
      }
    }

    /** Barrels and portals. */
    touchGadgets() {
      const p = this.player;
      for (const b of this.barrels) if (b.cool <= 0 && Math.abs(b.x - p.x) < 18 && Math.abs(b.y - (p.y - 7)) < 20) {
        p.barrel = b; p.heldT = 0; p.blast = 0; p.buffer = 0; p.vx = p.vy = 0; p.ride = null; p.grounded = false; p.lock = 0;
        this.emit('barrel', b);
        return;
      }
      if (p.exit && Math.hypot(p.exit.x - p.x, p.exit.y - p.y) > 20) p.exit = null;
      if (!p.exit) for (const o of this.level.portals) if (Math.abs(o.x - p.x) < 9 && Math.abs(o.y - 10 - (p.y - 7)) < 14) {
        this.emit('portal', { x: p.x, y: p.y - 8, hue: o.hue });
        p.x = o.tx; p.y = p.py = o.ty; p.ride = null; p.vy = Math.min(0, p.vy); p.exit = { x: o.tx, y: o.ty };
        this.emit('portal', { x: p.x, y: p.y - 8, hue: o.hue, out: true });
        return;
      }
    }

    /** The flood below and the boulder behind. Both speed up to keep close. */
    moveHunters(dt) {
      const p = this.player, L = this.level, f = this.flood, c = this.chaser;
      if (f) {
        f.wait -= dt;
        if (!f.on && (f.wait < 0 || p.y < L.flood.trigger)) { f.on = true; this.emit('rumble', p); }
        if (f.on && f.y > L.flood.top && !(L.holds.some((h) => f.y <= h.y && p.y > h.top))) f.y -= L.flood.speed * (f.y - p.y > 9 * T ? 2.4 : 1) * dt;
        if (p.y - 5 > f.y) { this.kill('flood'); return; }
      }
      if (c && !c.over) {
        c.wait -= dt;
        if (!c.on && (c.wait < 0 || p.x > L.chaser.start + 190)) { c.on = true; this.emit('rumble', p); }
        const row = L.floors[Math.floor(c.x / T)], to = row ? row * T : c.y;
        c.y += Math.max(-240 * dt, Math.min(240 * dt, to - c.y));
        if (!c.on) return;
        if (c.stun > 0) { c.stun -= dt; if (Math.hypot(p.x - c.x, p.y - 7 - (c.y - L.chaser.r)) < L.chaser.r - 3) this.kill('chaser'); return; }
        c.x += L.chaser.speed * (p.x - c.x > 200 ? 1.7 : 1) * dt;
        if (c.x > L.chaser.end) { c.over = true; this.emit('chaserEnd', { x: c.x, y: c.y - L.chaser.r, big: true }); return; }
        if (p.barrel) return;
        if (Math.hypot(p.x - c.x, p.y - 7 - (c.y - L.chaser.r)) < L.chaser.r + 1 || p.x < c.x - L.chaser.r) this.kill('chaser');
      }
    }

    /** Peppermint in her ice block. Beaten boss: she breaks out, or (after the
     *  Yeti) a flying saucer steals her, ice and all. */
    freePeppermint(dt) {
      const o = this.pep, b = this.boss, p = this.player, floor = b.floor;
      if (!b.dead) return;
      o.t += dt;
      if (o.fate === 'ufo') {
        if (o.stage === 0 && o.t > 1.2) { o.stage = 1; o.t = 0; this.emit('ufo', o); }
        if (o.stage === 1 && o.t > 1) { o.stage = 2; o.t = 0; }
        if (o.stage === 2) { o.y -= 62 * dt; if (o.t > 1.9) o.stage = 4; }
        return;
      }
      if (o.stage === 0 && o.t > 1) { o.stage = 1; o.t = 0; this.emit('crack', o); }
      if (o.stage === 1 && o.t > 0.9) { o.stage = 2; o.t = 0; o.vy = -190; this.emit('shatter', o); }
      if (o.stage === 2) {
        o.vy += 800 * dt; o.y += o.vy * dt;
        const rest = o.ledge === undefined ? floor : o.ledge;
        if (o.vy > 0 && o.y >= rest) { o.y = rest; o.stage = 3; o.t = 0; }
      }
      if (o.stage === 3) { // straight to her bear, hopping up if he waits on a ledge
        const L = this.level, holds = (x, y) => L.stand(Math.floor(x / T), Math.floor((y + 1) / T));
        if (o.y < floor - 1 && !holds(o.x, o.y)) { o.stage = 2; o.vy = 0; o.ledge = undefined; return; }
        if (!p.grounded) return;
        const near = o.x < p.x ? -16 : 16, spot = p.x + (holds(p.x + near, p.y) ? near : -near), gap = spot - o.x;
        if (Math.abs(gap) > 2) o.x += Math.sign(gap) * Math.min(Math.abs(gap), 74 * dt);
        else if (o.y > p.y + 4) { o.stage = 2; o.ledge = p.y; o.vy = -Math.sqrt(1600 * (o.y - p.y + 14)); }
        else if (Math.abs(o.y - p.y) < 5) o.stage = 4;
      }
    }

    hurt(e) {
      const p = this.player;
      p.hp--;
      if (p.hp <= 0) return this.kill('enemy');
      const away = p.x < e.x ? -1 : 1;
      p.vx = away * 120; p.vy = e.down ? 60 : -170; p.blast = 0;
      p.grounded = false; p.ride = null; p.jumping = false;
      p.lock = K.hurtLock; p.invuln = K.invulnerable; p.flipT = 0;
      this.emit('hurt', { x: p.x, y: p.y - 8 });
    }

    kill(kind) {
      const p = this.player;
      p.hp = 0; p.state = 'dead'; p.stateT = 0; p.deathKind = kind;
      p.barrel = null; p.blast = 0;
      p.vx = 0; p.vy = -260; p.anim = 'die'; p.animT = 0; p.ride = null; p.grounded = false;
      this.deaths++;
      this.emit('die', { x: p.x, y: p.y, kind });
    }

    touchPickups() {
      const p = this.player, cx = p.x, cy = p.y - 7;
      const near = (o, rx, ry) => Math.abs(o.x - cx) < rx && Math.abs(o.y - cy) < ry;
      for (const d of this.letters) if (!d.got && near(d, 13, 15)) {
        d.got = true; this.collected |= 1 << d.i;
        this.emit('letter', d);
      }
      for (const c of this.checkpoints) if (!c.active && Math.abs(c.x - cx) < 12 && Math.abs(c.y - p.y) < 40) {
        c.active = true; c.t = 0;
        this.respawnPoint = { x: c.x, y: c.y };
        p.hp = K.hearts;
        this.emit('checkpoint', c);
      }
      for (const h of this.hearts) if (!h.got && p.hp < K.hearts && near(h, 11, 13)) {
        h.got = true; p.hp++;
        this.emit('heart', h);
      }
      const g = this.level.goal;
      if (g && p.grounded && Math.abs(p.y - g.y) < 40 && (this.level.tall ? Math.abs(cx - g.x) < 15 : cx > g.x - 14)) this.finish(g);
    }
    finish(at) {
      const p = this.player;
      this.finished = true;
      p.state = 'win'; p.stateT = 0; p.vx = 0; p.face = this.pep && this.pep.x < p.x ? -1 : 1; p.invuln = 0;
      this.emit('goal', at);
    }

    animate(dt) {
      const p = this.player;
      let a;
      if (p.state === 'win') a = !p.grounded || Math.abs(p.vx) >= 5 ? 'run' : this.pep && this.pep.fate === 'ufo' ? 'idle' : 'cheer'; // nothing to cheer about while she is gone
      else if (p.barrel) a = 'idle';
      else if (p.lock > 0) a = 'hurt';
      else if (p.wet && !p.grounded) a = 'swim';
      else if (!p.grounded) a = p.flipT > 0 ? 'flip' : p.vy < 20 ? 'jump' : 'fall';
      else if (Math.abs(p.vx) > 12) a = 'run';
      else if (this.force && (this.force.held || this.force.push > 0)) a = 'push';
      else a = p.landT > 0 ? 'land' : 'idle';
      if (a !== p.anim) { p.anim = a; p.animT = 0; }
      p.idleT = a === 'idle' ? p.idleT + dt : 0;
      if (a === 'run') {
        p.stepT += dt;
        if (p.stepT > 2 / 11) /* one footfall of the run animation */ { p.stepT = 0; this.emit('footstep', p); }
      }
    }
  }

  /** Gusty winds blow for the first half of their cycle. */
  PBA.blowing = (w, t) => !w.gust || (t / w.gust + w.phase) % 1 < 0.5;
  PBA.World = World;
})(typeof window !== 'undefined' ? window : globalThis);
