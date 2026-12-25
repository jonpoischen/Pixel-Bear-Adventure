/* World-space particles, all whole-pixel squares or tiny pixel shapes. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const PAL = PBA.PAL;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];

  class Particles {
    constructor() { this.list = []; }
    clear() { this.list.length = 0; }
    add(o) {
      if (this.list.length > 320) this.list.shift();
      this.list.push(Object.assign({ vx: 0, vy: 0, g: 0, drag: 0, t: 0, life: 0.5, size: 1, color: PAL.r }, o));
    }
    dust(x, y, n, spread, dir = 0) {
      for (let i = 0; i < n; i++) this.add({
        x: x + rnd(-3, 3), y: y - rnd(0, 2), vx: dir * rnd(8, 26) + rnd(-spread, spread), vy: rnd(-22, -4),
        drag: 4, life: rnd(0.2, 0.42), size: pick([1, 2, 2, 3]), color: pick(['#f4e3bd', '#d3b483', '#fffff8']), shrink: true,
      });
    }
    burst(x, y, n, speed, colors, g = 260) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(-0.2, 0.2), s = speed * rnd(0.6, 1.1);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, g, drag: 1.5, life: rnd(0.28, 0.55), size: pick([1, 2, 2]), color: pick(colors), shrink: true });
      }
    }
    /** A sprite breaks into tumbling blocks of its own pixels. */
    pieces(s, frame, x, y, cut = 8) {
      const l = x - s.ax, top = y - s.ay;
      for (let j = 0; j < s.fh; j += cut) for (let i = 0; i < s.fw; i += cut) {
        const w = Math.min(cut, s.fw - i), h = Math.min(cut, s.fh - j), cx = i + w / 2 - s.ax, cy = j + h / 2 - s.fh / 2;
        this.add({ kind: 'piece', img: s.img, sx: frame * s.fw + i, sy: j, w, h, x: l + i + w / 2, y: top + j + h / 2, vx: cx * 7 + rnd(-40, 40), vy: cy * 5 - rnd(90, 190), g: 620, life: rnd(0.65, 1), spin: pick([-1, 1]) * rnd(6, 12) });
      }
    }
    ring(x, y) { // little puffs under a double jump
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        this.add({ x: x + Math.cos(a) * 5, y: y + Math.sin(a) * 2, vx: Math.cos(a) * 46, vy: Math.sin(a) * 16 + 14, drag: 5, life: 0.32, size: 2, color: i & 1 ? '#fffff8' : '#dff4fb', shrink: true });
      }
    }
    sparkle(x, y, n = 5) {
      for (let i = 0; i < n; i++) this.add({ kind: 'star', x: x + rnd(-8, 8), y: y + rnd(-8, 8), vy: -10, life: rnd(0.25, 0.55), t: -i * 0.04, color: pick([PAL.H, PAL.Y, PAL.r]) });
    }
    text(x, y, str) { this.add({ kind: 'text', str, x, y, vy: -26, drag: 1.2, life: 0.7, color: PAL.H }); }
    petal(x, y) {
      this.add({ kind: 'petal', x, y, vx: rnd(-34, 34), vy: rnd(-90, -30), g: 70, drag: 0.8, life: rnd(1.4, 2.4), size: 2, sway: rnd(0, 6), color: pick([PAL.P, PAL.r, PAL.Y, PAL[1], '#8fdc7c']) });
    }
    leaf(x, y, colors = [PAL[3], PAL.a, PAL.t]) {
      this.add({ kind: 'petal', x, y, vx: rnd(-14, -5), vy: rnd(6, 12), life: rnd(3, 5), size: 2, sway: rnd(0, 6), color: pick(colors) });
    }
    snow(x, y) { this.add({ kind: 'dot', x, y, vx: rnd(-22, -4), vy: rnd(22, 46), life: rnd(4, 6), size: pick([1, 1, 2]), sway: rnd(0, 6), color: '#ffffff' }); }
    mote(x, y) { this.add({ kind: 'dot', x, y, vx: rnd(-5, 5), vy: rnd(-6, 2), life: rnd(2, 4), size: 1, sway: rnd(0, 6), color: '#c9b48a' }); }
    grit(x, y) { this.add({ kind: 'dot', x, y, vx: rnd(-130, -70), vy: rnd(-4, 10), life: rnd(0.8, 1.8), size: 1, sway: rnd(0, 6), color: pick(['#fff0c0', '#e8b25a', '#ffe49a']) }); }
    wisp(x, y) { this.add({ kind: 'dot', x, y, vx: rnd(-16, -5), vy: rnd(-5, 1), life: rnd(3, 5), size: pick([1, 2]), sway: rnd(0, 6), color: pick(['#8fa38a', '#7a6f9a', '#b9e08a']) }); }
    comet(x, y) { for (let i = 0; i < 9; i++) this.add({ kind: 'dot', x: x + i * 2, y: y - i, vx: -170, vy: 85, life: 0.7 - i * 0.05, size: i < 2 ? 2 : 1, color: i < 3 ? '#fffff8' : '#8fa3dc' }); }
    bubble(x, y) { this.add({ kind: 'bubble', x: x + rnd(-5, 5), y: y + rnd(-4, 4), vy: rnd(-34, -18), life: rnd(0.5, 1), sway: rnd(0, 6), color: '#dff8ff' }); }
    heart(x, y) { this.add({ kind: 'heart', x: x + rnd(-6, 6), y, vy: -18, life: 1.2, sway: rnd(0, 6), color: PAL.P }); }
    splash(x, y) { for (let i = 0; i < 9; i++) this.add({ x: x + rnd(-6, 6), y, vx: rnd(-46, 46), vy: rnd(-110, -40), g: 330, life: rnd(0.3, 0.5), size: pick([1, 2]), color: pick(['#ffffff', '#a8eef0', '#58cfe0']) }); }
    update(dt) {
      for (const p of this.list) {
        p.t += dt;
        if (p.t < 0) continue;
        p.vy += p.g * dt;
        const k = Math.max(0, 1 - p.drag * dt);
        p.vx *= k; p.vy *= p.g ? 1 : k;
        p.x += p.vx * dt + (p.sway !== undefined ? Math.sin(p.t * 4 + p.sway) * 12 * dt : 0);
        p.y += p.vy * dt;
      }
      this.list = this.list.filter((p) => p.t < p.life);
    }
    draw(g, cx, cy) {
      for (const p of this.list) {
        if (p.t < 0) continue;
        const x = Math.round(p.x) - cx, y = Math.round(p.y) - cy, u = p.t / p.life;
        g.fillStyle = p.color;
        if (p.kind === 'star') {
          const r = u < 0.25 || u > 0.75 ? 0 : u < 0.4 || u > 0.6 ? 1 : 2;
          g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1);
        } else if (p.kind === 'text') {
          PBA.text(g, p.str, x, y, { color: p.color, outline: PAL.f, align: 'center' });
        } else if (p.kind === 'heart') {
          g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y + 1, 1, 1);
        } else if (p.kind === 'bubble') {
          g.fillRect(x, y - 1, 2, 1); g.fillRect(x - 1, y, 1, 2); g.fillRect(x + 2, y, 1, 2); g.fillRect(x, y + 2, 2, 1);
        } else if (p.kind === 'piece') {
          if (u > 0.7 && Math.floor(p.t * 30) & 1) continue;
          g.save(); g.translate(x, y); g.rotate((Math.floor(p.t * p.spin) * Math.PI) / 2); g.drawImage(p.img, p.sx, p.sy, p.w, p.h, -(p.w >> 1), -(p.h >> 1), p.w, p.h); g.restore();
        } else if (p.kind === 'petal') {
          const flat = Math.sin(p.t * 7 + p.sway) > 0;
          g.fillRect(x, y, flat ? 3 : 2, flat ? 1 : 2);
        } else {
          const s = p.shrink ? Math.max(1, Math.round(p.size * (1 - u * 0.7))) : p.size;
          g.fillRect(x - (s >> 1), y - (s >> 1), s, s);
        }
      }
    }
  }
  PBA.Particles = Particles;
})(window);
