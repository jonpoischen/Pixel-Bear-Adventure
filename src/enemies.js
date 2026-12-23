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
    hedgehog: { w: 14, h: 10, spiky: true, update(e, dt, W) { walk(e, dt, W.level, 20); } },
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
    if (Math.abs(dx) > 176 || Math.abs(p.y - e.y) > 110) { e.s = 0; return; }
    face(e, p);
    e.s += dt;
    e.mode = e.s > 1.5 ? 1 : 0; // winding up
    if (e.s > 1.95) {
      e.s = 0;
      W.shoot({ kind: ENEMIES[e.type].throws, x: e.x + e.dir * 7, y: e.y - 14, vx: clamp(dx / 0.95, -120, 120), vy: -190, g: 430, r: 4 });
    }
  }

  class Enemy {
    constructor(def, i) {
      const s = ENEMIES[def.type];
      this.type = def.type; this.def = def;
      this.w = s.w; this.h = s.h;
      this.x = def.x; this.y = def.y; this.py = this.y;
      this.dir = -1;
      this.t = i * 0.37; // desynchronise neighbours
      this.mode = 0; this.s = 0; this.cool = 0; this.depth = 0;
      this.dead = false; this.deadT = 0;
      if (def.type === 'bee') s.update(this);
    }
    get top() { return this.y - this.h; }
    get spiky() { return !!ENEMIES[this.type].spiky; }
    update(dt, world) {
      this.py = this.y;
      if (this.dead) { this.deadT += dt; return; }
      this.t += dt;
      ENEMIES[this.type].update(this, dt, world);
    }
  }

  PBA.ENEMIES = ENEMIES;
  PBA.Enemy = Enemy;
})(typeof window !== 'undefined' ? window : globalThis);
