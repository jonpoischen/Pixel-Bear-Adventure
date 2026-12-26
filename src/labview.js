/* Everything drawn only for Bear Force and the escape: the violet outline, the
 * things he throws, doors and plates, the laboratory, and the fall to earth. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, VIEW_W: VW, VIEW_H: VH, TILE: T, hash } = PBA;
  const GLOW = '#c79af0', DEEP = '#8a63bd', SIZE = 112, MX = 56, MY = 76;
  const RING = [[-1, 0], [1, 0], [0, -1], [0, 1]], WIDE = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  const box = (g, x, y, w, h, c) => { g.fillStyle = PAL[c] || c; g.fillRect(Math.round(x), Math.round(y), w, h); };

  let pad = null, padG = null;
  /** Draw something with a violet outline. `paint(g, x, y)` is called twice. */
  function glow(g, paint, x, y, power = 1) {
    if (!pad) [pad, padG] = PBA.makeCanvas(SIZE, SIZE);
    padG.globalCompositeOperation = 'source-over'; padG.clearRect(0, 0, SIZE, SIZE);
    paint(padG, MX, MY);
    padG.globalCompositeOperation = 'source-in'; padG.fillStyle = GLOW; padG.fillRect(0, 0, SIZE, SIZE);
    x = Math.round(x); y = Math.round(y);
    g.globalAlpha = 0.35 * power; for (const [a, b] of WIDE) g.drawImage(pad, x - MX + a, y - MY + b);
    g.globalAlpha = power; for (const [a, b] of RING) g.drawImage(pad, x - MX + a, y - MY + b);
    g.globalAlpha = 1;
    paint(g, x, y);
  }

  let gun = null;
  function drawGun(g, x, y, dir) {
    if (!gun) { const o = new PBA.Grid(13, 7); o.put(['....SSS....', 'NSSSSSSSSs.', 'NNSsssssss.', '.......sSs.', '.......sS..'], 1, 1).outline('f'); const [c, q] = PBA.makeCanvas(13, 7); o.paint(q, 0, 0); gun = c; }
    g.save(); g.translate(Math.round(x), Math.round(y)); if (dir > 0) g.scale(-1, 1); g.drawImage(gun, -14, -3); g.restore();
  }
  function crate(g, x, y, M) {
    x -= 8; y -= 16;
    if (M && M !== WOOD) {
      box(g, x, y, 16, 16, M[0]); box(g, x + 1, y + 1, 14, 14, M[1]); box(g, x + 1, y + 1, 14, 2, M[2]); box(g, x + 1, y + 1, 2, 13, M[2]); box(g, x + 1, y + 13, 14, 2, M[3]); box(g, x + 13, y + 3, 2, 12, M[3]);
      if (M === TECH) { box(g, x + 5, y + 5, 6, 6, M[0]); box(g, x + 6, y + 6, 4, 4, M[4]); } else if (M === IRON) { box(g, x + 7, y + 3, 2, 10, M[0]); for (const [a, b] of [[3, 4], [12, 4], [3, 11], [12, 11]]) box(g, x + a, y + b, 1, 1, M[0]); } else if (M === SAND) { box(g, x + 5, y + 5, 6, 1, M[3]); box(g, x + 5, y + 5, 1, 6, M[3]); box(g, x + 7, y + 7, 2, 2, M[4]); box(g, x + 5, y + 10, 6, 1, M[3]); } else if (M === MAUVE) { for (let k = 0; k < 9; k++) box(g, x + 3 + k, y + 3 + k, 2, 1, M[2]); } else { box(g, x + 4, y + 4, 4, 1, M[4]); box(g, x + 4, y + 5, 1, 4, M[4]); box(g, x + 9, y + 9, 3, 1, M[2]); }
      return;
    }
    box(g, x, y, 16, 16, 'f'); box(g, x + 1, y + 1, 14, 14, 'D'); box(g, x + 1, y + 1, 14, 2, 'E'); box(g, x + 1, y + 13, 14, 2, 'O');
    box(g, x + 1, y + 3, 2, 10, 'O'); box(g, x + 13, y + 3, 2, 10, 'O');
    for (let k = 0; k < 9; k++) box(g, x + 3 + k, y + 3 + k, 2, 1, 'E');
    for (const [a, b] of [[2, 2], [13, 2], [2, 13], [13, 13]]) box(g, x + a, y + b, 1, 1, 'f');
  }
  /* What puzzles are made of in each world: edge, face, light, shade, marks. */
  const WOOD = ['#2b1a10', '#9a6a3c', '#c8935a', '#7a4f2b', '#f0c35a'], ICE = ['#1c2c44', '#8cc4e4', '#e4f8ff', '#5f98c4', '#fffff8'], SAND = ['#3a1f12', '#d8a05a', '#ffd694', '#a86c3a', '#4fb8b0'];
  const IRON = ['#17151f', '#6b6880', '#a5a2b8', '#4a475c', '#f2a03e'], TECH = ['#10142a', '#5f7196', '#a9c0dc', '#43516f', '#7dff9a'], GEODE = ['#14122a', '#6a62b0', '#a8b4f4', '#48428a', '#8fdcea'], MAUVE = ['#3a1420', '#a86a86', '#dba6bc', '#7a4660', '#f2a03e'];
  const STUFF = { beach: WOOD, sunset: WOOD, tidecave: ICE, dusk: MAUVE, crystal: GEODE, snow: ICE, icecave: ICE, aurora: ICE, desert: SAND, pyramid: SAND, grave: IRON, castle: IRON, space: TECH, station: TECH };
  const stuff = (G) => STUFF[G.level.biome] || WOOD;
  const HUES = [['#7a1f2c', '#e8485a', '#ffc0c0'], ['#1c3f7a', '#4a9cf0', '#c8ecff'], ['#1c5a34', '#4fc86a', '#d4ffd0']];
  /* Three gems, told apart by shape as well as by colour. */
  const GEM = [[2, 4, 6, 6, 4, 2], [4, 6, 6, 6, 6, 4], [6, 6, 6, 6, 6, 6]];
  function gem(g, x, y, hue, dark) {
    const [f, c, l] = HUES[hue % 3], rows = GEM[hue % 3];
    rows.forEach((w, i) => { box(g, x - w - 1, y - 12 + i * 2, w * 2 + 2, 2, f); });
    if (dark) return;
    rows.forEach((w, i) => { box(g, x - w, y - 12 + i * 2 + (i ? 0 : 1), w * 2, i && i < 5 ? 2 : 1, c); });
    box(g, x - 3, y - 9, 2, 4, l); box(g, x - 1, y - 9, 2, 1, l);
  }
  /* Numerals with an even width and height, so they sit dead centre on the plate. */
  const COUNT = {
    1: ['..##..', '.###..', '..##..', '..##..', '..##..', '..##..', '..##..', '.####.'],
    2: ['.####.', '##..##', '....##', '...##.', '..##..', '.##...', '##....', '######'],
    3: ['.####.', '##..##', '....##', '..###.', '....##', '....##', '##..##', '.####.'],
  };
  function bull(g, x, y, hit, t, order, no) {
    target(g, x, y, hit, t, no > 0);
    if (!order) return;
    box(g, x - 4, y - 6, 8, 12, 'f'); box(g, x - 5, y - 5, 10, 10, 'f'); box(g, x - 4, y - 5, 8, 10, hit ? 'N' : no > 0 ? 'S' : 'r');
    COUNT[order].forEach((row, j) => { for (let i = 0; i < 6; i++) if (row[i] === '#') box(g, x - 3 + i, y - 4 + j, 1, 1, 'f'); });
  }
  function target(g, x, y, hit, t, no) {
    if (no) { box(g, x - 9, y - 7, 18, 14, 'f'); box(g, x - 7, y - 9, 14, 18, 'f'); box(g, x - 7, y - 7, 14, 14, Math.floor(t * 16) & 1 ? 'M' : 's'); return; }
    if (hit) { box(g, x - 9, y - 7, 18, 14, 'f'); box(g, x - 7, y - 9, 14, 18, 'f'); box(g, x - 7, y - 7, 14, 14, '#2f7a4c'); box(g, x - 4, y - 4, 8, 8, 'N'); box(g, x - 2, y - 2, 4, 4, 'r'); return; }
    const k = Math.sin(t * 4) > 0.6 ? 1 : 0;
    [[9, 'f'], [8, 'r'], [6, 'R'], [4, 'r'], [2 + k, 'R']].forEach(([n, c]) => { box(g, x - n, y - n + 2, n * 2, n * 2 - 4, c); box(g, x - n + 2, y - n, n * 2 - 4, n * 2, c); });
  }
  /** The timed stone. `u` is the time left, 1 to 0. */
  function rune(g, x, y, u, M) {
    box(g, x - 7, y - 8, 14, 17, M[0]); box(g, x - 5, y - 10, 10, 21, M[0]);
    box(g, x - 6, y - 7, 12, 15, M[1]); box(g, x - 4, y - 9, 8, 19, M[1]); box(g, x - 4, y - 9, 2, 19, M[2]); box(g, x + 4, y - 6, 2, 13, M[3]);
    const c = u > 0 ? '#fffff8' : GLOW, lit = u > 0 ? GLOW : DEEP;
    box(g, x - 3, y - 5, 6, 10, lit); box(g, x - 1, y - 5, 2, 10, c); box(g, x - 3, y - 1, 6, 2, c);
    if (u > 0) { box(g, x - 11, y - 17, 22, 5, 'f'); box(g, x - 10, y - 16, 20 * u, 3, u < 0.3 ? 'R' : GLOW); }
  }
  /** Any body as it stands now, tumbling if thrown. */
  function body(G, b) {
    const S = G.sprites[b.type === 'guard' ? 'alien' : b.type], spin = b.thrown > 0 && b.type !== 'turret' && b.type !== 'crusher' ? Math.floor((1.6 - b.thrown) * 11) % 4 : 0;
    return (g, x, y) => {
      g.save(); g.translate(Math.round(x), Math.round(y));
      if (b.flop) { const lift = Math.sin(b.t * 22) * 0.35; g.translate(0, -5); g.rotate(b.type === 'leaper' ? (Math.PI / 2 + lift) * b.dir : lift); g.translate(0, b.type === 'leaper' ? 7 : 5); } // a fish out of water
      if (spin) { g.translate(0, -b.h / 2); g.rotate((spin * Math.PI / 2) * b.dir); g.translate(0, b.h / 2); }
      if (b.type === 'crate') crate(g, 0, 0, stuff(G)); else if (b.type === 'gem') gem(g, 0, 0, b.hue);
      else {
        const kick = b.held && b.type !== 'turret' && b.type !== 'crusher' ? Math.floor(G.fx.t * 10) & 1 : 0;
        PBA.drawSprite(g, S, kick && S.anims.m1 ? S.anims.m1.frames[0] : PBA.frameAt(S, b.type === 'turret' && b.mode ? 'm1' in S.anims ? 'm1' : 'walk' : 'walk', b.t + (kick ? 0.2 : 0)), 0, 0, b.dir < 0);
        if (b.type === 'guard') drawGun(g, 0, -8, b.dir);
      }
      g.restore();
    };
  }
  /** The wavering thread between his paw and what he holds. */
  function link(g, x0, y0, x1, y1, t) {
    const n = Math.hypot(x1 - x0, y1 - y0);
    for (let i = 0; i < n; i += 1.5) {
      const u = i / n, s = Math.sin(u * Math.PI * 3 + t * 16) * 2.5 * Math.sin(u * Math.PI);
      box(g, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + s, 2, 1, GLOW); box(g, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - s, 1, 1, i % 3 ? DEEP : 'r');
    }
  }

  /* ------------------------------ The laboratory ------------------------------ */
  function tank(g, x, y, t, full, broken) {
    const top = y - 46;
    box(g, x - 17, y - 5, 34, 6, 'f'); box(g, x - 16, y - 4, 32, 4, 's'); box(g, x - 12, y - 3, 3, 1, 'N'); box(g, x + 8, y - 3, 3, 1, 'R');
    box(g, x - 17, top - 8, 34, 8, 'f'); box(g, x - 16, top - 7, 32, 6, 's'); box(g, x - 16, top - 7, 32, 1, 'S');
    box(g, x - 3, top - 70, 6, 62, 'f'); box(g, x - 2, top - 70, 4, 62, 's');
    if (full) {
      box(g, x - 14, top, 28, 41, '#2b9c6a');
      for (let k = 0; k < 9; k++) { const u = (hash(k, 3) + t * (0.12 + hash(k, 5) * 0.2)) % 1; box(g, x - 11 + hash(k, 9) * 21, y - 8 - u * 36, 1 + (k & 1), 1 + (k & 1), 'N'); }
    } else if (broken) { for (const [a, h] of [[-15, 14], [-12, 9], [-8, 5], [9, 7], [12, 11], [14, 17]]) box(g, x + a, y - 5 - h, 1, h, 'W'); box(g, x - 14, y - 7, 28, 2, '#2b9c6a'); }
  }
  function glass(g, x, y) {
    const top = y - 46;
    g.globalAlpha = 0.26; box(g, x - 14, top, 28, 41, 'N'); g.globalAlpha = 1;
    box(g, x - 15, top, 1, 41, 'W'); box(g, x + 14, top, 1, 41, 'W'); box(g, x - 11, top + 3, 2, 14, 'r'); box(g, x - 8, top + 3, 1, 8, 'r');
  }
  function screen(g, S, x, y, t, alert) {
    box(g, x - 27, y - 1, 54, 34, 'f'); box(g, x - 26, y, 52, 32, 's'); box(g, x - 3, y - 60, 6, 60, 'f');
    g.save(); g.beginPath(); g.rect(x - 24, y + 2, 48, 28); g.clip();
    box(g, x - 24, y + 2, 48, 28, alert ? '#3a1420' : '#10301f');
    for (let j = 0; j < 28; j += 2) box(g, x - 24, y + 2 + j, 48, 1, alert ? '#4a1a28' : '#143a26');
    if (alert && Math.floor(t * 3) & 1) PBA.text(g, 'ALERT!', x, y + 12, { color: PAL.R, align: 'center' });
    else PBA.drawSprite(g, S.zorb, PBA.frameAt(S.zorb, 'intro', t), x, y + 42);
    g.restore();
  }

  /** Guns and bullseyes away from any wall stand on a post. */
  function posts(L) {
    const out = [], solid = (x, y) => L.solid(Math.floor(x / T), Math.floor(y / T));
    const add = (x, y) => { // y: underside; down to the floor, or up to the roof if that is nearer
      let down = 0, up = 0; const ty = Math.floor((y + 1) / T), tx = Math.floor(x / T);
      while (ty + down < L.h && !L.stand(tx, ty + down)) down++;
      while (ty - up >= 0 && !L.solid(tx, ty - up)) up++;
      if (ty + down < L.h && (down <= up + 3 || ty - up < 0)) { if (down) out.push({ x, y0: y, y1: (ty + down) * T, foot: true }); } else if (ty - up >= 0) out.push({ x, y0: (ty - up + 1) * T, y1: y - 12 });
    };
    for (const e of L.enemies) if (e.type === 'turret' && !solid(e.x - e.dir * 11, e.y - 7) && !solid(e.x, e.y - 7)) {
      let n = 1; while (n < 4 && !solid(e.x - e.dir * T * n, e.y - 7)) n++;
      let d = 0; while (d < 7 && !solid(e.x, e.y + 1 + d * T)) d++;
      if (n < 4 && d > 6) { const w = Math.floor((e.x - e.dir * T * n) / T) * T + (e.dir > 0 ? T : 0); out.push({ x: Math.min(w, e.x), x1: Math.max(w, e.x), y0: e.y - 10, y1: e.y - 4, arm: true }); } else add(e.x, e.y);
    }
    for (const e of L.enemies) if (e.type === 'loose' && !solid(e.x, e.y - 17) && !solid(e.x, e.y - 8)) out.push({ x: e.x, y0: e.y - 19, y1: e.y - 13, cap: true });
    for (const o of L.targets) if (!solid(o.x - 12, o.y) && !solid(o.x + 12, o.y)) add(o.x, o.y + 8);
    return out;
  }

  const View = {
    glow, GLOW, posts,
    gun: drawGun,
    /** Behind the creatures. */
    back(g, G, cx, cy, t) {
      const F = G.world.force, S = G.sprites, L = G.level, lab = L.lab, c = F.cut;
      if (lab && lab.pep - cx > -60) {
        const y = lab.y - cy, up = c && c.done ? Math.max(0, c.after - 0.9) : 0;
        screen(g, S, lab.screen - cx, y - 92, t, c && c.n >= 4);
        tank(g, lab.tank - cx, y, t, !c.done, c.done);
        const rise = up * up * 300;
        if (rise < 200) { // her tank is pulled up through the roof
          tank(g, lab.pep - cx, y - rise, t, true);
          PBA.drawSprite(g, S.peppermint, PBA.frameAt(S.peppermint, 'swim', t), lab.pep - cx, y - 15 - rise + Math.round(Math.sin(t * 2.2 + 1) * 2), true);
          glass(g, lab.pep - cx, y - rise);
        }
        box(g, lab.pep - cx - 18, y - 1, 36, 2, 'f');
      }
      const M = lab ? TECH : stuff(G), seen = (x, m = 40) => x > -m && x < VW + m;
      for (const c of F.cracks) {
        const D = c.def, x = D.tx * T - cx, y = D.ty * T - cy;
        if (c.broken || !seen(x)) continue;
        box(g, x, y, D.w * T, D.h * T, M[0]);
        for (let j = 0; j < D.h * 2; j++) { const o = j & 1 ? 5 : 0; box(g, x + 1, y + j * 8, 9 - o, 7, M[1]); box(g, x + 11 - o, y + j * 8, 4 + o, 7, M[1]); box(g, x + 1, y + j * 8, 9 - o, 1, M[2]); box(g, x + 11 - o, y + j * 8, 4 + o, 1, M[2]); }
        for (let j = 2; j < D.h * T - 2; j++) { const w = Math.round(Math.sin(j * 0.55) * 3 + Math.sin(j * 1.7) * 1.5); box(g, x + 7 + w, y + j, 2, 1, M[0]); if (j % 9 === 4) box(g, x + 9 + w, y + j, 4, 1, M[0]); if (j % 11 === 7) box(g, x + 3 + w, y + j, 4, 1, M[0]); }
      }
      for (const o of G.posts) if (seen(o.x - cx)) {
        const x = o.x - cx, y = o.y0 - cy, h = o.y1 - o.y0;
        if (o.arm) { const w = o.x1 - o.x; box(g, x, y, w, 6, M[0]); box(g, x, y + 1, w, 4, M[1]); box(g, x, y + 1, w, 1, M[2]); continue; }
        if (o.cap) { box(g, x - 6, y, 12, 5, M[0]); box(g, x - 5, y + 1, 10, 3, M[1]); box(g, x - 5, y + 1, 10, 1, M[2]); continue; }
        box(g, x - 3, y, 6, h, M[0]); box(g, x - 2, y, 4, h, M[1]); box(g, x - 2, y, 1, h, M[2]); if (o.foot) { box(g, x - 6, y + h - 4, 12, 4, M[0]); box(g, x - 5, y + h - 3, 10, 2, M[1]); }
      }
      for (const q of F.plates) {
        const x = q.def.x - cx, y = q.def.y - cy, big = q.def.heavy, w = big ? 18 : 13;
        if (!seen(x)) continue;
        box(g, x - w, y - 2, w * 2, 3, 'f'); if (!q.down) { box(g, x - w + 2, y - 5, w * 2 - 4, 4, 'f'); box(g, x - w + 3, y - 4, w * 2 - 6, 2, big ? 'A' : 'P'); if (big) for (let i = 0; i < 5; i++) box(g, x - 13 + i * 6, y - 4, 3, 2, 'f'); } else box(g, x - w + 3, y - 2, w * 2 - 6, 1, 'N');
      }
      for (const o of F.targets) { const k = (o.hit && o.t < 0.3) || o.no > 0.2 ? Math.sin(o.t * 60) * 2 : 0; if (seen(o.x - cx)) bull(g, Math.round(o.x - cx + k), Math.round(o.y - cy), o.hit, t, o.def.order, o.no); }
      for (const o of F.runes) if (seen(o.x - cx)) {
        const paint = (q, a, b) => rune(q, a, b, Math.max(0, o.left) / o.def.time, M), x = Math.round(o.x - cx), y = Math.round(o.y - cy + (o.left > 0 ? 0 : Math.sin(t * 2.5) * 1.5));
        if (F.target === o || o.left > 0) glow(g, paint, x, y, F.target === o ? 0.6 : 0.9); else paint(g, x, y);
      }
      for (const o of F.sockets) if (seen(o.x - cx)) { // a stand with a hollow in the shape of its gem
        const x = Math.round(o.x - cx), y = Math.round(o.y - cy), base = Math.round((o.def.floor || o.y + T) - cy);
        box(g, x - 5, y + 7, 10, base - y - 7, M[0]); box(g, x - 4, y + 8, 8, base - y - 8, M[1]); box(g, x - 4, y + 8, 2, base - y - 8, M[2]);
        box(g, x - 9, y - 9, 18, 17, M[0]); box(g, x - 8, y - 8, 16, 15, M[3]); gem(g, x, y + 6, o.def.hue, !o.full);
        if (o.full) { g.globalAlpha = 0.3 + 0.2 * Math.sin(t * 5); box(g, x - 11, y - 11, 22, 21, HUES[o.def.hue % 3][1]); g.globalAlpha = 1; } else if (Math.sin(t * 5) > 0) { const c = HUES[o.def.hue % 3][1]; for (const [a, b] of [[-8, -8], [6, -8], [-8, 5], [6, 5]]) box(g, x + a, y + b, 2, 2, c); }
      }
      for (const d of F.doors) {
        const D = d.def, x = D.tx * T - cx;
        if (!seen(x, D.w ? D.w * T + 40 : 40)) continue;
        if (D.bridge) { // planks of light grow out from the near side
          const y = D.ty * T - cy, w = D.w * T, n = Math.round(w * d.open), x0 = D.dir < 0 ? x + w - n : x;
          for (let i = 0; i < w; i += 8) box(g, x + i, y, 3, 1, i & 8 ? DEEP : GLOW);
          if (n > 0) { box(g, x0, y, n, 8, 'f'); box(g, x0, y + 1, n, 5, DEEP); box(g, x0, y + 1, n, 2, GLOW); for (let i = 4; i < n; i += 12) box(g, x0 + i, y + 3, 2, 3, 'r'); }
          continue;
        }
        const h = D.h * T, top = (D.ty - D.h) * T - cy, show = Math.round(h * (1 - d.open)), lamp = lab ? 'Y' : M[4];
        if (show > 0) { // slides up into the ceiling
          box(g, x + 1, top, 14, show, M[0]); box(g, x + 2, top, 12, show - 1, M[1]); box(g, x + 2, top, 2, show - 1, M[2]); box(g, x + 12, top, 2, show - 1, M[3]);
          if (M === WOOD || M === MAUVE) { box(g, x + 7, top, 1, show - 1, M[0]); for (let k = show - 10; k > 0; k -= 16) { box(g, x + 1, top + k, 14, 4, M[0]); box(g, x + 2, top + k + 1, 12, 2, M[4]); } } else if (M === TECH) for (let k = show - 6; k > 0; k -= 12) for (let i = 0; i < 6; i++) box(g, x + 3 + i * 2, top + k - (i >> 1), 1, 3, lamp);
          else for (let k = show - 12; k > 0; k -= 14) { box(g, x + 5, top + k, 6, 6, M[0]); box(g, x + 6, top + k + 1, 4, 4, lamp); }
        }
        for (let i = 0; i < D.need; i++) { box(g, x + 5 + i * 7 - (D.need - 1) * 3.5, top - 8, 6, 6, 'f'); box(g, x + 6 + i * 7 - (D.need - 1) * 3.5, top - 7, 4, 4, i < d.on ? 'N' : 'R'); }
      }
      if (L.extra && L.goal) { // the way out
        const x = L.goal.x - cx, y = L.goal.y - cy;
        box(g, x - 21, y - 45, 42, 46, 'f'); box(g, x - 19, y - 43, 38, 44, 's'); box(g, x - 15, y - 38, 30, 39, 'f'); box(g, x - 14, y - 37, 28, 38, '#1b2450');
        for (let k = 0; k < 12; k++) box(g, x - 13 + hash(k, 1) * 26, y - 36 + hash(k, 2) * 34, 1, 1, 'r');
        for (let k = 0; k < 9; k++) box(g, x - 18 + k * 4, y - 42, 2, 2, k & 1 ? 'Y' : 'f');
        box(g, x - 11, y - 57, 22, 11, 'f'); PBA.text(g, 'OUT', x, y - 55, { color: Math.floor(t * 2) & 1 ? PAL.N : PAL.r, align: 'center' });
      }
    },
    /** Crates and anything in the air; called after the ordinary creatures. */
    things(g, G, cx, cy, t) {
      const F = G.world.force, p = G.world.player;
      for (const b of F.bodies) {
        if (b.x < cx - 50 || b.x > cx + VW + 50 || b.dead || b.off || b.socket || !(b.type === 'crate' || b.type === 'gem' || b.held || b.loose)) continue;
        const paint = body(G, b), c = b.held ? F.charge : 0, x = b.x - cx + (c > 0.3 ? Math.sin(t * 90) * c * 1.4 : 0), y = b.y - cy + (b.held ? Math.sin(t * 7) : 0);
        if (c > 0) { // power gathers round it
          for (let k = 0; k < 12; k++) { const u = (t * 1.6 + hash(k, 4)) % 1, a = k * 2.4 + t, r = (1 - u) * 26 + 7; if (hash(k, 6) < c) box(g, x + Math.cos(a) * r, y - b.h / 2 + Math.sin(a) * r, 2, 2, u > 0.6 ? 'r' : GLOW); }
          if (c >= 1) { const r = 15 + (Math.floor(t * 14) % 3) * 2; for (let k = 0; k < 20; k++) box(g, x + Math.cos(k * 0.314) * r, y - b.h / 2 + Math.sin(k * 0.314) * r, 2, 2, k & 1 ? 'r' : GLOW); }
          const px = Math.round(p.x - cx), py = Math.round(p.y - cy) - 30; box(g, px - 11, py, 22, 5, 'f'); box(g, px - 10, py + 1, 20 * c, 3, c >= 1 ? 'r' : GLOW);
        }
        if (b.hard) for (let k = 1; k < 7; k++) { g.globalAlpha = 0.6 - k * 0.08; box(g, x - Math.sign(b.vx) * k * 7 - 3, y - b.h / 2 - 6 + k, 7, 12 - k * 2, k & 1 ? GLOW : DEEP); g.globalAlpha = 1; }
        if (b.held) { link(g, p.x - cx + p.face * 8, p.y - cy - 7, x - p.face * b.w * 0.4, y - b.h / 2, t); glow(g, paint, x, y); }
        else if (b.thrown > 0.9) glow(g, paint, x, y, (b.thrown - 0.9) / 0.7);
        else if (b === F.target) glow(g, paint, x, y, 0.45);
        else paint(g, x, y);
      }
    },
    front(g, G, cx, cy, t) {
      const F = G.world.force, lab = G.level.lab, c = F.cut;
      if (!lab || !c) return;
      const y = lab.y - cy, x = lab.tank - cx;
      if (!c.done) {
        glass(g, x, y);
        const since = [1.3, 2.1, 2.8, 3.4].map((a) => c.t - a).find((d) => d > 0 && d < 0.22);
        if (since !== undefined) for (let k = 0; k < 3; k++) { // lightning from the lid
          let px = x - 8 + k * 8, py = y - 46;
          for (let i = 1; i < 6; i++) { const nx = x + (hash(i + k * 7, Math.floor(t * 24)) - 0.5) * 22, ny = y - 46 + i * 7, n = 7; for (let j = 0; j <= n; j++) box(g, px + ((nx - px) * j) / n, py + ((ny - py) * j) / n, 1, 2, j & 1 ? 'r' : GLOW); px = nx; py = ny; }
        }
        if (PBA.touching) { PBA.keycap(g, VW / 2 - 21, VH - 16, 'SPACE'); PBA.text(g, 'SKIP', VW / 2 - 4, VH - 13, { color: PAL.W, outline: PAL.f }); } else PBA.text(g, 'SPACE: SKIP', VW - 6, VH - 12, { color: PAL.W, outline: PAL.f, align: 'right' });
      }
      const red = c.n >= 4 ? 1 - Math.min(1, c.after / 9) : 0;
      if (red > 0) { g.globalAlpha = red * (0.1 + 0.09 * Math.sin(t * 6)); box(g, 0, 0, VW, VH, 'R'); g.globalAlpha = 1; }
    },

    /** Out of the hatch: night sky, the saucer leaving, the woods below. */
    fall(g, S, t) {
      const bands = ['#141a3c', '#1b2450', '#232e62', '#2c3a78', '#38498f'];
      bands.forEach((c, i) => box(g, 0, i * 44, VW, 44, c));
      for (let i = 0; i < 4; i++) for (let x = 0; x < VW; x += 2) box(g, x + (i & 1), (i + 1) * 44 - 1, 1, 1, bands[i + 1]);
      const rush = t * 150;
      for (let k = 0; k < 70; k++) box(g, hash(k, 1) * VW, ((hash(k, 2) * VH - t * (8 + hash(k, 3) * 18)) % VH + VH) % VH, 1, 1, hash(k, 4) > 0.7 ? 'W' : 'r');
      for (let k = 0; k < 7; k++) { // clouds race up past him
        const y = VH + 40 - ((rush * (0.7 + hash(k, 6) * 0.6) + k * 61) % (VH + 90)), x = hash(k, 7) * VW, w = 30 + hash(k, 8) * 46;
        box(g, x - w / 2, y, w, 7, '#5d6db0'); box(g, x - w / 3, y - 5, w * 0.6, 6, '#5d6db0'); box(g, x - w / 2 + 2, y, w - 6, 2, '#8593cf');
      }
      const ux = 268 + t * t * 6, uy = 52 - t * 9; // the saucer, with Peppermint at the window
      g.save(); g.translate(Math.round(ux), Math.round(uy)); g.scale(3, 3); PBA.drawSprite(g, S.ufo, 0, 0, 0); g.restore();
      box(g, ux - 11, uy - 21, 22, 12, 'f'); g.save(); g.beginPath(); g.rect(Math.round(ux) - 10, Math.round(uy) - 20, 20, 10); g.clip(); box(g, ux - 10, uy - 20, 20, 10, '#1c7a4a'); PBA.drawSprite(g, S.peppermint, 0, ux, uy - 4, true); g.restore();
      if (t > 3.4) { // treetops rise to meet him
        const up = Math.min(1, (t - 3.4) / 2) * 66;
        for (let x = 0; x < VW; x++) { const h = up - 14 + Math.abs(Math.sin(x * 0.11)) * 11 + Math.abs(Math.sin(x * 0.29)) * 6; if (h > 0) { box(g, x, VH - h, 1, h, '#1f4a35'); box(g, x, VH - h, 1, 2, x & 1 ? '#3a7a4c' : '#2c6040'); } }
      }
      const bx = 150 + Math.sin(t * 1.4) * 10, by = Math.min(118, 24 + t * 70) + Math.sin(t * 3) * 3 + Math.max(0, t - 4.4) * 70, f = PBA.frameAt(S.bear, 'fall', t);
      for (let k = 0; k < 6; k++) box(g, bx - 9 + k * 4, by - 34 - ((t * 90 + k * 17) % 22), 1, 8, 'W');
      g.save(); g.translate(Math.round(bx), Math.round(by)); g.scale(2, 2); glow(g, (q, x, y) => PBA.drawSprite(q, S.bear, f, x, y), 0, 0); g.restore();
      if (t > 1.4) { PBA.text(g, 'NEXT STOP:', VW / 2, 20, { color: PAL.r, outline: PAL.f, align: 'center' }); PBA.text(g, 'WHISPERING WOODS', VW / 2, 32, { color: PAL.Y, outline: PAL.f, align: 'center' }); }
    },
  };
  PBA.LabView = View;
})(window);
