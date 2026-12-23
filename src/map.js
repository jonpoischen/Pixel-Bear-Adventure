/* The world map: one long island chain, a trail of level markers, and Pixel
 * Bear walking between them. New trail is drawn in when a level is beaten. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, VIEW_W: VW, VIEW_H: VH, Grid, makeCanvas, hash, hexToRgb } = PBA;
  const MAP_W = VW * 4, WALK = 96;

  // Marker positions, five per screen-wide world.
  const SPOTS = [
    [52, 150], [112, 104], [178, 150], [246, 102], [322, 142],
    [434, 118], [494, 158], [562, 114], [632, 156], [706, 118],
    [822, 144], [886, 102], [952, 140], [1016, 162], [1090, 126],
    [1206, 108], [1268, 152], [1336, 110], [1402, 150], [1470, 112],
  ];
  // land, speck, shore, sea, foam
  const LANDS = [
    ['#5cb850', '#469a4a', '#e6c877', '#3f97d6', '#8fd6ea'],
    ['#f3dc9c', '#e0bd78', '#fff0c4', '#2fb2d6', '#a8eef0'],
    ['#eda63c', '#d6802f', '#8f3448', '#5a3f78', '#a574b0'],
    ['#eef7fc', '#c6e0ef', '#9cc6e0', '#4a86b8', '#b9e4f4'],
  ];
  const worldAt = (x, y) => Math.max(0, Math.min(3, Math.floor((x + Math.sin(y * 0.09) * 7 + Math.sin(y * 0.23) * 3) / VW)));

  function trail(a, b) { // right angles, like a board game
    const mx = Math.round((a[0] + b[0]) / 2);
    return [a, [mx, a[1]], [mx, b[1]], b];
  }
  function along(points, d) { // position after walking d pixels of a trail
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1], [bx, by] = points[i], n = Math.abs(bx - ax) + Math.abs(by - ay);
      if (d <= n || i === points.length - 1) { const u = n ? Math.min(1, d / n) : 1; return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, dx: Math.sign(bx - ax), done: i === points.length - 1 && d >= n }; }
      d -= n;
    }
  }

  function miniTree(tones, trunk) {
    const g = new Grid(15, 17);
    for (let y = 0; y < 12; y++) for (let x = 0; x < 13; x++) {
      const dx = (x - 6) / 6.2, dy = (y - 5.5) / 5.8;
      if (dx * dx + dy * dy < 1) g.set(1 + x, 1 + y, y + ((x >> 1) & 1) < 6 ? tones[0] : y < 9 ? tones[1] : tones[2]);
    }
    g.put([trunk + trunk + trunk, trunk + trunk + trunk, trunk + trunk + trunk], 6, 13);
    return g.outline('2');
  }
  const PALM = ['..222.222..', '.233323332.', '2333a2a3332', '232.2h2.232', '.2..2h2..2.', '....2h2....', '...2hh2....', '...2h2.....', '..2hh2.....', '...22......'];
  const PINE = ['.....2.....', '....2r2....', '....2r2....', '...2rra2...', '...2ra72...', '..2rraa72..', '...2aa72...', '..2rraa72..', '.2rraaa772.', '..2222222..', '....2h2....', '....222....'];
  function hill(body, shade, cap) {
    const g = new Grid(34, 24);
    for (let x = 0; x < 32; x++) {
      const top = 3 + Math.round(Math.abs(x - 15) * 1.15 + ((x * 5) % 3) * 0.6);
      for (let y = top; y < 23; y++) g.set(1 + x, y, y - top < 5 + ((x * 3) & 3) && top < 12 ? cap : x < 15 ? body : shade);
    }
    return g.outline('2');
  }

  class WorldMap {
    constructor(sprites, save, sound) {
      Object.assign(this, { S: sprites, save, sound });
      this.at = 0; this.t = 0; this.walk = null; this.reveal = null; this.camX = 0;
      this.totals = {};
      this.img = this.bake();
    }

    bake() {
      const [c, g] = makeCanvas(MAP_W, VH), img = g.createImageData(MAP_W, VH), d = img.data;
      const lands = LANDS.map((l) => l.map(hexToRgb));
      // Land hugs the trail: distance to the nearest trail point, plus wobble.
      const near = (x, y) => {
        let best = 1e9;
        for (const p of this.dots) { const q = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y) * 1.35; if (q < best) best = q; }
        return Math.sqrt(best);
      };
      this.dots = [];
      for (let i = 0; i < SPOTS.length; i++) {
        this.dots.push(SPOTS[i]);
        if (i) { const tr = trail(SPOTS[i - 1], SPOTS[i]); for (let k = 0; k < 200; k += 12) { const p = along(tr, k); this.dots.push([p.x, p.y]); if (p.done) break; } }
      }
      this.dots.push([12, 150], [MAP_W - 26, 104]);
      const field = new Float32Array(MAP_W * VH);
      for (let y = 0; y < VH; y += 2) for (let x = 0; x < MAP_W; x += 2) {
        const v = near(x, y) + Math.sin(x * 0.07) * 5 + Math.sin(y * 0.11 + x * 0.03) * 5 + Math.sin(x * 0.19 + y * 0.13) * 2;
        field[y * MAP_W + x] = field[y * MAP_W + x + 1] = v;
        if (y + 1 < VH) field[(y + 1) * MAP_W + x] = field[(y + 1) * MAP_W + x + 1] = v;
      }
      for (let y = 0; y < VH; y++) for (let x = 0; x < MAP_W; x++) {
        const L = lands[worldAt(x, y)], v = field[y * MAP_W + x];
        let col;
        if (v < 43) col = hash(x >> 1, y >> 1) > 0.965 || (y % 9 === 4 && hash(x >> 2, y) > 0.86) ? L[1] : L[0];
        else if (v < 47) col = L[2];
        else if (v < 49) col = [25, 20, 14];
        else if (v < 53) col = ((x + y) & 1) || v < 51 ? L[4] : L[3];
        else col = hash(x >> 2, y) > 0.985 ? L[4] : L[3];
        const i = (y * MAP_W + x) * 4;
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);

      // Scenery, kept clear of the trail and drawn back to front.
      const kinds = [
        [miniTree('3a7', 'h'), miniTree('3a7', 'h'), hill('a', '7', '3')],
        [new Grid(11, 11).put(PALM), new Grid(11, 11).put(PALM), hill('p', 'h', 'r')],
        [miniTree('GAB', 'v'), miniTree('GAB', 'v'), hill('B', 'v', 'G')],
        [new Grid(11, 12).put(PINE), new Grid(11, 12).put(PINE), hill('x', 'X', 'r')],
      ];
      const items = [];
      for (let i = 0; i < 1500; i++) {
        const x = Math.floor(hash(i, 21) * (MAP_W - 20)) + 10, y = Math.floor(hash(i, 22) * (VH - 60)) + 44, k = hash(i, 23) > 0.86 ? 2 : i & 1;
        const s = kinds[worldAt(x, y)][k], clear = k === 2 ? 25 : 16;
        if (field[y * MAP_W + x] > 37 || this.dots.some((p) => Math.abs(p[0] - x) < clear && y - p[1] > -13 && y - p[1] < s.h + 3)) continue;
        if (items.some((o) => Math.abs(o.x - x) < (k === 2 || o.k === 2 ? 26 : 12) && Math.abs(o.y - y) < 9)) continue;
        items.push({ x, y, s, k });
      }
      items.sort((a, b) => a.y - b.y).forEach((o) => o.s.paint(g, o.x - (o.s.w >> 1), o.y - o.s.h));
      return c;
    }

    /** Show the map with the bear on level `i`; `fresh` draws the next trail. */
    enter(i, fresh) {
      this.at = i; this.walk = null;
      this.reveal = fresh && i + 1 < SPOTS.length ? { i, t: -0.5 } : null;
      this.camX = this.camTarget(SPOTS[i][0]);
      this.save.setAt(i);
    }
    camTarget(x) { return Math.max(0, Math.min(MAP_W - VW, x - VW / 2)); }
    get id() { return PBA.LEVEL_ORDER[this.at]; }
    total(id) { return this.totals[id] || (this.totals[id] = PBA.levels[id]().drops.length); }

    go(dir) {
      const to = this.at + dir;
      if (this.walk || to < 0 || to >= SPOTS.length) return false;
      if (!this.save.unlocked(to) || (this.reveal && dir > 0)) { this.sound.play('splat'); return false; }
      const tr = dir > 0 ? trail(SPOTS[this.at], SPOTS[to]) : trail(SPOTS[to], SPOTS[this.at]).reverse();
      this.walk = { to, tr, d: 0, face: dir };
      this.pos = along(tr, 0);
      this.sound.play('move');
      return true;
    }

    /** Returns 'play' or 'title' when the player chooses to leave the map. */
    update(dt, input) {
      this.t += dt;
      const p = input.pointer;
      if (this.reveal) {
        const r = this.reveal, was = r.t;
        r.t += dt;
        if (was < 0 && r.t >= 0) this.sound.play('unlock');
        if (r.t > 0.9) this.reveal = null;
      }
      if (this.walk) {
        const w = this.walk;
        w.d += WALK * dt;
        const q = along(w.tr, w.d);
        if (q.dx) w.face = q.dx;
        this.pos = q;
        if (Math.floor(w.d / 17) !== Math.floor((w.d - WALK * dt) / 17)) this.sound.play('step');
        if (q.done) { this.at = w.to; this.walk = null; this.save.setAt(this.at); if (this.goal !== undefined && this.goal !== this.at) this.go(Math.sign(this.goal - this.at)); else this.goal = undefined; }
      } else {
        this.goal = undefined;
        for (const a of input.queue) {
          const here = SPOTS[this.at][1], next = SPOTS[this.at + 1], prev = SPOTS[this.at - 1];
          if (a === 'right') this.go(1);
          else if (a === 'left') this.go(-1);
          else if (a === 'up' || a === 'down') {
            const fits = (s) => s && (a === 'up' ? s[1] < here : s[1] > here);
            if (fits(next) && this.save.unlocked(this.at + 1)) this.go(1); else if (fits(prev)) this.go(-1);
          } else if (a === 'enter' || a === 'space') { this.sound.play('select'); return 'play'; } else if (a === 'escape') return 'title';
          if (this.walk) break;
        }
        if (p.clicked && !this.walk) {
          const mx = p.x + Math.round(this.camX), hit = SPOTS.findIndex((s) => Math.abs(s[0] - mx) < 14 && Math.abs(s[1] - 5 - p.y) < 15);
          if (hit === this.at) { this.sound.play('select'); return 'play'; }
          if (hit >= 0 && this.save.unlocked(hit)) { this.goal = hit; this.go(Math.sign(hit - this.at)); } else if (hit >= 0) this.sound.play('splat');
        }
      }
      const x = this.walk ? this.pos.x : SPOTS[this.at][0];
      this.camX += (this.camTarget(x) - this.camX) * (1 - Math.exp(-5 * dt));
      return null;
    }

    draw(g) {
      const S = this.S, t = this.t, cx = Math.round(this.camX), on = (x, m = 40) => x > cx - m && x < cx + VW + m;
      g.drawImage(this.img, cx, 0, VW, VH, 0, 0, VW, VH);
      for (let i = 0; i < 26; i++) { // glints on the sea
        const x = Math.floor(hash(i, 5) * MAP_W), y = Math.floor(hash(i, 6) * VH), u = (t * 0.5 + i * 0.31) % 1;
        const col = g.fillStyle;
        if (u < 0.5 && on(x) && (y < 44 || y > 204)) { g.fillStyle = '#ffffff'; g.fillRect(x - cx + Math.floor(u * 8), y, 3, 1); g.fillStyle = col; }
      }
      // Trail: stepping stones, solid once open.
      for (let i = 0; i + 1 < SPOTS.length; i++) {
        if (!on(SPOTS[i][0], 200)) continue;
        const open = this.save.unlocked(i + 1), tr = trail(SPOTS[i], SPOTS[i + 1]), limit = this.reveal && this.reveal.i === i ? Math.max(0, this.reveal.t / 0.8) : 1;
        let n = 0; while (!along(tr, n).done) n += 8;
        for (let d = 14; d < n - 8; d += 8) {
          const p = along(tr, d), x = Math.round(p.x) - cx, y = Math.round(p.y), lit = open && d / n <= limit;
          g.fillStyle = PAL[2]; g.fillRect(x - 3, y - 2, 6, 5);
          g.fillStyle = lit ? PAL.r : '#7a746a'; g.fillRect(x - 2, y - 1, 4, 3);
          if (lit) { g.fillStyle = PAL.c; g.fillRect(x - 2, y + 1, 4, 1); }
        }
      }
      SPOTS.forEach(([sx, sy], i) => {
        if (!on(sx, 70)) return;
        const id = PBA.LEVEL_ORDER[i], rec = this.save.get(id), open = this.save.unlocked(i) && !(this.reveal && this.reveal.i + 1 === i && this.reveal.t < 0.8), boss = i % 5 === 4;
        const x = sx - cx, r = boss ? 11 : 8, tone = !open ? ['#8a857c', '#5f5b54'] : rec ? [PAL.Y, PAL.O] : (t * 2.4) % 1 < 0.5 ? ['#ff7a5c', PAL.R] : [PAL.R, PAL.Q];
        for (const [grow, dy, col] of [[2, 1, PAL[2]], [1, 1, tone[1]], [0, -1, tone[0]]]) {
          g.fillStyle = col;
          for (let k = -r; k <= r; k++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - k * k)) + grow); if (w > grow || k === 0) g.fillRect(x - w, sy + dy + Math.round(k * 0.5) - (grow > 1 ? 1 : 0), w * 2, grow > 1 ? 3 : 2); }
        }
        if (rec && rec.pot) g.drawImage(S.pot.img, 0, 0, 16, 14, x + r - 1, sy - 13, 16, 14);
        if (rec && rec.honey >= rec.total) PBA.drawSprite(g, S.honey, PBA.frameAt(S.honey, 'idle', t), x - r - 5, sy - 6);
        if (boss) this.drawBoss(i, x, sy, open, rec);
      });
      // Peppermint waits past the last boss.
      if (on(MAP_W - 24)) PBA.drawSprite(g, S.peppermint, PBA.frameAt(S.peppermint, t % 5 < 1.6 ? 'wave' : 'idle', t), MAP_W - 22 - cx, 118, true);
      const pos = this.walk && this.pos ? this.pos : { x: SPOTS[this.at][0], y: SPOTS[this.at][1] };
      const face = this.walk ? this.walk.face < 0 : false;
      PBA.drawSprite(g, S.bear, PBA.frameAt(S.bear, this.walk ? 'run' : t % 7 > 5.4 ? 'wave' : 'idle', t), pos.x - cx, pos.y + 1, face);
      this.drawHud(g);
    }

    /** Each boss lounges above its marker until beaten; then a flag flies. */
    drawBoss(i, x, y, open, rec) {
      const g = PBA.game.g, S = this.S, t = this.t, type = ['king', 'pinch', 'hoot', 'yeti'][(i - 4) / 5];
      if (!rec) { const s = S[type]; PBA.drawSprite(g, s, PBA.frameAt(s, 'intro', t * 0.7), x + 4, y - 9 - (type === 'hoot' ? Math.round(Math.sin(t * 3) * 2) : 0)); return; }
      g.fillStyle = PAL.f; g.fillRect(x + 1, y - 35, 4, 32); g.fillStyle = PAL.p; g.fillRect(x + 2, y - 34, 1, 31); g.fillStyle = PAL.v; g.fillRect(x + 3, y - 34, 1, 31);
      PBA.drawSprite(g, S.flag, PBA.frameAt(S.flag, 'idle', t), x + 4, y - 27);
    }

    drawHud(g) {
      const S = this.S, id = this.id, meta = PBA.levelMeta[id], rec = this.save.get(id), w = Math.floor(this.at / 5);
      PBA.panel(g, VW / 2 - 118, 5, 236, 35);
      PBA.text(g, (w + 1) + '-' + ((this.at % 5) + 1) + '  ' + meta.name, VW / 2, 14, { color: meta.boss ? PAL.P : PAL.H, outline: PAL.f, align: 'center' });
      if (rec) {
        PBA.drawSprite(g, S.honey, 0, VW / 2 - 98, 31);
        PBA.text(g, rec.honey + '/' + rec.total, VW / 2 - 90, 28, { color: rec.honey >= rec.total ? PAL.Y : PAL.r, outline: PAL.f });
        PBA.text(g, meta.boss ? 'BOSS BEATEN!' : rec.pot ? 'SECRET FOUND!' : 'SECRET: ?', VW / 2, 28, { color: rec.pot || meta.boss ? PAL.Y : PAL.C, outline: PAL.f, align: 'center' });
        PBA.text(g, PBA.clock(rec.time), VW / 2 + 106, 28, { color: PAL.r, outline: PAL.f, align: 'right' });
      } else PBA.text(g, meta.boss ? 'BOSS: ' + meta.boss : PBA.WORLDS[w].name, VW / 2, 28, { color: PAL.C, outline: PAL.f, align: 'center' });
      PBA.text(g, 'ENTER: PLAY', 6, VH - 12, { color: PAL.C, outline: PAL.f });
      PBA.text(g, 'ESC: TITLE', VW - 6, VH - 12, { color: PAL.C, outline: PAL.f, align: 'right' });
    }
  }
  PBA.WorldMap = WorldMap;
})(window);
