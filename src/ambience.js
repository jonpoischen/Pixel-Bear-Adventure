/* Life and weather around the action: birds, balloons, boats and comets far off
 * in the sky, butterflies and other small creatures near the ground, and rain,
 * thunder, blizzards and sandstorms on some levels. Purely for looks: nothing
 * here can touch the bear, and the simulation never hears about it.
 *
 * A level asks for weather in its meta data: sky: 'rain', 'storm', 'blizzard',
 * 'sandstorm' or 'comets'. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, VIEW_W: VW, VIEW_H: VH, TILE: T, hash } = PBA;
  const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

  /* What lives where. far: things in the sky. near: small creatures, with how
   * many to a screen. sit: shy little animals on the ground. */
  const LIFE = {
    woods: { far: ['birds', 'balloon'], tint: '#3f6f9a', near: { butterfly: 2.2, dragonfly: 0.7, seed: 1.2 }, sit: 'robin' },
    beach: { far: ['gulls', 'boat'], tint: '#fbfbf2', near: { butterfly: 1.6, dragonfly: 0.8 }, sit: 'sandpiper' },
    sunset: { far: ['gulls', 'boat'], tint: '#5a2f52', near: { butterfly: 1, firefly: 2.4 }, sit: 'sandpiper' },
    dusk: { far: ['birds'], tint: '#3a1836', near: { moth: 1.6, firefly: 2.6 }, sit: 'crow' },
    snow: { far: ['geese'], tint: '#4f7ea6', near: { snowfly: 1.6 }, sit: 'robin' },
    aurora: { far: ['comet', 'geese'], tint: '#0c1024', near: { snowfly: 2 }, sit: null },
    desert: { far: ['circling', 'balloon'], tint: '#8a4a2c', near: { dragonfly: 1.2, butterfly: 0.6 }, sit: 'lizard' },
    grave: { haunt: '#0f0c22', far: ['bats', 'comet', 'bats'], tint: '#0f0c22', near: { firefly: 1.6, moth: 1.4, soul: 0.8 }, sit: 'crow' },
    space: { far: ['comet', 'satellite', 'astronaut'], tint: '#d9d6ea', near: { spark: 1.6 }, sit: null },
    mossy: { far: [], near: { firefly: 2.6, moth: 0.8 }, sit: 'mouse' },
    tidecave: { far: [], near: { firefly: 1.4 }, sit: null },
    crystal: { far: [], near: { spark: 2.6, moth: 0.6 }, sit: 'mouse' },
    icecave: { far: [], near: { snowfly: 1.8 }, sit: null },
    pyramid: { far: [], near: { moth: 1.6 }, sit: 'lizard' },
    castle: { haunt: '#0f0c1a', far: [], near: { moth: 1.8, soul: 0.5 }, sit: 'mouse' },
    station: { far: [], near: { spark: 1 }, sit: null },
  };
  const WINGS = [['#f4899b', '#fffff8'], ['#ffd23f', '#fff3a8'], ['#5fb8f0', '#dff4fb'], ['#f3852b', '#ffd694'], ['#c79af0', '#f0e0ff'], ['#fffff8', '#dcecee']];
  const SIT = { // two frames on the ground, two in flight (or running)
    robin: { fly: true, pal: { b: '#6a4a32', r: '#d8402f', w: '#fff3df', y: '#e08a1e', d: '#3b230d' }, rows: [['..bbb..', '.bbdby.', 'bbbrr..', 'bbbrr..', '..bw...', '..d.d..'], ['.......', '..bbb..', '.bbbbd.', 'bbbrrby', 'bbbrr.y', '..d.d..'], ['b.....b', 'bb.b.bb', '.bbbbdy', '..brr..', '...w...'], ['.......', '...bbb.', 'bbbbbdy', 'b.brr.b', 'b..w...']] },
    sandpiper: { fly: true, pal: { b: '#a8866a', r: '#fffff8', w: '#fffff8', y: '#3b230d', d: '#6a4a32' }, rows: [['...bb..', '...bdyy', '.bbbr..', 'bbbrr..', '..d.d..', '..d.d..'], ['.......', '...bb..', '.bbbdy.', 'bbbrr.y', '..d.d..', '..d.d..'], ['b.....b', 'bb.b.bb', '.bbbbdy', '..brr..', '.......'], ['.......', '...bbb.', 'bbbbbdy', 'b.brr.b', 'b......']] },
    crow: { fly: true, pal: { b: '#17131f', r: '#2c2540', w: '#2c2540', y: '#7a6f9a', d: '#f4ecc8' }, rows: [['...bbb.', '...bdby', '.bbbb..', 'bbbrb..', 'b.bb...', '..y.y..'], ['.......', '...bbb.', '.bbbbdb', 'bbbrb.y', 'b.bb...', '..y.y..'], ['b.....b', 'bb.b.bb', '.bbbbdy', '..brb..', '.......'], ['.......', '...bbb.', 'bbbbbdy', 'b.brb.b', 'b......']] },
    lizard: { pal: { b: '#6f9a4a', r: '#a8c46a', w: '#4a6a35', y: '#ffd23f', d: '#19140e' }, rows: [['.........', '.........', 'b....bbb.', '.bbrrrbdb', '..w...w..'], ['.........', '......bb.', 'bb...bbdb', '..brrrb..', '..w...w..'], ['.........', '.........', 'bb...bbb.', '..brrrbdb', '.w.....w.'], ['.........', '.........', '.b...bbb.', 'b.brrrbdb', '...w.w...']] },
    mouse: { pal: { b: '#8f8a9a', r: '#b5b0c0', w: '#f4899b', y: '#f4899b', d: '#19140e' }, rows: [['.........', '.........', '......bw.', '...bbbbdb', 'wwbrrrbb.', '...w..w..'], ['.........', '.........', '......bw.', '...bbbbbb', 'wwbrrrbb.', '...w..w..'], ['.........', '.........', '......bw.', '..bbbbbdb', 'wwbrrrbb.', '..w....w.'], ['.........', '.........', '......bw.', '..bbbbbdb', 'wwbrrrbb.', '....ww...']] },
  };

  const BAT = [ // wings up, level, down
    ['X.............X', 'XX...X...X...XX', '.XXX.XXXXX.XXX.', '..XXXXXXXXXXX..', '....XXXXXXX....', '......XXX......'],
    ['...............', '.....X...X.....', '..XX.XXXXX.XX..', '.XXXXXXXXXXXXX.', 'XX..XXXXXXX..XX', '......XXX......'],
    ['...............', '.....X...X.....', '.....XXXXX.....', '...XXXXXXXXX...', '..XXXXXXXXXXX..', '.XX.X.XXX.X.XX.', '.X...........X.'],
  ];

  class Ambience {
    constructor(level, biome) {
      const life = LIFE[level.biome] || LIFE.woods;
      Object.assign(this, { L: level, biome, life, kind: level.sky || null, t: 0, near: [], sitters: [] });
      this.windy = ['storm', 'blizzard', 'sandstorm'].includes(this.kind);
      this.wet = this.kind === 'rain' || this.kind === 'storm';
      this.flash = 0; this.bolt = null; this.next = 3.5; this.boom = 0;
      this.seed = level.id.length * 13 + level.id.charCodeAt(0);
      if (!level.lab) this.settle();
    }
    /** Find homes in open air over firm ground. */
    settle() {
      const L = this.L, air = (x, y) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (L.get(x + i, y + j) !== 0) return false; return true; };
      const span = L.tall ? (L.w * L.h) / 330 : L.w / 24, S = this.seed; // screens in this level
      const clear = (x, y) => !L.enemies.some((e) => Math.abs(e.x - x) < 60 && Math.abs(e.y - y) < 40);
      let n = 0;
      for (const kind in this.life.near) {
        if (this.wet && kind !== 'soul') continue; // wings and rain do not mix
        for (let k = Math.round(this.life.near[kind] * span), tries = k * 14; k > 0 && tries > 0; tries--) {
          n++;
          const tx = 1 + Math.floor(hash(n, S) * (L.w - 2)); let ty = Math.floor(hash(n, S + 1) * L.h);
          if (!L.tall) ty = 6 + Math.floor(hash(n, S + 1) * (L.h - 8));
          if (!air(tx, ty)) continue;
          let drop = 0; while (drop < 6 && !L.stand(tx, ty + drop)) drop++;
          if (drop > 5 && kind !== 'seed' && kind !== 'spark') continue;
          this.near.push({ kind, x: tx * T + 8, y: ty * T, k: n, col: Math.floor(hash(n, S + 2) * WINGS.length), off: 0 });
          k--;
        }
      }
      const who = this.life.sit;
      if (who && !this.wet) for (let k = Math.round(span * 0.9), tries = k * 25; k > 0 && tries > 0; tries--) {
        n++;
        const tx = 2 + Math.floor(hash(n, S) * (L.w - 4)), ty = 3 + Math.floor(hash(n, S + 1) * (L.h - 4));
        if (!L.stand(tx, ty) || !L.stand(tx - 1, ty) || !L.stand(tx + 1, ty) || L.get(tx, ty - 1) !== 0 || L.get(tx, ty - 2) !== 0 || !clear(tx * T, ty * T)) continue;
        if (Math.abs(tx * T - L.spawn.x) < 90 && Math.abs(ty * T - L.spawn.y) < 60) continue;
        this.sitters.push({ x: tx * T + 8, y: ty * T, k: n, gone: 0, dir: hash(n, 5) > 0.5 ? 1 : -1 });
        k--;
      }
    }
    reset() { for (const s of this.sitters) s.gone = 0; }

    update(dt, G) {
      this.t += dt;
      const p = G.world.player, c = G.camera, P = G.particles;
      for (const s of this.sitters) {
        if (!s.gone && Math.abs(p.x - s.x) < 46 && Math.abs(p.y - s.y) < 40) { s.gone = 0.001; s.dir = p.x < s.x ? 1 : -1; }
        if (s.gone) s.gone += dt;
      }
      for (const b of this.near) b.off += ((Math.abs(p.x - b.x) < 30 && Math.abs(p.y - 8 - b.y) < 30 ? 26 : 0) - b.off) * Math.min(1, 2.4 * dt); // up and out of his way
      if (this.wet && Math.random() < dt * 46) { // drops bounce off whatever they land on
        const x = c.x + Math.random() * VW, tx = Math.floor(x / T);
        for (let ty = Math.max(0, Math.floor(c.y / T)); ty < Math.min(this.L.h, (c.y + VH) / T); ty++) {
          if (this.L.solid(tx, ty) && ty === Math.floor(c.y / T)) break;
          if (this.L.stand(tx, ty) || this.L.water(tx, ty)) { if (!this.under(tx, ty - 1)) for (const d of [-1, 1]) P.add({ x, y: ty * T, vx: d * (10 + Math.random() * 16), vy: -34 - Math.random() * 20, g: 260, life: 0.2, size: 1, color: '#c9e6f4' }); break; }
        }
      }
      if (this.kind === 'blizzard' && Math.random() < dt * 60) P.add({ kind: 'dot', x: c.x + VW * (0.2 + Math.random()), y: c.y + Math.random() * VH - 20, vx: -190 - Math.random() * 90, vy: 30 + Math.random() * 40, life: 1.6, size: Math.random() < 0.3 ? 2 : 1, sway: Math.random() * 6, color: Math.random() < 0.5 ? '#ffffff' : '#8fb9da' });
      if (this.kind === 'sandstorm' && Math.random() < dt * 70) P.grit(c.x + Math.random() * (VW + 60), c.y + Math.random() * VH);
      if (this.kind === 'storm') {
        this.flash = Math.max(0, this.flash - dt);
        if (this.boom > 0 && (this.boom -= dt) <= 0) G.sound.play('thunder');
        if ((this.next -= dt) <= 0) { // light first, sound after
          this.next = 6 + Math.random() * 7; this.flash = 0.5; this.boom = 0.35 + Math.random() * 0.7;
          let x = 60 + Math.random() * (VW - 120), y = 0; const pts = [[x, y]];
          while (y < 92) { x += (Math.random() - 0.5) * 26; y += 9 + Math.random() * 9; pts.push([x, y]); }
          this.bolt = pts;
        }
      }
    }
    /** Is this tile below a roof or inside a cave? */
    under(tx, ty) { return !!this.L.back[Math.max(0, ty) * this.L.w + tx]; }

    /* ------------------------------ Far away ------------------------------ */
    sky(g, cx, cy, t) {
      const rise = cy * 0.05, dark = { rain: 0.3, storm: 0.5, blizzard: 0.16, sandstorm: 0.2 }[this.kind];
      if (dark) {
        g.globalAlpha = dark; box(g, 0, 0, VW, VH, { blizzard: '#dcecf6', sandstorm: '#d99a4a' }[this.kind] || '#141a30'); g.globalAlpha = 1;
        if (this.wet) this.clouds(g, cx, rise, t);
        if (this.flash > 0) this.lightning(g);
      }
      if (this.wet || this.kind === 'blizzard') return;
      this.life.far.forEach((f, i) => FAR[f](g, t + this.seed * 7, i, cx, rise, this.life.tint, this.seed));
      if (this.kind === 'comets') for (let i = 0; i < 4; i++) FAR.comet(g, t * 1.8 + i * 5.3, i + 3, cx, rise, '', this.seed + i);
    }
    /* The castle and its graves: bats deep in the dark, and pale lights that
     * turn out to have faces. They drift behind everything and touch nobody. */
    haunt(g, cx, cy, t) {
      const tint = this.life.haunt, S = this.seed, W = 540, H = 300, wrap = (v, n) => ((v % n) + n) % n;
      if (!tint) return;
      for (let k = 0; k < 8; k++) {
        const glow = Math.sin(t * 0.55 + k * 1.9) * 0.5 + 0.5; if (glow < 0.1) continue;
        const x = Math.round(wrap(hash(k, S) * W - cx * 0.5 + Math.sin(t * 0.23 + k * 2) * 46, W) - 70), y = Math.round(wrap(hash(k, S + 3) * H - cy * 0.5 + Math.sin(t * 0.6 + k) * 13, H) - 40), c = k % 3 ? '#a9e0d0' : '#c3b4f2';
        for (const [r, a] of [[17, 0.07], [11, 0.1]]) { g.globalAlpha = a * glow; for (let j = -r; j <= r; j += 2) { const w = Math.round(Math.sqrt(r * r - j * j)); box(g, x - w, y + j, w * 2, 2, c); } }
        g.globalAlpha = 0.5 * glow;
        if (k % 4 === 3) { box(g, x - 2, y - 1, 5, 3, '#f0fffa'); box(g, x - 1, y - 2, 3, 5, '#f0fffa'); continue; } // only a light, this one
        const d = Math.sin(t * 0.23 + k * 2 + 1.57) < 0 ? -1 : 1;
        for (let j = 0; j < 13; j++) { const w = j < 1 ? 2 : j < 2 ? 4 : 5, s = j > 7 ? Math.round(Math.sin(t * 4 + j * 0.8 + k) * (j - 6) * 0.35) - d * (j > 9 ? 1 : 0) : 0; if (j < 11) box(g, x - w + s, y - 6 + j, w * 2, 1, c); else for (const q of [-5, -1, 3]) box(g, x + q + s, y - 6 + j, j < 12 ? 2 : 1, 1, c); }
        g.globalAlpha = 0.8 * glow; box(g, x - 3 + d, y - 3, 2, 3, tint); box(g, x + 1 + d, y - 3, 2, 3, tint); box(g, x - 1 + d, y + 1, 2, 2, tint);
      }
      g.globalAlpha = 1;
      for (let k = 0; k < 11; k++) {
        const d = hash(k, S + 7) < 0.5 ? -1 : 1, v = 24 + hash(k, 9) * 26, far = k % 3 === 0;
        const x = Math.round(wrap(hash(k, S + 1) * W + t * v * d - cx * 0.6, W) - 70), y = Math.round(wrap(hash(k, S + 2) * H - cy * 0.6, H) - 40 + Math.sin(t * 2.3 + k) * 9 + Math.sin(t * 5 + k * 2) * 2);
        const f = Math.floor(t * 10 + k * 1.7) % 4, rows = BAT[f === 3 ? 1 : f];
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'X') { let n = 1; while (row[i + n] === 'X') n++; box(g, x - 7 + i, y - 3 + j, n, 1, tint); i += n; } });
        if (!far) { box(g, x - 1, y - 1, 1, 1, '#d8506a'); box(g, x + 1, y - 1, 1, 1, '#d8506a'); }
      }
    }
    clouds(g, cx, rise, t) { // a heavy, slow ceiling of cloud in three flat tones
      for (const [k, col, speed, y0] of [[0, '#39425e', 5, 30], [1, '#4d5876', 9, 21], [2, '#65718f', 14, 11]]) {
        g.fillStyle = col;
        for (let x = 0; x < VW; x++) {
          const u = x + cx * (0.05 + k * 0.03) + t * speed, h = y0 - rise + Math.abs(Math.sin(u * 0.031 + k)) * 9 + Math.abs(Math.sin(u * 0.083 + k * 2)) * 4;
          if (h > 0) g.fillRect(x, 0, 1, Math.round(h));
        }
      }
    }
    lightning(g) {
      const u = this.flash / 0.5;
      if (this.bolt && u > 0.45) this.bolt.forEach(([x, y], i) => {
        const q = this.bolt[i + 1]; if (!q) return;
        const n = Math.ceil(Math.max(Math.abs(q[0] - x), q[1] - y));
        for (let k = 0; k < n; k++) { const px = x + ((q[0] - x) * k) / n, py = y + ((q[1] - y) * k) / n; box(g, px - 1, py, 3, 1, '#b9c8ff'); box(g, px, py, 1, 1, '#ffffff'); }
      });
      g.globalAlpha = 0.24 * u; box(g, 0, 0, VW, VH, '#dfe8ff'); g.globalAlpha = 1; // one soft glow, never a strobe
    }

    /* ------------------------------ Close by ------------------------------ */
    creatures(g, cx, cy, t) {
      for (const b of this.near) {
        const s = b.k * 1.7, x0 = b.x - cx, y0 = b.y - cy;
        if (x0 < -50 || x0 > VW + 50 || y0 < -60 || y0 > VH + 40) continue;
        NEAR[b.kind](g, x0, y0 - b.off, t, s, WINGS[b.col], b);
      }
      const who = SIT[this.life.sit];
      if (who) for (const b of this.sitters) {
        let x = b.x - cx, y = b.y - cy, f = (t * 0.9 + b.k) % 3 < 0.7 ? 1 : 0, dir = b.dir;
        if (b.gone) { // off it goes
          const u = b.gone; f = 2 + (Math.floor(u * 16) & 1);
          if (u > 3) continue;
          x += dir * u * (who.fly ? 62 : 96); if (who.fly) y -= u * 46 + u * u * 16; else if (u > 0.55) continue;
        } else dir = (Math.floor(t * 0.23 + b.k * 0.7) & 1) ? 1 : -1;
        if (x < -20 || x > VW + 20 || y < -20 || y > VH + 20) continue;
        const rows = who.rows[f], w = rows[0].length;
        rows.forEach((r, j) => { for (let i = 0; i < w; i++) if (r[i] !== '.') box(g, x + (dir > 0 ? i : w - 1 - i) - (w >> 1), y - rows.length + j + 1, 1, 1, who.pal[r[i]]); });
      }
    }
    /** Rain and driving snow, in front of everything but the panels. */
    front(g, cx, cy, t) {
      if (!this.wet) return;
      const heavy = this.kind === 'storm', n = heavy ? 130 : 80, lean = heavy ? 0.42 : 0.16, L = this.L;
      for (let i = 0; i < n; i++) {
        const near = i % 3 === 0, sp = (near ? 330 : 250) + (i % 7) * 9, y = ((hash(i, 2) * 400 + t * sp - cy * (near ? 1 : 0.7)) % (VH + 30) + VH + 30) % (VH + 30) - 15;
        const x = ((hash(i, 3) * 900 - (y + t * sp * 0.2) * lean - cx * (near ? 1 : 0.7)) % (VW + 40) + VW + 40) % (VW + 40) - 20, tx = Math.floor((x + cx) / T), ty = Math.floor((y + cy) / T);
        if (tx < 0 || tx >= L.w || ty >= L.h || (ty >= 0 && (L.solid(tx, ty) || L.water(tx, ty) || this.under(tx, ty)))) continue;
        const len = near ? 7 : 4;
        g.globalAlpha = near ? 0.62 : 0.4; g.fillStyle = near ? '#d6ecf8' : '#a9c8de';
        for (let k = 0; k < len; k++) g.fillRect(Math.round(x - k * lean), Math.round(y + k), 1, 1);
      }
      g.globalAlpha = 1;
    }
  }

  /* Things that cross the sky. `i` keeps two of a kind from flying in step. */
  const cross = (t, i, seed, speed, gap, cx, drift) => { // where along its flight, or null while away
    const all = VW + gap, u = ((t * speed + hash(i, seed) * all - cx * drift) % all + all) % all, dir = hash(i, seed + 4) > 0.5 ? 1 : -1;
    return { x: dir > 0 ? u - 60 : VW + 60 - u, dir };
  };
  const wing = (g, x, y, up, c, big) => { // a far bird is five or seven pixels
    box(g, x, y, 1, 1, c);
    for (let k = 1; k <= (big ? 3 : 2); k++) { const dy = up ? -k + (k > 2 ? 1 : 0) : k > 1 ? 1 : 0; box(g, x - k, y + dy, 1, 1, c); box(g, x + k, y + dy, 1, 1, c); }
  };
  const flock = (count, big, speed, y0, v) => (g, t, i, cx, rise, tint, seed) => {
    for (let f = 0; f < 2; f++) {
      const o = cross(t, i + f * 9, seed, speed + f * 3, 260 + f * 170, cx, 0.05), y = y0 + hash(f, seed) * 34 - rise + Math.sin(t * 0.4 + f) * 4;
      for (let k = 0; k < count - f * 2; k++) {
        const row = (k + 1) >> 1, side = k & 1 ? 1 : -1, bx = o.x - o.dir * row * 9 + (v ? 0 : Math.sin(k * 5) * 5), by = y + side * row * (v ? 4 : 5) + Math.sin(t * 1.7 + k * 2) * 1.5;
        if (by > -4) wing(g, bx, by, Math.floor(t * 5 + k * 0.7) & 1, tint, big);
      }
    }
  };
  const FAR = {
    birds: flock(5, false, 15, 14, false),
    gulls: flock(4, true, 13, 16, false),
    geese: flock(7, true, 18, 14, true),
    bats(g, t, i, cx, rise, tint, seed) {
      const o = cross(t, i, seed, 24, 300, cx, 0.05);
      for (let k = 0; k < 9; k++) { const x = o.x + Math.sin(k * 3.1 + t * 1.3) * 22 - k * 5 * o.dir, y = 34 - rise + Math.cos(k * 2.3 + t * 1.7) * 14; wing(g, x, y, Math.floor(t * 9 + k) & 1, tint, k % 3 === 0); box(g, x, y - 1, 1, 1, tint); }
    },
    circling(g, t, i, cx, rise, tint, seed) {
      for (let k = 0; k < 3; k++) { const a = t * 0.5 + k * 2.1, x = 90 + hash(k, seed) * 180 - ((cx * 0.03) % 60) + Math.cos(a) * 26, y = 30 + k * 6 - rise + Math.sin(a) * 7; wing(g, x, y, Math.sin(t * 0.9 + k) > 0.6, tint, true); }
    },
    balloon(g, t, i, cx, rise, tint, seed) {
      if (seed % 3 === 0) return; // not over every level
      const o = cross(t, 5, seed, 4, 300, cx, 0.06), x = Math.round(o.x), y = Math.round(34 + Math.sin(t * 0.5) * 3 - rise), [a, b] = [['#d8402f', '#fff3df'], ['#e08a1e', '#5fb8f0'], ['#8a63bd', '#ffd23f']][seed % 3];
      for (let j = -9; j <= 10; j++) { const w = j < 3 ? Math.round(Math.sqrt(100 - j * j)) : Math.round(9.5 - (j - 3) * 0.95); for (let q = -w; q < w; q++) box(g, x + q, y + j, 1, 1, q === -w || q === w - 1 || j === -9 ? '#3b230d' : (Math.floor(((q / w) * 0.5 + 0.5) * 5) & 1) ? b : a); }
      box(g, x - 3, y + 11, 1, 4, '#3b230d'); box(g, x + 2, y + 11, 1, 4, '#3b230d'); box(g, x - 4, y + 15, 7, 5, '#3b230d'); box(g, x - 3, y + 16, 5, 3, '#a85f1c');
    },
    boat(g, t, i, cx, rise, tint, seed) {
      const o = cross(t, 7, seed, 3, 420, cx, 0.14), x = Math.round(o.x), y = Math.round(99 - rise * 4 + Math.sin(t * 1.6) * 0.8), d = o.dir;
      for (let j = 0; j < 11; j++) box(g, d > 0 ? x + 1 : x - 1 - (j >> 1), y - 14 + j, 1 + (j >> 1), 1, j % 4 === 3 ? '#e8d8c0' : '#fffff8');
      for (let j = 0; j < 8; j++) box(g, d > 0 ? x - 1 - (j >> 1) : x + 1, y - 11 + j, 1 + (j >> 1), 1, '#d8402f');
      box(g, x, y - 16, 1, 14, '#3b230d'); box(g, x - 7, y - 2, 15, 1, '#3b230d'); box(g, x - 6, y - 1, 13, 2, '#a85f1c'); box(g, x - 5, y + 1, 11, 1, '#3b230d');
    },
    comet(g, t, i, cx, rise, tint, seed) {
      const every = 7, n = Math.floor(t / every + i * 0.4), u = (t / every + i * 0.4) % 1 / 0.14;
      if (u > 1) return;
      const x = hash(n, seed + i) * VW * 0.8 + 90 - u * 120, y = 6 + hash(n, seed + 1) * 50 + u * 44 - rise * 0.4;
      for (let k = 0; k < 14; k++) { g.globalAlpha = (1 - k / 14) * (1 - u * 0.6); box(g, x + k * 2, y - k * 0.74, k < 2 ? 2 : 1, k < 2 ? 2 : 1, k < 4 ? '#fffff8' : '#8fa3dc'); }
      g.globalAlpha = 1;
    },
    satellite(g, t, i, cx, rise, tint, seed) {
      const o = cross(t, 2, seed, 9, 360, cx, 0.03), x = o.x, y = 26 - rise + Math.sin(t * 0.2) * 6;
      box(g, x - 9, y - 1, 6, 4, '#3f73b8'); box(g, x + 4, y - 1, 6, 4, '#3f73b8'); box(g, x - 9, y + 1, 19, 1, '#8fa3dc'); box(g, x - 2, y - 2, 5, 6, '#d9d6ea'); box(g, x - 2, y + 2, 5, 2, '#9b97b8');
      if (Math.floor(t * 1.4) & 1) box(g, x, y - 4, 1, 1, '#ff5a4a');
    },
    astronaut(g, t, i, cx, rise, tint, seed) {
      if (seed % 2) return;
      const o = cross(t, 3, seed, 5, 420, cx, 0.05), x = o.x, y = 66 - rise + Math.sin(t * 0.5) * 9, q = Math.floor(t * 0.4) & 1;
      box(g, x - 3, y - 4, 7, 6, '#d9d6ea'); box(g, x - 1, y - 3, 4, 3, '#e08a1e'); box(g, x - 3, y + 2, 6, 5, '#fffff8'); box(g, x - 5, y + (q ? 1 : 3), 2, 3, '#d9d6ea'); box(g, x + 3, y + (q ? 3 : 1), 2, 3, '#d9d6ea'); box(g, x - 3, y + 7, 2, q ? 3 : 2, '#9b97b8'); box(g, x + 1, y + 7, 2, q ? 2 : 3, '#9b97b8');
    },
  };
  /* Small creatures. x, y: home on screen; s: a number of its own; c: colours. */
  const flutter = (g, x, y, t, s, [a, b], size) => {
    const px = x + Math.sin(t * 0.7 + s) * 20 + Math.sin(t * 1.9 + s * 2) * 5, py = y + Math.sin(t * 1.3 + s) * 8 + Math.sin(t * 6 + s) * 1.6, open = Math.floor(t * 9 + s) & 1;
    if (open) { box(g, px - 3, py - 2, 2, 2, a); box(g, px + 2, py - 2, 2, 2, a); box(g, px - 2, py - 1, 1, size, b); box(g, px + 2, py - 1, 1, size, b); box(g, px - 2, py + 1, 1, 1, a); box(g, px + 2, py + 1, 1, 1, a); } else { box(g, px - 1, py - 3, 1, 4, a); box(g, px + 1, py - 3, 1, 4, a); }
    box(g, px, py - 2, 1, 4, '#2a1c14');
  };
  const NEAR = {
    butterfly: (g, x, y, t, s, c) => flutter(g, x, y, t, s, c, 2),
    moth: (g, x, y, t, s) => flutter(g, x, y, t * 1.2, s, ['#a89a8a', '#d6cbb8'], 1),
    snowfly: (g, x, y, t, s) => flutter(g, x, y, t * 0.8, s, ['#fbfdff', '#a9d6ee'], 2),
    dragonfly(g, x, y, t, s) { // darts, then hangs still
      const n = Math.floor(t * 0.6 + s), u = Math.min(1, ((t * 0.6 + s) % 1) * 4), at = (k) => [hash(k, 31) * 60 - 30, hash(k, 32) * 26 - 13], [ax, ay] = at(n), [bx, by] = at(n + 1), px = x + ax + (bx - ax) * u, py = y + ay + (by - ay) * u, d = bx > ax ? 1 : -1;
      for (let k = 0; k < 6; k++) box(g, px - d * k, py, 1, 1, k < 2 ? '#1c7a8a' : k & 1 ? '#5fd0f0' : '#2589ba');
      g.globalAlpha = 0.75; const up = Math.floor(t * 24) & 1; box(g, px - d * 2, py - (up ? 3 : 1), 1, up ? 3 : 1, '#dff8ff'); box(g, px - d * 3 - 1, py - (up ? 2 : 1), 2, 1, '#dff8ff'); g.globalAlpha = 1;
    },
    firefly(g, x, y, t, s) {
      const px = x + Math.sin(t * 0.5 + s) * 24, py = y + Math.sin(t * 0.8 + s * 3) * 11, glow = Math.sin(t * 2.1 + s * 5);
      if (glow < -0.2) return;
      g.globalAlpha = 0.22 * (0.4 + glow * 0.6); box(g, px - 2, py - 1, 5, 3, '#e8f07a'); box(g, px - 1, py - 2, 3, 5, '#e8f07a'); g.globalAlpha = 1; box(g, px, py, 1, 1, glow > 0.3 ? '#fbffd8' : '#b9d84a');
    },
    seed(g, x, y, t, s) { // dandelion fluff on the breeze
      const px = x + ((t * 7 + s * 30) % 120) - 60, py = y + Math.sin(t * 0.6 + s) * 10;
      box(g, px - 1, py - 2, 3, 1, '#fffff8'); box(g, px, py - 3, 1, 1, '#fffff8'); box(g, px, py - 1, 1, 3, '#d6cbb8');
    },
    spark(g, x, y, t, s) {
      const px = x + Math.sin(t * 0.3 + s) * 30, py = y + Math.cos(t * 0.4 + s * 2) * 16, glow = Math.sin(t * 1.6 + s * 4);
      if (glow < 0) return;
      box(g, px, py, 1, 1, '#fffff8'); if (glow > 0.6) { box(g, px - 1, py, 3, 1, '#c9d8f6'); box(g, px, py - 1, 1, 3, '#c9d8f6'); }
    },
    soul(g, x, y, t, s) { // a small pale light that wanders
      const px = x + Math.sin(t * 0.35 + s) * 34, py = y + Math.sin(t * 0.9 + s) * 9;
      g.globalAlpha = 0.35; for (let k = 0; k < 7; k++) box(g, px - (k >> 1) * 0.4 + Math.sin(t * 5 + k) * 1.2, py + k, Math.max(1, 4 - (k >> 1)), 1, '#a9e0d0'); g.globalAlpha = 0.8; box(g, px, py, 3, 2, '#dff8ee'); g.globalAlpha = 1;
    },
  };
  PBA.Ambience = Ambience;
})(window);
