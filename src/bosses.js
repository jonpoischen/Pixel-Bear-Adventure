/* Boss fights. A boss is a small state machine: `mode` names the current move,
 * `s` is seconds spent in it, `open` says whether a stomp counts right now.
 * Every attack is announced by a wind-up, and all timing is deterministic. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const BOSSES = {
    /* World 1: hops at you. Hurt it and it hops harder and shakes the ground. */
    king: {
      name: 'KING GRIN', w: 38, h: 28, hp: 6, start: 'wait',
      update(b, dt, W, p, rage) {
        b.open = true;
        if (b.mode === 'wait') {
          b.dir = p.x < b.x ? -1 : 1;
          if (b.s > 1 - rage * 0.13) {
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
    /* World 2: claws up means guarded. Bait the charge, then bop it. */
    pinch: {
      name: 'CAPTAIN PINCH', w: 42, h: 24, hp: 6, start: 'scuttle', afterHit: 'guard',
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
    /* World 3: rains acorns from above, swoops twice, then has to rest. */
    hoot: {
      name: 'BARON HOOT', w: 32, h: 26, hp: 6, start: 'hover', afterHit: 'rise',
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
        } else if (b.mode === 'rest') { if (b.s > 2.1 - rage * 0.16) b.go('rise'); } else {
          b.y = Math.max(top, b.y - 170 * dt);
          if (b.y <= top) b.go('hover');
        }
      },
    },
    /* World 4: snowballs, a leap that shakes icicles loose, and a charge that
     * ends in the wall. */
    yeti: {
      name: 'GRUMBLE THE YETI', w: 34, h: 38, hp: 7, start: 'throw', afterHit: 'leapwind',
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
    /* World 5: a floating sarcophagus. It drops on you and jams in the floor. */
    pharaoh: {
      name: 'TUTAN-GRUMP', w: 30, h: 40, hp: 7, start: 'float', afterHit: 'lift', air: 104,
      update(b, dt, W, p, rage) {
        const top = b.floor - 104;
        b.open = b.mode === 'stuck';
        if (b.mode === 'float') {
          b.dir = p.x < b.x ? -1 : 1;
          b.x += clamp(p.x - b.x, -1, 1) * (62 + rage * 7) * dt;
          b.y = top + Math.sin(b.s * 3) * 4;
          if (b.s > 0.7 + b.n * 0.8 && b.n < 2) { // fan of cursed darts
            b.n++;
            const a = Math.atan2(p.y - 8 - (b.y - 20), p.x - b.x), k = rage > 2 ? 2 : 1;
            for (let i = -k; i <= k; i++) W.shoot({ kind: 'curse', x: b.x, y: b.y - 20, vx: Math.cos(a + i * 0.32) * 118, vy: Math.sin(a + i * 0.32) * 118, g: 0, r: 4 });
          }
          if (b.s > 2.5 - rage * 0.12) b.go('wind');
        } else if (b.mode === 'wind') {
          b.x += clamp(p.x - b.x, -1, 1) * 80 * dt * (b.s < 0.3 ? 1 : 0);
          if (b.s > 0.55 - rage * 0.03) { b.vy = 0; b.go('slam'); }
        } else if (b.mode === 'slam') {
          b.vy += 1700 * dt; b.y += b.vy * dt;
          if (b.y >= b.floor) {
            b.y = b.floor; b.k++;
            W.emit('quake', { x: b.x, y: b.y, big: true }); W.ripples(b.x, b.floor, 104 + rage * 7);
            b.go(rage > 1 && b.k % 2 ? 'lift' : 'stuck'); // later on, only every other slam jams
          }
        } else if (b.mode === 'stuck') { if (b.s > 1.7 - rage * 0.08) b.go('lift'); } else {
          b.y -= 190 * dt;
          if (b.y <= top) { b.y = top; b.go(rage > 1 && b.k % 2 ? 'wind' : 'float'); }
        }
      },
    },
    /* World 6: fades out, appears over your head, dives, and is solid for a
     * moment after a miss. */
    count: {
      name: 'COUNT BOO-RIS', w: 30, h: 32, hp: 7, start: 'stalk', afterHit: 'fade', air: 60,
      update(b, dt, W, p, rage) {
        b.open = b.mode === 'solid';
        b.hidden = b.mode === 'fade' || (b.mode === 'appear' && b.s < 0.25);
        if (b.mode === 'stalk') {
          b.dir = p.x < b.x ? -1 : 1;
          const dx = p.x - b.x, dy = p.y - 4 - b.y, n = Math.hypot(dx, dy) || 1, v = 40 + rage * 6;
          b.x += (dx / n) * v * dt; b.y += (dy / n) * v * dt;
          if (b.s > 0.8 + b.n * 0.9 && b.n < 2) { // ring of ghost flames
            b.n++;
            const m = 6 + (rage > 3 ? 2 : 0);
            for (let i = 0; i < m; i++) { const a = (i / m) * Math.PI * 2 + b.n * 0.4; W.shoot({ kind: 'flame', x: b.x, y: b.y - 16, vx: Math.cos(a) * 92, vy: Math.sin(a) * 92, g: 0, r: 4, ghost: true, life: 2.4 }); }
          }
          if (b.s > 2.7 - rage * 0.1) b.go('fade');
        } else if (b.mode === 'fade') {
          if (b.s > 0.7) { b.x = clamp(p.x + p.vx * 0.2, b.min, b.max); b.y = b.floor - 96; b.go('appear'); }
        } else if (b.mode === 'appear') {
          if (b.s > 0.8 - rage * 0.03) { b.vy = 0; b.go('dive'); }
        } else if (b.mode === 'dive') {
          b.vy += 1500 * dt; b.y += b.vy * dt;
          if (b.y >= b.floor) { b.y = b.floor; b.k++; W.emit('quake', { x: b.x, y: b.y, big: true }); W.ripples(b.x, b.floor, 110 + rage * 6); b.go(rage > 2 && b.k % 2 ? 'fade' : 'solid'); }
        } else if (b.s > 1.6 - rage * 0.08) b.go('stalk');
      },
    },
    /* World 7, the end: aimed bolts, a sweeping beam and a ram that leaves the
     * saucer smoking in the wall. Meteors join in when it gets angry. */
    zorb: {
      name: 'EMPEROR ZORB', w: 40, h: 26, hp: 8, start: 'hover', afterHit: 'rise', air: 92,
      update(b, dt, W, p, rage) {
        const top = b.floor - 92, mid = (b.min + b.max) / 2;
        b.open = b.mode === 'smoke';
        b.beam = b.mode === 'beam' && b.s > 0.5;
        if (b.mode === 'hover') {
          b.dir = p.x < b.x ? -1 : 1;
          b.x += clamp(p.x - b.x, -1, 1) * (44 + rage * 5) * dt; b.y = top + Math.sin(b.s * 4) * 5;
          if (b.s > 0.6 + b.n * 0.55 && b.n < 3 + (rage > 3 ? 1 : 0)) {
            b.n++;
            const a = Math.atan2(p.y - 8 - b.y, p.x - b.x);
            for (const o of rage > 1 ? [-0.2, 0.2] : [0]) W.shoot({ kind: 'bolt', x: b.x, y: b.y, vx: Math.cos(a + o) * 128, vy: Math.sin(a + o) * 128, g: 0, r: 4 });
          }
          if (b.s > 2.8) { b.x0 = p.x < mid ? b.max : b.min; b.go('glide'); }
        } else if (b.mode === 'glide') {
          b.x += (b.x0 - b.x) * 4 * dt; b.y += (top - b.y) * 5 * dt;
          if (b.s > 0.9) { b.x0 = b.x > mid ? b.min : b.max; b.k++; if (rage > 2) for (let i = 0; i < 4; i++) W.shoot({ kind: 'meteor', x: b.min + ((i * 0.27 + b.k * 0.19) % 1) * (b.max - b.min), y: b.floor - 170, vx: 0, vy: 0, g: 260, r: 5, delay: 0.9 + i * 0.45 }); b.go('beam'); }
        } else if (b.mode === 'beam') { // half a second of warning, then it sweeps
          if (b.s > 0.5) { const d = Math.sign(b.x0 - b.x); b.x += d * (88 + rage * 6) * dt; if (Math.abs(b.x0 - b.x) < 4) b.go('drop'); }
        } else if (b.mode === 'drop') {
          b.y = Math.min(b.floor - 4, b.y + 170 * dt);
          b.dir = p.x < b.x ? -1 : 1;
          if (b.s > 0.95) b.go('ram');
        } else if (b.mode === 'ram') {
          b.x += b.dir * (190 + rage * 10) * dt;
          if (b.x <= b.min || b.x >= b.max) { b.go('smoke'); W.emit('quake', { x: b.x, y: b.y, big: true }); }
        } else if (b.mode === 'smoke') { b.y = Math.min(b.floor, b.y + 60 * dt); if (b.s > 1.9 - rage * 0.09) b.go('rise'); } else {
          b.y -= 160 * dt; if (b.y <= top) b.go('hover');
        }
      },
    },
  };

  class Boss {
    constructor(def) {
      const s = BOSSES[def.type];
      this.type = def.type; this.def = def;
      this.w = s.w; this.h = s.h; this.hp = this.maxHp = s.hp + 2; // two more than before the bear had his Force
      this.x = def.x; this.y = this.floor = def.y; this.py = this.y;
      this.min = def.min; this.max = def.max;
      this.vx = this.vy = 0; this.dir = -1;
      this.mode = 'intro'; this.s = 0; this.t = 0;
      this.n = 0; this.k = 0; this.x0 = this.x;
      this.big = false; this.open = false; this.safe = 0;
      this.dead = false; this.deadT = 0;
      this.hidden = this.beam = false;
      this.y -= def.type === 'hoot' ? 112 : s.air || 0;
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
      spec.update(this, dt, W, W.player, Math.min(spec.hp - 1, this.maxHp - this.hp)); // the extra hearts do not make it faster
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
