/* Boss fights. A boss is a small state machine: `mode` names the current move,
 * `s` is seconds spent in it, `open` says whether a stomp counts right now.
 * Every attack is announced by a wind-up, and all timing is deterministic. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const BOSSES = {
    /* Level 5: hops at you. Hurt it and it hops harder and shakes the ground. */
    king: {
      name: 'KING GRIN', w: 38, h: 28, hp: 4, start: 'wait',
      update(b, dt, W, p, rage) {
        b.open = true;
        if (b.mode === 'wait') {
          b.dir = p.x < b.x ? -1 : 1;
          if (b.s > 1 - rage * 0.16) {
            b.n++;
            b.big = b.n % 3 === 0;
            b.vy = b.big ? -420 : -290;
            b.vx = clamp((p.x - b.x) / (b.big ? 1.05 : 0.73), -(74 + rage * 16), 74 + rage * 16);
            b.go('air');
          }
        } else if (b.mode === 'air') {
          b.vy += 800 * dt; b.y += b.vy * dt; b.x += b.vx * dt;
          if (b.y >= b.floor) {
            b.y = b.floor; b.go('wait');
            W.emit('quake', { x: b.x, y: b.y, big: b.big });
            if (b.big || rage >= 2) W.ripples(b.x, b.floor, 96 + rage * 8);
          }
        }
      },
    },
    /* Level 10: claws up means guarded. Bait the charge, then bop it. */
    pinch: {
      name: 'CAPTAIN PINCH', w: 42, h: 24, hp: 4, start: 'scuttle', afterHit: 'guard',
      update(b, dt, W, p, rage) {
        b.open = b.mode === 'scuttle' || b.mode === 'tired';
        if (b.mode === 'scuttle') {
          b.dir = p.x < b.x ? -1 : 1;
          b.x += b.dir * (46 + rage * 9) * dt;
          if (b.s > 1.7) b.go('guard');
        } else if (b.mode === 'guard') {
          b.dir = p.x < b.x ? -1 : 1;
          if (b.n < 2 + (rage > 1 ? 1 : 0) && b.s > 0.5 + b.n * 0.42) {
            b.n++;
            W.shoot({ kind: 'coconut', x: b.x + b.dir * 14, y: b.y - 26, vx: clamp((p.x - b.x) / 1.05, -150, 150) + (b.n - 2) * 26, vy: -230, g: 430, r: 4 });
          }
          if (b.s > 1.8) b.go('wind');
        } else if (b.mode === 'wind') {
          b.dir = p.x < b.x ? -1 : 1;
          if (b.s > 0.6) b.go('charge');
        } else if (b.mode === 'charge') {
          b.x += b.dir * (165 + rage * 14) * dt;
          if (b.x <= b.min || b.x >= b.max) { b.go('tired'); W.emit('quake', { x: b.x, y: b.y, big: true }); }
        } else if (b.s > 1.9 - rage * 0.2) b.go('scuttle');
      },
    },
    /* Level 15: rains acorns from above, swoops twice, then has to rest. */
    hoot: {
      name: 'BARON HOOT', w: 32, h: 26, hp: 4, start: 'hover', afterHit: 'rise',
      update(b, dt, W, p, rage) {
        const top = b.floor - 112;
        b.open = b.mode === 'rest' || b.mode === 'swoop';
        if (b.mode === 'hover') {
          b.dir = p.x < b.x ? -1 : 1;
          b.x += clamp(p.x - b.x, -1, 1) * (52 + rage * 8) * dt;
          b.y = top + Math.sin(b.s * 4) * 4;
          if (b.s > 0.7 * (b.n + 1)) { b.n++; W.shoot({ kind: 'acorn', x: b.x, y: b.y, vx: 0, vy: 20, g: 260, r: 4 }); }
          if (b.s > 2.5) { b.k = 0; b.go('wind'); }
        } else if (b.mode === 'wind') {
          b.x += ((p.x < (b.min + b.max) / 2 ? b.max : b.min) - b.x) * 5 * dt; // glide to the far side
          b.y += (top - b.y) * 6 * dt;
          b.dir = p.x < b.x ? -1 : 1;
          if (b.s > 0.9) { b.x0 = b.x; b.go('swoop'); }
        } else if (b.mode === 'swoop') {
          const u = Math.min(1, b.s / (1.5 - rage * 0.1)), to = b.x0 > (b.min + b.max) / 2 ? b.min : b.max;
          b.x = b.x0 + (to - b.x0) * u;
          b.y = top + (b.floor - 5 - top) * Math.sin(Math.PI * u);
          if (u >= 1) { b.k++; b.go(b.k < 2 ? 'wind' : 'land'); }
        } else if (b.mode === 'land') {
          b.y = Math.min(b.floor, b.y + 150 * dt);
          if (b.y >= b.floor) { b.go('rest'); W.emit('quake', { x: b.x, y: b.y }); }
        } else if (b.mode === 'rest') { if (b.s > 2.2 - rage * 0.2) b.go('rise'); } else {
          b.y = Math.max(top, b.y - 170 * dt);
          if (b.y <= top) b.go('hover');
        }
      },
    },
    /* Level 20: snowballs, a leap that shakes icicles loose, and a charge that
     * ends in the wall. Peppermint is behind him. */
    yeti: {
      name: 'GRUMBLE THE YETI', w: 34, h: 38, hp: 5, start: 'throw', afterHit: 'leapwind',
      update(b, dt, W, p, rage) {
        b.open = b.mode === 'throw' || b.mode === 'dizzy';
        if (b.mode === 'throw') {
          b.dir = p.x < b.x ? -1 : 1;
          if (b.n < 2 + (rage > 2 ? 1 : 0) && b.s > 0.6 + b.n * 0.55) {
            b.n++;
            W.shoot({ kind: 'snowball', x: b.x + b.dir * 12, y: b.y - 34, vx: clamp((p.x - b.x) / 1.05, -150, 150), vy: -190, g: 430, r: 5 });
          }
          if (b.s > 2.2) b.go('leapwind');
        } else if (b.mode === 'leapwind') {
          b.dir = p.x < b.x ? -1 : 1;
          if (b.s > 0.5) { b.vy = -370; b.vx = clamp((p.x - b.x) / 0.92, -120, 120); b.go('leap'); }
        } else if (b.mode === 'leap') {
          b.vy += 800 * dt; b.y += b.vy * dt; b.x += b.vx * dt;
          if (b.y >= b.floor) {
            b.y = b.floor; b.k++;
            W.emit('quake', { x: b.x, y: b.y, big: true });
            const span = b.max - b.min;
            for (let i = 0; i < 3 + (rage > 1 ? 1 : 0); i++) // shaken loose in a fixed pattern
              W.shoot({ kind: 'icicle', x: b.min + ((i * 0.27 + b.k * 0.19) % 1) * span, y: b.floor - 150, vx: 0, vy: 0, g: 420, r: 4, delay: 0.75 + i * 0.16 });
            b.go('wind');
          }
        } else if (b.mode === 'wind') {
          b.dir = p.x < b.x ? -1 : 1;
          if (b.s > 0.75) b.go('charge');
        } else if (b.mode === 'charge') {
          b.x += b.dir * (150 + rage * 12) * dt;
          if (b.x <= b.min || b.x >= b.max) { b.go('dizzy'); W.emit('quake', { x: b.x, y: b.y, big: true }); }
        } else if (b.s > 2.1 - rage * 0.15) b.go('throw');
      },
    },
  };

  class Boss {
    constructor(def) {
      const s = BOSSES[def.type];
      this.type = def.type; this.def = def;
      this.w = s.w; this.h = s.h; this.hp = this.maxHp = s.hp;
      this.x = def.x; this.y = this.floor = def.y; this.py = this.y;
      this.min = def.min; this.max = def.max;
      this.vx = this.vy = 0; this.dir = -1;
      this.mode = 'intro'; this.s = 0; this.t = 0;
      this.n = 0; this.k = 0; this.x0 = this.x;
      this.big = false; this.open = false; this.safe = 0;
      this.dead = false; this.deadT = 0;
      if (def.type === 'hoot') this.y -= 112;
    }
    get top() { return this.y - this.h; }
    go(mode) { this.mode = mode; this.s = 0; if (mode !== 'air' && mode !== 'wait') this.n = 0; }
    update(dt, W) {
      this.py = this.y;
      this.t += dt;
      if (this.dead) { this.deadT += dt; return; }
      this.s += dt;
      this.safe = Math.max(0, this.safe - dt);
      const spec = BOSSES[this.type];
      if (this.mode === 'intro') { if (this.s > 2) this.go(spec.start); return; }
      spec.update(this, dt, W, W.player, this.maxHp - this.hp);
      this.x = clamp(this.x, this.min, this.max);
    }
    hit(W) {
      this.hp--;
      this.safe = 1.1;
      if (this.hp <= 0) { this.dead = true; this.deadT = 0; W.projectiles.length = 0; W.emit('bossDie', this); return; }
      const next = BOSSES[this.type].afterHit;
      if (next) this.go(next);
      W.emit('bossHit', this);
    }
  }
  PBA.BOSSES = BOSSES;
  PBA.Boss = Boss;
})(typeof window !== 'undefined' ? window : globalThis);
