/* Enemy behaviours. Each type is one entry: size, options and an update that
 * only touches plain fields on the enemy, so the world stays deterministic.
 * To add an enemy: add an entry here and a sheet of the same name in sprites. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const T = PBA.TILE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /** Walk one step; turn at walls, ledges and the patrol range. */
  function walk(e, dt, level, speed) {
    const nx = e.x + e.dir * speed * dt, ahead = nx + (e.dir * e.w) / 2;
    const tx = Math.floor(ahead / T), row = Math.round(e.y / T);
    if (level.solid(tx, row - 1) || level.get(tx, row - 1) === PBA.TILES.SPIKE || !level.stand(tx, row) || ahead < e.def.min || ahead > e.def.max) { e.dir = -e.dir; return true; }
    e.x = nx;
    return false;
  }
  const face = (e, p) => { e.dir = p.x < e.x ? -1 : 1; };

  const ENEMIES = {
    slime: { w: 13, h: 11, update(e, dt, W) { walk(e, dt, W.level, 24 * (0.25 + 1.5 * Math.max(0, Math.sin(e.t * 6)))); } },
    mushroom: { w: 12, h: 14, update(e, dt, W) { walk(e, dt, W.level, 32); } },
    bee: {
      w: 12, h: 10, flying: true,
      update(e) {
        const d = e.def, a = Math.PI * 2 * (e.t / d.period + d.phase), nx = d.x + Math.sin(a) * d.ax;
        if (Math.abs(nx - e.x) > 0.01) e.dir = nx > e.x ? 1 : -1;
        e.x = nx; e.y = d.y + Math.sin(a * 2) * d.ay;
      },
    },
    /* The original's blue bird: patrols, then swoops when you pass below. */
    bird: {
      w: 13, h: 11, flying: true,
      update(e, dt, W) {
        const p = W.player, d = e.def;
        e.cool = Math.max(0, e.cool - dt);
        if (e.mode === 0) {
          e.x += e.dir * 44 * dt;
          if (e.x < d.min) e.dir = 1; else if (e.x > d.max) e.dir = -1;
          e.y = d.y + Math.sin(e.t * 3) * 3;
          if (e.cool <= 0 && Math.abs(p.x - e.x) < 76 && p.y > e.y + 18 && p.state === 'play') {
            e.mode = 1; e.s = 0; face(e, p); e.depth = clamp(p.y - 5 - d.y, 16, 92);
          }
        } else {
          e.s += dt / 1.35;
          e.x += e.dir * 72 * dt;
          e.y = d.y + e.depth * Math.sin(Math.PI * Math.min(1, e.s));
          if (e.s >= 1) { e.mode = 0; e.cool = 1.8; }
        }
      },
    },
    /* Sits, then hops. Never hops off its ledge. */
    frog: {
      w: 13, h: 11,
      update(e, dt, W) {
        e.s += dt;
        if (e.mode === 0) {
          if (e.s < 1) return;
          for (let k = 0; k < 2; k++) {
            const tx = Math.floor((e.x + e.dir * 40) / T), row = Math.round(e.def.y / T);
            const land = e.x + e.dir * 40;
            if (W.level.stand(tx, row) && !W.level.solid(tx, row - 1) && land > e.def.min && land < e.def.max) break;
            e.dir = -e.dir;
          }
          e.mode = 1; e.s = 0;
        } else {
          const u = Math.min(1, e.s / 0.62);
          if (!W.level.solid(Math.floor((e.x + e.dir * 8) / T), Math.floor((e.y - 4) / T))) e.x += (e.dir * 36 * dt) / 0.62;
          e.y = e.def.y - 34 * 4 * u * (1 - u);
          if (u >= 1) { e.mode = 0; e.s = 0; e.y = e.def.y; }
        }
      },
    },
    /* Scuttles fast in bursts, then stops to wave its claws. */
    crab: {
      w: 15, h: 10,
      update(e, dt, W) { e.mode = e.t % 2.1 < 1.3 ? 0 : 1; if (e.mode === 0) walk(e, dt, W.level, 58); },
    },
    /* Throws an arcing coconut or snowball whenever you are in range. */
    monkey: { w: 12, h: 15, throws: 'coconut', update: thrower },
    snowman: { w: 13, h: 17, throws: 'snowball', update: thrower },
    /* Swims back and forth under water. */
    fish: {
      w: 13, h: 9, flying: true,
      update(e, dt) {
        const d = e.def;
        e.x += e.dir * 38 * dt;
        if (e.x < d.min) e.dir = 1; else if (e.x > d.max) e.dir = -1;
        e.y = d.y + Math.sin(e.t * 2.4) * 4;
      },
    },
    /* Leaps out of the water on a steady beat. */
    leaper: {
      w: 10, h: 13, flying: true,
      update(e, dt, W) {
        const d = e.def, u = (e.t / d.period) % 1, v = u / 0.45, was = e.mode;
        e.mode = u < 0.45 ? (v < 0.5 ? 1 : 2) : 0;
        e.y = e.mode ? d.y - d.ay * 4 * v * (1 - v) : d.y + 4;
        if (e.mode === 1 && !was) W.emit('splash', { x: e.x, y: d.y - 8 });
      },
    },
    /* Drifts up and down. Stings from every side: swim around it. */
    jelly: { w: 11, h: 12, flying: true, spiky: true, update(e) { const d = e.def; e.y = d.y + Math.sin((e.t / d.period) * Math.PI * 2) * d.ay; } },
    /* Prickly: jump over it, never on it. */
    hedgehog: {
      w: 14, h: 10, spiky: true,
      update(e, dt, W) { // tossed on its back it lies there, belly up, then rocks itself over
        if (e.flip > 0) { e.flip -= dt; if (e.flip <= 0) { e.flip = 0; W.emit('upright', e); } } else walk(e, dt, W.level, 20);
      },
    },
    /* Hangs until you come close, flutters past, then goes home. */
    bat: {
      w: 12, h: 10, flying: true,
      update(e, dt, W) {
        const p = W.player, d = e.def;
        e.s += dt;
        if (e.mode === 0) {
          if (Math.abs(p.x - e.x) < 74 && p.y > e.y - 8 && p.y < e.y + 130 && e.s > 1.2) { e.mode = 1; e.s = 0; face(e, p); W.emit('flutter', e); }
        } else if (e.mode === 1) {
          e.x += e.dir * 62 * dt;
          e.y = d.y + Math.min(d.drop, e.s * 74) + Math.sin(e.s * 6) * 7;
          if (e.s > 3.2) e.mode = 2;
        } else {
          const dx = d.x - e.x, dy = d.y - e.y, n = Math.hypot(dx, dy);
          if (n < 2) { e.x = d.x; e.y = d.y; e.mode = 0; e.s = 0; } else { e.dir = dx < 0 ? -1 : 1; e.x += (dx / n) * 70 * dt; e.y += (dy / n) * 70 * dt; }
        }
      },
    },
    /* Scuttles, then rushes along its floor. Sting on top: never stomp it. */
    scorpion: {
      w: 15, h: 11, spiky: true,
      update(e, dt, W) {
        const p = W.player; e.s += dt;
        const near = Math.abs(p.x - e.x) < 88 && Math.abs(p.y - e.y) < 26;
        if (e.mode === 0) { walk(e, dt, W.level, 28); if (near && e.s > 1) { e.mode = 1; e.s = 0; face(e, p); } }
        else if (e.mode === 1) { if (e.s > 0.4) { e.mode = 2; e.s = 0; } }
        else if (walk(e, dt, W.level, 112) || e.s > 0.9) { e.mode = 0; e.s = 0; }
      },
    },
    /* Falls to bandages when stomped (mode 3), then pulls itself together. */
    mummy: {
      w: 12, h: 16,
      update(e, dt, W) {
        e.s += dt;
        if (e.mode === 3) { if (e.s > 2.6) { e.mode = 0; e.s = 0; } } else walk(e, dt, W.level, 30);
      },
    },
    /* A bird with worse manners: dives deeper and sooner. */
    vulture: {
      w: 15, h: 12, flying: true,
      update(e, dt, W) {
        const p = W.player, d = e.def;
        e.cool = Math.max(0, e.cool - dt);
        if (e.mode === 0) {
          e.x += e.dir * 54 * dt;
          if (e.x < d.min) e.dir = 1; else if (e.x > d.max) e.dir = -1;
          e.y = d.y + Math.sin(e.t * 2.4) * 4;
          if (e.cool <= 0 && Math.abs(p.x - e.x) < 92 && p.y > e.y + 16 && p.state === 'play') { e.mode = 1; e.s = 0; face(e, p); e.depth = clamp(p.y - 5 - d.y, 16, 120); }
        } else {
          e.s += dt / 1.15; e.x += e.dir * 96 * dt;
          e.y = d.y + e.depth * Math.sin(Math.PI * Math.min(1, e.s));
          if (e.s >= 1) { e.mode = 0; e.cool = 1.2; }
        }
      },
    },
    /* Creeps up behind you through walls. Look at it and it hides its face.
     * Nothing beats it, but it gives up beyond its reach and keeps away from flags and puzzle rooms. */
    ghost: {
      w: 13, h: 14, flying: true, spiky: true,
      update(e, dt, W) {
        const p = W.player, d = e.def, dx = p.x - e.x, dy = p.y - 1 - e.y, room = W.level.puzzles.some((q) => p.x > q.x0 * T && p.x < (q.x0 + q.n) * T && p.y < q.y + 4 && p.y > q.y - 7 * T) || W.level.checkpoints.some((c) => Math.abs(p.x - c.x) < 40 && Math.abs(p.y - c.y) < 30);
        const far = room || Math.hypot(p.x - d.x, p.y - d.y) > d.reach;
        const seen = p.face === (e.x < p.x ? -1 : 1);
        if (!far && !seen && p.state === 'play') {
          const n = Math.hypot(dx, dy) || 1;
          e.mode = 1; e.cool = Math.min(58, e.cool + 60 * dt); face(e, p);
          e.x += (dx / n) * e.cool * dt; e.y += (dy / n) * e.cool * dt;
        } else {
          e.mode = 0; e.cool = 0;
          if (far) { const hx = d.x - e.x, hy = d.y - e.y, n = Math.hypot(hx, hy); if (n > 2) { e.x += (hx / n) * 40 * dt; e.y += (hy / n) * 40 * dt; } }
        }
      },
    },
    skeleton: { w: 12, h: 17, throws: 'shinbone', update: thrower },
    /* Lowers itself on a thread and climbs back. */
    spider: { w: 13, h: 11, flying: true, update(e, dt, W) { const d = e.def; if (d.walks) { walk(e, dt, W.level, 34); return; } e.y = d.y + d.drop * (0.5 - 0.5 * Math.cos(Math.PI * 2 * (e.t0(e) / d.period + d.phase))); } },
    /* Bounces along in high, floaty hops. */
    alien: {
      w: 13, h: 14,
      update(e, dt, W) {
        e.s += dt;
        if (e.mode === 0) {
          if (e.s < 0.5) return;
          for (let k = 0; k < 2; k++) {
            const land = e.x + e.dir * 46, tx = Math.floor(land / T), row = Math.round(e.def.y / T);
            if (W.level.stand(tx, row) && !W.level.solid(tx, row - 1) && W.level.get(tx, row - 1) !== PBA.TILES.SPIKE && land > e.def.min && land < e.def.max) break;
            e.dir = -e.dir;
          }
          e.mode = 1; e.s = 0;
        } else {
          const u = Math.min(1, e.s / 0.95);
          if (!W.level.solid(Math.floor((e.x + e.dir * 8) / T), Math.floor((e.y - 4) / T))) e.x += (e.dir * 42 * dt) / 0.95;
          e.y = e.def.y - 46 * 4 * u * (1 - u);
          if (u >= 1) { e.mode = 0; e.s = 0; e.y = e.def.y; }
        }
      },
    },
    /* Stands guard with a ray gun and fires along its floor. */
    guard: {
      w: 13, h: 16,
      update(e, dt, W) {
        const p = W.player, dx = p.x - e.x;
        if (Math.abs(dx) > 200 || Math.abs(p.y - e.y) > 34 || p.state !== 'play') { e.mode = 0; e.s = Math.max(0, e.s - dt); return; }
        face(e, p); e.s += dt; e.mode = e.s > 1.15 ? 1 : 0; // taking aim
        if (e.s > 1.6) { e.s = 0; W.shoot({ kind: 'bolt', x: e.x + e.dir * 14, y: e.y - 8, vx: e.dir * 150, vy: 0, g: 0, r: 4, life: 3 }); }
      },
    },
    /* Little saucer: drifts overhead and drops bolts. */
    ufo: {
      w: 17, h: 11, flying: true,
      update(e, dt, W) {
        const p = W.player, d = e.def;
        e.s += dt; e.x += e.dir * 46 * dt;
        if (e.x < d.min) e.dir = 1; else if (e.x > d.max) e.dir = -1;
        e.y = d.y + Math.sin(e.t * 3) * 3;
        const near = Math.abs(p.x - e.x) < 70 && p.y > e.y;
        e.mode = near && e.s > 0.9 ? 1 : 0;
        if (near && e.s > 1.3) { e.s = 0; W.shoot({ kind: 'bolt', x: e.x, y: e.y + 2, vx: 0, vy: 165, g: 0, r: 4 }); }
      },
    },
    /* Slams down, waits, grinds back up. */
    crusher: {
      w: 28, h: 30, flying: true, spiky: true,
      update(e, dt, W) {
        const d = e.def, p = W.player;
        if (d.period) {
          const u = (e.t0(e) / d.period + d.phase) % 1, was = e.mode;
          e.mode = u < 0.42 ? 0 : u < 0.5 ? 1 : u < 0.62 ? 2 : 3;
          const k = (u - 0.5) / 0.06;
          e.y = d.y + (u < 0.5 ? 0 : k < 1 ? d.drop * k * k : u < 0.66 ? d.drop : d.drop * (1 - (u - 0.66) / 0.34));
          if (e.mode === 2 && k >= 1 && e.cool === 0) { e.cool = 1; W.emit('slam', { x: e.x, y: e.y }); }
          if (was !== e.mode && e.mode === 0) e.cool = 0;
          return;
        }
        e.s += dt;
        if (e.mode === 0) { if (Math.abs(p.x - e.x) < 30 && p.y > e.y && p.y < d.y + d.drop + 20 && e.s > 0.3) { e.mode = 1; e.s = 0; } }
        else if (e.mode === 1) { if (e.s > 0.28) { e.mode = 2; e.s = 0; e.cool = 0; } }
        else if (e.mode === 2) {
          e.cool += 1500 * dt; e.y = Math.min(d.y + d.drop, e.y + e.cool * dt);
          if (e.y >= d.y + d.drop) { if (e.depth === 0) { e.depth = 1; e.s = 0; W.emit('slam', { x: e.x, y: e.y }); } if (e.s > 0.6) { e.mode = 3; e.depth = 0; } }
        } else { e.y -= 58 * dt; if (e.y <= d.y) { e.y = d.y; e.mode = 0; e.s = 0; } }
      },
    },
    /* Hangs, shivers, falls, and grows back. */
    loose: {
      w: 9, h: 15, flying: true, spiky: true,
      update(e, dt, W) {
        const d = e.def, p = W.player;
        e.s += dt;
        if (e.mode === 0) { e.y = d.y; if (Math.abs(p.x - e.x) < 26 && p.y > e.y && p.y < d.y + d.drop + 24) { e.mode = 1; e.s = 0; } }
        else if (e.mode === 1) { if (e.s > 0.34) { e.mode = 2; e.s = 0; e.cool = 0; } }
        else if (e.mode === 2) { e.cool += 620 * dt; e.y += e.cool * dt; if (e.y >= d.y + d.drop) { W.emit('splat', { kind: 'icicle', x: e.x, y: e.y - 4 }); e.mode = 3; e.s = 0; e.off = true; e.y = d.y; } }
        else if (e.s > 2.4) { e.mode = 0; e.off = false; }
      },
    },
    /* Fixed gun on a steady beat. */
    turret: {
      w: 14, h: 14, flying: true, spiky: true,
      update(e, dt, W) {
        const d = e.def, u = (e.t0(e) / d.every + d.phase) % 1, was = e.s;
        e.dir = d.dir; e.mode = u > 0.8 ? 1 : 0; e.s = u;
        if (u < was) W.shoot({ kind: 'bolt', x: e.x + d.dir * 10, y: e.y - 7, vx: d.dir * d.speed, vy: 0, g: 0, r: 4, life: 3.2, mine: !!e.friendly });
      },
    },
    /* Streaks down the same line again and again. */
    meteor: {
      w: 12, h: 12, flying: true, spiky: true,
      update(e, dt, W) {
        const d = e.def, u = (e.t0(e) / d.period + d.phase) % 1, v = u / 0.5, was = e.mode;
        e.mode = v < 1 ? 1 : 0; e.dir = d.slide < 0 ? -1 : 1;
        e.off = !e.mode;
        if (e.mode) { e.x = d.x + d.slide * v; e.y = d.y + d.drop * v; } else { if (was) W.emit('splat', { kind: 'meteor', x: e.x, y: e.y - 5 }); e.x = d.x; e.y = d.y; }
      },
    },
    /* Waddles, then belly-slides at you when you share its floor. */
    penguin: {
      w: 12, h: 13,
      update(e, dt, W) {
        const p = W.player, dx = p.x - e.x;
        e.s += dt;
        if (e.mode === 0) {
          walk(e, dt, W.level, 24);
          if (e.s > 1.2 && Math.abs(dx) < 110 && Math.abs(p.y - e.y) < 24) { e.mode = 1; e.s = 0; face(e, p); }
        } else if (e.mode === 1) { if (e.s > 0.45) { e.mode = 2; e.s = 0; } } else {
          if (walk(e, dt, W.level, 128 * (1 - e.s / 1.8)) || e.s > 1.2) { e.mode = 0; e.s = 0; }
        }
      },
    },
  };

  function thrower(e, dt, W) {
    const p = W.player, dx = p.x - e.x;
    e.mode = 0;
    if (Math.abs(dx) > 176 || Math.abs(p.y - e.y) > 110) { e.s = 0; e.threw = false; return; }
    face(e, p);
    e.s += dt;
    e.mode = e.s > 1.5 ? 1 : e.threw && e.s < 0.3 ? 2 : 0; // winding up; arm still out after a throw
    if (e.s > 1.95) {
      e.s = 0; e.threw = true;
      W.shoot({ kind: ENEMIES[e.type].throws, x: e.x + e.dir * 7, y: e.y - 14, vx: clamp(dx / 0.95, -120, 120), vy: -190, g: 430, r: 4 });
    }
  }

  class Enemy {
    constructor(def, i) {
      this.first = def; // where it began, whatever the bear does to it
      const s = ENEMIES[def.type];
      this.type = def.type; this.def = def;
      this.w = s.w; this.h = s.h;
      this.x = def.x; this.y = def.y; this.py = this.y;
      this.dir = -1;
      this.t = this.t00 = i * 0.37; // desynchronise neighbours
      this.mode = 0; this.s = 0; this.cool = 0; this.depth = 0;
      this.dead = false; this.deadT = 0;
      this.flip = 0; this.flop = this.weak = false; this.nap = 0; // after a clumsy landing
      this.daze = 0; // put down by the bear: seeing stars, and harmless
      this.off = false; // out of the world for now: no touching, no drawing
      if (def.type === 'bee') s.update(this);
    }
    /** Shared clock without the per-enemy offset, for traps that keep time. */
    t0() { return this.t - this.t00; }
    get top() { return this.y - this.h; }
    get spiky() { return !!ENEMIES[this.type].spiky && !(this.flip > 0); }
    update(dt, world) {
      this.py = this.y;
      if (this.dead) { this.deadT += dt; return; }
      if (this.daze > 0) { this.daze -= dt; return; }
      this.t += dt;
      ENEMIES[this.type].update(this, dt, world);
    }
  }

  PBA.ENEMIES = ENEMIES;
  PBA.Enemy = Enemy;
})(typeof window !== 'undefined' ? window : globalThis);
