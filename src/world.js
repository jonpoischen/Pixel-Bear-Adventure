/* The simulation: player, enemies, platforms, pickups. No drawing, no audio and
 * no randomness here. It reports what happened through emit(name, data), which
 * keeps it deterministic and lets it run headless for testing. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const T = PBA.TILE;
  const K = PBA.TUNING;
  const { WATER, SPIKE } = PBA.TILES;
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
      this.wet = false; this.slick = false;
    }
    get left() { return this.x - this.w / 2; }
    get right() { return this.x + this.w / 2; }
    get top() { return this.y - this.h; }
  }

  /* Moves along its path, or (crumble) shakes and drops away once stood on. */
  class Platform {
    constructor(def) {
      this.def = def; this.w = def.w; this.crumble = !!def.crumble;
      this.dx = this.dy = 0; this.c = 0; this.gone = false;
      this.place(0); this.py = this.y;
    }
    place(t) {
      const d = this.def, u = this.crumble ? 0 : 0.5 - 0.5 * Math.cos(Math.PI * 2 * (t / d.period + d.phase));
      this.x = d.x + (d.ax || 0) * u; this.y = d.y + (d.ay || 0) * u;
    }
    update(t, dt, ridden, emit) {
      const ox = this.x, oy = this.y;
      this.place(t);
      this.dx = this.x - ox; this.dy = this.y - oy; this.py = oy;
      if (!this.crumble) return;
      if (ridden && !this.c) { this.c = 0.0001; emit('crumble', this); }
      if (this.c) {
        this.c += dt;
        this.gone = this.c > 0.6;
        if (this.c > 3) { this.c = 0; this.gone = false; }
      }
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
      this.drops = L.drops.map((d) => ({ x: d.x, y: d.y, got: false }));
      this.pots = L.pots.map((d) => ({ x: d.x, y: d.y, got: false }));
      this.checkpoints = L.checkpoints.map((c) => ({ x: c.x, y: c.y, active: false, t: 0 }));
      this.platforms = L.platforms.map((d) => new Platform(d));
      this.springs = L.springs.map((d) => ({ x: d.x, y: d.y, t: 9 }));
      this.hearts = L.hearts.map((d) => ({ x: d.x, y: d.y, got: false }));
      this.respawnPoint = L.spawn;
      this.collected = 0;
      this.secretFound = false;
      this.finished = false;
      this.spawnEnemies();
      this.player.reset(this.respawnPoint);
    }
    spawnEnemies() {
      this.enemies = this.level.enemies.map((d, i) => new PBA.Enemy(d, i));
      this.boss = this.level.boss ? new PBA.Boss(this.level.boss) : null;
      this.projectiles = [];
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

    /** Back to the last flag. Honey stays collected; enemies return. */
    respawn() {
      this.spawnEnemies();
      this.player.reset(this.respawnPoint);
      this.player.invuln = 0.6;
      this.emit('respawn', this.player);
    }

    /** input: { left, right, jump, jumpPressed } */
    step(dt, input) {
      const p = this.player;
      this.t += dt;
      this.jumpHeld = !!input.jump;
      if (!this.finished) this.time += dt;
      if (this.player.ride && this.player.ride.gone) this.player.ride = null;
      for (const pl of this.platforms) pl.update(this.t, dt, this.player.ride === pl, this.emit);
      for (const sp of this.springs) sp.t += dt;
      for (const c of this.checkpoints) if (c.active) c.t += dt;
      for (const e of this.enemies) e.update(dt, this);
      if (this.boss) this.boss.update(dt, this);
      this.moveProjectiles(dt);

      p.px = p.x; p.py = p.y;
      p.stateT += dt; p.animT += dt;
      p.squash = approach(p.squash, 0, 22 * dt);
      if (p.state === 'dead') {
        if (p.deathKind !== 'pit') { p.vy = Math.min(K.maxFall, p.vy + 900 * dt); p.y += p.vy * dt; }
        return;
      }
      this.movePlayer(dt, p.state === 'win' ? {} : input);
      if (p.state === 'play') {
        this.touchEnemies();
        if (p.state === 'play') this.touchBoss();
        if (p.state === 'play') this.touchHazards();
        if (p.state === 'play') this.touchPickups();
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

      // Ride first, so the platform's own motion never fights the landing test.
      if (p.ride) {
        this.moveX(p.ride.dx);
        p.y = p.ride.y;
        p.py = p.y;
      }

      const L = this.level, wasWet = p.wet;
      p.wet = L.get(Math.floor(p.x / T), Math.floor((p.y - 6) / T)) === WATER;
      if (p.wet !== wasWet) this.emit('splash', { x: p.x, y: Math.round((p.y - 6) / T) * T });

      const want = p.lock > 0 ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (want) {
        p.face = want;
        const turning = p.vx * want < 0 ? 1.6 : 1;
        const accel = p.wet ? K.swimAccel : !p.grounded ? K.airAccel : p.slick ? K.iceAccel : K.groundAccel;
        p.vx = approach(p.vx, want * (p.wet ? K.swimSpeed : K.runSpeed), accel * turning * dt);
      } else if (p.lock <= 0) {
        p.vx = approach(p.vx, 0, (p.wet ? K.swimAccel : !p.grounded ? K.airDecel : p.slick ? K.iceDecel : K.groundDecel) * dt);
      }

      p.coyote = p.grounded ? K.coyote : Math.max(0, p.coyote - dt);
      p.buffer = input.jumpPressed ? K.jumpBuffer : Math.max(0, p.buffer - dt);
      if (p.buffer > 0 && p.lock <= 0) {
        if (p.wet) this.stroke();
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
      } else p.vy = Math.min(K.maxFall, p.vy + g * dt);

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

    jump(isDouble) {
      const p = this.player;
      p.buffer = 0; p.coyote = 0;
      p.vy = -(isDouble ? K.doubleJumpSpeed : K.jumpSpeed);
      p.grounded = false; p.ride = null; p.jumping = true;
      p.squash = -3;
      if (isDouble) { p.airJumps--; p.flipT = 0.34; }
      this.emit(isDouble ? 'doubleJump' : 'jump', { x: p.x, y: p.y });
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
      for (const pl of this.platforms) {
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
        if (e.dead) continue;
        if (Math.abs(p.x - e.x) >= (p.w + e.w) / 2 || p.y <= e.top || p.top >= e.y) continue;
        // A stomp needs both: moving down, and feet above the enemy last frame.
        const above = p.py <= e.py - e.h + 5;
        if (p.vy > 0 && !p.grounded && above && !e.spiky) {
          e.dead = true;
          p.y = e.top;
          p.vy = -(this.jumpHeld ? K.stompBounceHeld : K.stompBounce);
          p.jumping = false; p.airJumps = 1; p.flipT = 0; p.squash = -3;
          this.emit('stomp', e);
        } else if (p.invuln <= 0) {
          this.hurt(e);
          return;
        }
      }
    }

    touchBoss() {
      const p = this.player, b = this.boss;
      if (!b) return;
      if (b.dead) {
        if (b.deadT > 2.2 && p.grounded) this.finish(b);
        return;
      }
      if (Math.abs(p.x - b.x) >= (p.w + b.w) / 2 || p.y <= b.top || p.top >= b.y) return;
      if (p.vy > 0 && !p.grounded && p.py <= b.py - b.h + 9) {
        const away = p.x < b.x ? -1 : 1;
        p.y = b.top; p.vy = -K.stompBounceHeld; p.vx = away * 110;
        p.jumping = false; p.airJumps = 1; p.flipT = 0; p.squash = -3;
        if (b.open && b.safe <= 0) b.hit(this);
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
        if (!s.ghost && s.vy > 0 && L.solid(Math.floor(s.x / T), Math.floor((s.y + s.r) / T))) { s.life = 0; this.emit('splat', s); }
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
      for (const s of this.projectiles) if (s.delay <= 0 && Math.abs(p.x - s.x) < 4 + s.r && s.y + s.r > p.top + 1 && s.y - s.r < p.y) {
        if (!s.ghost) { s.life = 0; this.emit('splat', s); }
        this.hurt(s);
        return;
      }
      const ty = Math.floor((p.y - 1) / T);
      for (const x of [p.x - 3, p.x + 3]) if (L.get(Math.floor(x / T), ty) === SPIKE && p.y - 1 > ty * T + 7) { this.hurt({ x: p.x + p.face }); return; }
    }

    hurt(e) {
      const p = this.player;
      p.hp--;
      if (p.hp <= 0) return this.kill('enemy');
      const away = p.x < e.x ? -1 : 1;
      p.vx = away * 120; p.vy = -170;
      p.grounded = false; p.ride = null; p.jumping = false;
      p.lock = K.hurtLock; p.invuln = K.invulnerable; p.flipT = 0;
      this.emit('hurt', { x: p.x, y: p.y - 8 });
    }

    kill(kind) {
      const p = this.player;
      p.hp = 0; p.state = 'dead'; p.stateT = 0; p.deathKind = kind;
      p.vx = 0; p.vy = -260; p.anim = 'die'; p.animT = 0; p.ride = null; p.grounded = false;
      this.deaths++;
      this.emit('die', { x: p.x, y: p.y, kind });
    }

    touchPickups() {
      const p = this.player, cx = p.x, cy = p.y - 7;
      const near = (o, rx, ry) => Math.abs(o.x - cx) < rx && Math.abs(o.y - cy) < ry;
      for (const d of this.drops) if (!d.got && near(d, 10, 13)) {
        d.got = true; this.collected++;
        this.emit('drop', d);
      }
      for (const d of this.pots) if (!d.got && near({ x: d.x, y: d.y - 7 }, 12, 14)) {
        d.got = true; this.secretFound = true;
        this.emit('pot', d);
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
      if (g && p.grounded && cx > g.x - 14) this.finish(g);
    }
    finish(at) {
      const p = this.player;
      this.finished = true;
      p.state = 'win'; p.stateT = 0; p.face = 1; p.invuln = 0;
      this.emit('goal', at);
    }

    animate(dt) {
      const p = this.player;
      let a;
      if (p.state === 'win') a = p.grounded && Math.abs(p.vx) < 5 ? 'cheer' : 'run';
      else if (p.lock > 0) a = 'hurt';
      else if (p.wet && !p.grounded) a = 'swim';
      else if (!p.grounded) a = p.flipT > 0 ? 'flip' : p.vy < 20 ? 'jump' : 'fall';
      else if (Math.abs(p.vx) > 12) a = 'run';
      else a = p.landT > 0 ? 'land' : 'idle';
      if (a !== p.anim) { p.anim = a; p.animT = 0; }
      p.idleT = a === 'idle' ? p.idleT + dt : 0;
      if (a === 'run') {
        p.stepT += dt;
        if (p.stepT > 2 / 11) /* one footfall of the run animation */ { p.stepT = 0; this.emit('footstep', p); }
      }
    }
  }

  PBA.World = World;
})(typeof window !== 'undefined' ? window : globalThis);
