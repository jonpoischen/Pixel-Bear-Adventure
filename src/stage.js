/* Draws the moving parts of a level: platforms, vehicles, barrels, fire bars,
 * wind, portals, quicksand, floods, rolling giants, and Peppermint's rescue.
 * It only reads the world; nothing here changes the simulation. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, VIEW_W: VW, VIEW_H: VH, TILE: T } = PBA;

  const RIDES = { woods: 'raft', beach: 'raft', sunset: 'raft', tidecave: 'raft', snow: 'sled', icecave: 'sled', aurora: 'sled', desert: 'carpet', pyramid: 'cart', grave: 'coffin', castle: 'coffin', space: 'saucer', station: 'saucer' };
  const FLOODS = { // body, deep, crest, foam
    ink: ['#2b1f52', '#1a1236', '#8a63bd', '#dcb6ff'], sand: ['#d99a4a', '#b0713a', '#ffe49a', '#fff8dc'],
    acid: ['#4aa83a', '#2b6f35', '#c4f07a', '#fbffd8'], plasma: ['#1c7a4a', '#0f4a35', '#7dff9a', '#f0fff4'],
  };
  const PORTALS = [['#dff4fb', '#5fb8f0', '#22589c'], ['#fff3a8', '#f3852b', '#9c2a26'], ['#f0fff4', '#5fd67a', '#1c7a4a']];

  class Stage {
    constructor(level, sprites, biome, terrain) {
      Object.assign(this, { L: level, S: sprites, biome, terrain });
      this.back = PBA.bakeBack(level);
      this.slabs = {};
      this.sand = this.pools(PBA.TILES.SAND);
      this.woody = level.biome === 'woods' || level.biome === 'mossy';
      if (level.chaser) this.roller = PBA.roller(level.chaser.kind, level.chaser.r);
    }
    /** Runs of one liquid tile as rectangles that share a surface and a bed. */
    pools(tile) {
      const L = this.L, full = tile === PBA.TILES.WATER ? (x, y) => L.water(x, y) : (x, y) => L.get(x, y) === tile, out = [], surf = new Map(), id = (x, y) => y * L.w + x;
      // Every tile knows how high its own body of water reaches, so depth shading runs unbroken under ledges.
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
        if (!full(x, y) || surf.has(id(x, y))) continue;
        const todo = [[x, y]]; surf.set(id(x, y), y);
        while (todo.length) {
          const [a, b] = todo.pop();
          for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (c >= 0 && d >= 0 && c < L.w && d < L.h && full(c, d) && !surf.has(id(c, d))) { surf.set(id(c, d), y); todo.push([c, d]); }
        }
      }
      for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) {
        if (!full(x, y) || full(x, y - 1)) continue;
        let h = 1;
        while (full(x, y + h)) h++;
        const prev = out.find((r) => r.x + r.w === x && r.y === y && r.h === h);
        if (prev) prev.w++; else out.push({ x, y, w: 1, h, deep: y - surf.get(id(x, y)), top: !L.solid(x, y - 1) });
      }
      return out;
    }
    slab(w) { return this.slabs[w] || (this.slabs[w] = PBA.slab(this.L.biome, w)); }

    /** Copy part of the baked terrain (used to sink the bear in quicksand). */
    patch(g, x, y, w, h, cx, cy) {
      for (const c of this.terrain) {
        const l = Math.max(x, c.x), r = Math.min(x + w, c.x + c.img.width);
        if (r > l) g.drawImage(c.img, l - c.x, y, r - l, h, l - cx, y - cy, r - l, h);
      }
    }

    /* Behind the ground: rock walls, chains, tracks, wind and doors. */
    drawBack(g, cx, cy) { for (const c of this.back) if (c.x < cx + VW && c.x + c.img.width > cx) g.drawImage(c.img, c.x - cx, -cy); }
    drawWinds(g, w, cx, cy, t) {
      for (const o of this.L.winds) {
        const x0 = Math.round(o.x - cx), y0 = Math.round(o.y - cy);
        if (x0 > VW || x0 + o.w < 0 || y0 > VH || y0 + o.h < 0 || !PBA.blowing(o, w.t)) continue;
        const n = Math.round((o.w * o.h) / 1500), up = Math.abs(o.vy) > Math.abs(o.vx);
        for (let i = 0; i < n; i++) {
          const sp = 1.2 + (i % 4) * 0.35, len = 8 + (i % 3) * 7, a = PBA.hash(i, 3), b = (PBA.hash(i, 7) + t * sp * (up ? Math.sign(o.vy) * 0.6 : Math.sign(o.vx) * 130 / o.w)) % 1, u = b < 0 ? b + 1 : b;
          g.fillStyle = i & 1 ? '#ffffff' : '#cfe8f4'; g.globalAlpha = 0.7;
          if (up) g.fillRect(x0 + Math.floor(a * o.w), y0 + Math.floor(u * (o.h - len)), 1, len);
          else { const px = x0 + Math.floor(u * o.w), py = y0 + Math.floor(a * o.h + Math.sin(u * 9 + i) * 3); g.fillRect(px, py, len, 1); g.fillRect(px + len, py - 1, 2, 1); }
        }
        g.globalAlpha = 1;
      }
    }
    drawPortals(g, cx, cy, t) {
      for (const o of this.L.portals) {
        const x = Math.round(o.x - cx), y = Math.round(o.y - cy) - 15;
        if (x < -20 || x > VW + 20 || y < -30 || y > VH + 30) continue;
        const [hi, mid, low] = PORTALS[o.hue % 3];
        for (let k = -15; k <= 15; k++) {
          const w = Math.round(10 * Math.sqrt(1 - (k / 15.5) * (k / 15.5)));
          for (let i = -w; i < w; i++) {
            const d = Math.hypot(i / 10, k / 15), s = Math.sin(Math.atan2(k, i) * 2 + d * 9 - t * 6);
            g.fillStyle = Math.abs(i) >= w - 1 || Math.abs(k) > 14 ? PAL.f : d > 0.8 ? hi : s > 0.35 ? mid : low;
            g.fillRect(x + i, y + k, 1, 1);
          }
        }
      }
    }

    drawPlatforms(g, w, cx, cy, t) {
      const S = this.S, near = (x) => x > cx - 100 && x < cx + VW + 60, dot = (x, y, c) => { g.fillStyle = PAL.f; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = c; g.fillRect(x - 1, y - 1, 2, 2); };
      for (const pl of w.platforms) {
        const d = pl.def;
        if (d.rail) { // the line it will follow
          g.fillStyle = PAL.f;
          for (let i = 1; i < d.rail.length; i++) {
            const [x0, y0] = d.rail[i - 1], [x1, y1] = d.rail[i], n = Math.hypot(x1 - x0, y1 - y0);
            for (let k = 0; k < n; k += 8) { const x = Math.round(x0 + ((x1 - x0) * k) / n - cx) + 24, y = Math.round(y0 + ((y1 - y0) * k) / n - cy) + 12; if (x > -4 && x < VW + 4) { g.fillStyle = PAL.f; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = PAL.r; g.fillRect(x, y, 2, 2); } }
          }
        }
        if (!near(pl.x)) continue;
        const x = Math.round(pl.x - cx), y = Math.round(pl.y - cy);
        if (d.swing || d.orbit) {
          const hx = d.x - cx, hy = d.y - cy, tx = x + pl.w / 2, n = Math.hypot(tx - hx, y - hy);
          for (let k = 6; k < n; k += 6) dot(Math.round(hx + ((tx - hx) * k) / n), Math.round(hy + ((y - hy) * k) / n), d.swing ? PAL.S : PAL.c);
          dot(Math.round(hx), Math.round(hy), PAL.Y); dot(Math.round(hx) + 1, Math.round(hy) + 1, PAL.O);
        }
        if (d.rail) PBA.drawSprite(g, S.vehicles[RIDES[this.L.biome] || 'raft'], 0, x, y);
        else if (pl.crumble) {
          if (!pl.gone) PBA.drawSprite(g, S.crumble, 0, x + (pl.c ? Math.round(Math.sin(t * 60)) : 0), y);
          else { const fall = pl.c - PBA.TUNING.crumbleTime; if (fall < 0.6) PBA.drawSprite(g, S.crumble, 0, x, y + 1000 * fall * fall); }
        } else if (d.blink) this.drawBlink(g, pl, x, y, t);
        else if (this.woody && pl.w === 48) PBA.drawSprite(g, S.platform, 0, x, y);
        else g.drawImage(this.slab(pl.w), x, y);
      }
    }
    /** Solid light: flickers before it goes, leaves an outline while away. */
    drawBlink(g, pl, x, y, t) {
      if (pl.gone) { g.fillStyle = PAL.r; g.globalAlpha = 0.55; for (let k = 0; k < pl.w; k += 6) { g.fillRect(x + k, y, 3, 1); g.fillRect(x + k, y + 8, 3, 1); } g.globalAlpha = 1; return; }
      const dim = pl.warn && Math.floor(t * 18) & 1, r = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(a, b, c, d); };
      r(x, y, pl.w, 10, PAL.f); r(x + 1, y + 1, pl.w - 2, 8, dim ? '#9c2447' : '#e2476a'); r(x + 1, y + 1, pl.w - 2, 2, dim ? '#e2476a' : '#ff9db0'); r(x + 1, y + 7, pl.w - 2, 2, '#9c2447');
      for (let k = 4; k < pl.w - 4; k += 8) r(x + k, y + 4, 4, 2, dim ? '#9c2447' : '#fffff8');
    }
    drawBelts(g, cx, cy, t) {
      for (const b of this.L.belts) {
        const x0 = Math.round(b.x - cx), y = Math.round(b.y - cy);
        if (x0 > VW || x0 + b.w < 0) continue;
        g.fillStyle = PAL.f; g.fillRect(x0, y - 1, b.w, 8); g.fillStyle = '#3a4152'; g.fillRect(x0 + 1, y, b.w - 2, 6);
        const o = (((t * b.v) % 12) + 12) % 12, dir = Math.sign(b.v);
        for (let x = -12 + o; x < b.w; x += 12) for (let k = 0; k < 6; k++) { const px = Math.round(x + dir * (k < 3 ? k : 5 - k)) + 4; if (px > 0 && px < b.w - 3) { g.fillStyle = PAL.Y; g.fillRect(x0 + px, y + k, 3, 1); } }
      }
    }

    drawLetters(g, w, cx, cy, t) {
      for (const l of w.letters) {
        if (l.got || l.x < cx - 20 || l.x > cx + VW + 20) continue;
        const s = this.S.letters[l.i];
        PBA.drawSprite(g, s, PBA.frameAt(s, 'idle', t + l.i * 0.3), l.x - cx, l.y - cy + Math.sin(t * 3 + l.i) * 1.6);
      }
    }

    /* In front of the bear. */
    drawBarrels(g, w, cx, cy, t) {
      const p = w.player;
      for (const b of w.barrels) {
        const x = b.x - cx, y = b.y - cy;
        if (x < -30 || x > VW + 30) continue;
        const mine = p.barrel === b, a = (b.angle * Math.PI) / 180;
        if (mine) { // the bear peeks out of the mouth, and dots show the line of fire
          PBA.drawSprite(g, this.S.bear, 0, x + Math.cos(a) * 7, y + 9 - Math.sin(a) * 9, Math.cos(a) < -0.1);
          for (let k = 0; k < 4; k++) { const d = 24 + ((k * 11 + t * 40) % 44); g.fillStyle = PAL.f; g.fillRect(Math.round(x + Math.cos(a) * d) - 1, Math.round(y - Math.sin(a) * d) - 1, 4, 4); g.fillStyle = PAL.H; g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y - Math.sin(a) * d), 2, 2); }
        }
        const S = b.def.auto ? this.S.barrelAuto : this.S.barrel, k = (((Math.round(b.angle / 45) % 8) + 8) % 8), kick = b.cool > 0.2 ? 2 : 0;
        PBA.drawSprite(g, S, k, x - Math.cos(a) * kick + (mine && b.def.auto ? Math.round(Math.sin(t * 60)) : 0), y + Math.sin(a) * kick);
      }
    }
    drawBars(g, w, cx, cy) {
      const [core, glow, edge] = this.biome.trap;
      for (const b of this.L.bars) {
        const x = b.x - cx, y = b.y - cy, far = b.n * 9 + 12;
        if (x < -far || x > VW + far || y < -far || y > VH + far) continue;
        for (let k = 0; k < b.arms; k++) {
          const a = Math.PI * 2 * (w.t / b.period + b.phase + k / b.arms);
          for (let i = 1; i <= b.n; i++) {
            const px = Math.round(x + Math.cos(a) * i * 9), py = Math.round(y + Math.sin(a) * i * 9);
            g.fillStyle = PAL.f; g.fillRect(px - 4, py - 2, 9, 5); g.fillRect(px - 2, py - 4, 5, 9); g.fillRect(px - 3, py - 3, 7, 7);
            g.fillStyle = edge; g.fillRect(px - 3, py - 2, 7, 5); g.fillRect(px - 2, py - 3, 5, 7);
            g.fillStyle = glow; g.fillRect(px - 2, py - 2, 5, 4); g.fillStyle = core; g.fillRect(px - 1, py - 2, 2, 2);
          }
        }
        const hx = Math.round(x), hy = Math.round(y);
        g.fillStyle = PAL.f; g.fillRect(hx - 6, hy - 6, 12, 12); g.fillStyle = PAL.s; g.fillRect(hx - 5, hy - 5, 10, 10); g.fillStyle = PAL.S; g.fillRect(hx - 5, hy - 5, 10, 2); g.fillStyle = edge; g.fillRect(hx - 2, hy - 2, 4, 4);
      }
    }
    drawSand(g, cx, cy, t) {
      for (const r of this.sand) {
        const x = r.x * T, y = r.y * T, w = r.w * T;
        if (x - cx > VW || x + w < cx) continue;
        this.patch(g, x, y + 4, w, r.h * T - 4, cx, cy);
        g.fillStyle = this.biome.terrain[3]; // a slow swirl on top
        for (let k = 0; k < w; k++) { const h = Math.round(Math.sin((k + t * 9) * 0.3) * 1.2); if (k > 0 && k < w - 1) g.fillRect(x + k - cx, y + 2 + h - cy, 1, 2); }
      }
    }
    drawFlood(g, w, cx, cy, t) {
      const f = w.flood;
      if (!f || f.y - cy > VH + 6) return;
      const [body, deep, crest, foam] = FLOODS[this.L.flood.kind], y = Math.round(f.y - cy);
      g.globalAlpha = 0.93; g.fillStyle = body; g.fillRect(0, y + 5, VW, VH); g.globalAlpha = 1;
      g.fillStyle = deep; g.fillRect(0, y + 46, VW, VH);
      for (let x = 0; x < VW; x++) {
        const wx = x + cx, h = Math.round(Math.sin(wx * 0.11 + t * 3.4) * 2 + Math.sin(wx * 0.05 - t * 2.2) * 2);
        g.fillStyle = body; g.fillRect(x, y + h, 1, 9 - h); g.fillStyle = crest; g.fillRect(x, y + h, 1, 3); g.fillStyle = foam; g.fillRect(x, y + h - 1, 1, 1);
      }
      for (let i = 0; i < 12; i++) { const u = (t * 0.7 + i * 0.29) % 1, x = Math.floor(PBA.hash(i, Math.floor(t * 0.7 + i * 0.29)) * VW), by = y + 40 - Math.round(u * 38), s = 2 + (i % 3); g.fillStyle = crest; g.fillRect(x, by, s, s); g.fillStyle = foam; g.fillRect(x, by, 1, 1); }
    }
    drawChaser(g, w, cx, cy) {
      const c = w.chaser;
      if (!c || c.over) return;
      const C = this.L.chaser, x = c.x - cx;
      if (x < -C.r * 2) return;
      const spin = C.kind === 'hole' ? w.t * 9 : c.x / C.r / (Math.PI * 2) * 16, k = ((Math.floor(spin) % 16) + 16) % 16;
      PBA.drawSprite(g, this.roller, k, x, c.y - cy + 2);
      if (C.kind === 'hole') for (let i = 0; i < 14; i++) { const u = (w.t * 1.3 + i * 0.37) % 1, a = i * 2.4 + u * 3, d = C.r * (2.4 - u * 1.7); g.fillStyle = i & 1 ? PAL.P : PAL.r; g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(c.y - cy - C.r + Math.sin(a) * d), 2, 2); }
    }

    /** Peppermint: iced and hanging in the middle of the arena, then free (or
     *  stolen, once). */
    drawPeppermint(g, w, cx, cy, t) {
      const o = w.pep, S = this.S;
      if (!o || (o.fate === 'ufo' && o.stage === 4)) return;
      const x = o.x - cx, y = o.y - cy, iced = o.fate === 'ufo' || o.stage < 2;
      if (o.fate === 'ufo' && o.stage) {
        const sy = Math.round(o.stage === 1 ? -20 + Math.min(1, o.t) * Math.max(24, o.y - cy - 34) : Math.min(o.y - cy, o.y - cy) - 34), sx = Math.round(x);
        const v = S.ufo; // a big saucer drags her off, beam and all
        if (o.stage === 2 || o.t > 0.6) { g.globalAlpha = 0.4; for (let k = 0; k < 74; k++) { const n = 9 + (k >> 2); g.fillStyle = (k + Math.floor(t * 40)) % 8 < 4 ? PAL.N : PAL.r; g.fillRect(sx - n, sy + 6 + k, n * 2, 1); } g.globalAlpha = 1; }
        g.drawImage(v.img, (Math.floor(t * 8) & 1) * v.fw, 0, v.fw, v.fh, sx - 28, sy - 26, 56, 36);
      }
      if (iced) {
        if (!o.stage && !(w.boss && w.boss.dead && o.fate === 'ufo')) for (let k = 0; k < y - 34; k += 6) { const px = Math.round(x); g.fillStyle = PAL.f; g.fillRect(px - 2, k, 4, 5); g.fillStyle = PAL.S; g.fillRect(px - 1, k + 1, 2, 3); }
        const shake = o.stage === 1 && o.fate !== 'ufo' ? Math.round(Math.sin(t * 60) * 1.5) : 0;
        PBA.drawSprite(g, S.peppermint, PBA.frameAt(S.peppermint, o.stage === 1 ? 'jump' : 'idle', t), x + shake, y - 6, true);
        g.globalAlpha = 0.55; PBA.drawSprite(g, S.cube, 0, x + shake, y); g.globalAlpha = 1;
        g.fillStyle = PAL.T; const l = Math.round(x) + shake - 17, top = Math.round(y) - 33; // crisp edges over the clear ice
        g.fillRect(l + 1, top, 32, 1); g.fillRect(l + 1, top + 35, 32, 1); g.fillRect(l, top + 1, 1, 34); g.fillRect(l + 33, top + 1, 1, 34);
        g.fillStyle = PAL.r; g.fillRect(l + 3, top + 3, 3, 10); g.fillRect(l + 7, top + 3, 2, 5); g.fillRect(l + 27, top + 22, 2, 9);
        if (o.stage === 1 && o.fate !== 'ufo') { g.globalAlpha = 0.8; PBA.drawSprite(g, S.cube, 1, x + shake, y); g.globalAlpha = 1; }
        return;
      }
      PBA.drawSprite(g, S.peppermint, PBA.frameAt(S.peppermint, o.stage === 2 ? 'fall' : o.stage === 3 ? 'run' : 'cheer', t), x, y, w.player.x < o.x);
    }
  }
  PBA.Stage = Stage;
})(window);
