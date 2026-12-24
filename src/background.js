/* Parallax backdrop, following the original: flat blue sky, a puffy white cloud
 * bank, teal and blue hills, then the traced treeline, hedge and river. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, VIEW_W: VW, VIEW_H: VH, makeCanvas, hash } = PBA;

  /** Paint a tileable strip from a per-pixel colour function. */
  function strip(w, h, color) {
    const [c, g] = makeCanvas(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const col = color(x, y);
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
    return c;
  }
  const inPuffs = (puffs, x, y, w) => puffs.some(([cx, cy, r]) => {
    let dx = Math.abs(x + 0.5 - cx);
    dx = Math.min(dx, w - dx);
    return dx * dx + (y + 0.5 - cy) * (y + 0.5 - cy) < r * r;
  });

  // Treeline rows 4-27 of the original art, one 8 px tree per repeat.
  const TREELINE = [
    '...77...', '..7777..', '7.777777', '7777777a', 'aa7337aa', 'aa3333aa', 'a33333aa', 'a33333ba', 'aa3aa3aa', 'a333333a',
    'aaaaaaaa', 'dhhddhhd', 'hh7vvhh7', 'hh77pp77', 'aa7app7a', '3aaaaaa3', '33a33a33', '33333333', 'aaaaaaaa',
  ];
  const TH = TREELINE.length;

  /* Colours per biome. field: treeline letters, water (0/1), meadow (m), speck
   * (s) and the two shades it falls into below the ledges (e, f). */
  const WOODS_FIELD = Object.assign({}, PAL, { b: '#539f57', d: '#844c38', m: PAL[3], s: PAL.a, e: PAL[7], f: '#263f3b' });
  const LOOKS = {
    woods: { sky: PAL[0], low: '#56a8e0', clouds: true, bank: ['#f8f8ef', '#dcecee'], mountains: ['#e6f4f6', '#c3e2ee', '#6fb6e4', '#5da8dc'], far: ['#9ce0c9', '#7ed5c8'], near: ['#5b9fd6', '#4288c6'], field: WOODS_FIELD, glint: true },
    beach: { sky: '#45bdea', low: '#7ed8f0', clouds: true, bank: ['#fbfbf2', '#d8f0f2'], sea: ['#2fa6cf', '#38b8d8', '#58cfe0'], isles: ['#5fae8c', '#3f8f7c'], field: { 7: '#2f7a5c', a: '#4aa860', 3: '#7fd44e', b: '#6cc455', d: '#b98a58', h: '#d9a866', v: '#a87848', p: '#f3d48a', 0: '#38b8d8', 1: '#a8eef0', m: '#f6dfa0', s: '#e3bf7c', e: '#2f7f9a', f: '#1f5f7c' }, glint: true },
    sunset: { sky: '#e9785a', low: '#f6a765', sun: '#ffe08a', bank: ['#fbc79a', '#ee9f86'], sea: ['#8a4f86', '#a8608c', '#d98a86'], isles: ['#6a3f70', '#53305f'], field: { 7: '#4a3560', a: '#6f5a6a', 3: '#a8984e', b: '#94854c', d: '#8f5a4a', h: '#b9785a', v: '#7a4a44', p: '#eeb46e', 0: '#a8608c', 1: '#f6c08a', m: '#e6a868', s: '#cc8850', e: '#6a4a7a', f: '#4a335c' }, glint: true },
    dusk: { sky: '#8a5c93', low: '#96659a', stars: true, far: ['#3a1836', '#2c1130'], near: ['#6a2242', '#521a3a'], field: { 7: '#4a1830', a: '#8f2a40', 3: '#dd6a3a', b: '#c9583a', d: '#6a2432', h: '#b9503a', v: '#7a2c34', p: '#f2b04e', 0: '#fbe6b4', 1: '#fff6da', m: '#eda434', s: '#d9822e', e: '#8f4a34', f: '#7a3a2c' } },
    snow: { sky: '#8fcbee', low: '#b2def4', clouds: true, bank: ['#fbfdff', '#dcedf6'], mountains: ['#ffffff', '#dcecf6', '#a3cde6', '#8dbcdc'], far: ['#e4f3fa', '#c9e4f2'], near: ['#b3d6ea', '#9cc6e0'], field: { 7: '#2f566e', a: '#4f86a0', 3: '#eaf7fc', b: '#d3ebf5', d: '#5a5a70', h: '#8a8298', v: '#5a5468', p: '#b9b3c4', 0: '#8fd0ec', 1: '#d6f3fb', m: '#e9f5fb', s: '#c3dfee', e: '#7fb0cf', f: '#5f93b8' } },
    aurora: { sky: '#131a3a', low: '#1b2650', stars: true, aurora: true, mountains: ['#c9d8f6', '#93a8da', '#34457f', '#2a3a70'], far: ['#4a5c9a', '#3f5090'], near: ['#34457f', '#2c3c74'], field: { 7: '#141d40', a: '#24386a', 3: '#8fa8dc', b: '#7a93cc', d: '#2a2850', h: '#4a4678', v: '#2c2a54', p: '#6a669a', 0: '#5a86c8', 1: '#a8d6f0', m: '#8298d0', s: '#6a80bc', e: '#3a4a86', f: '#2a3566' } },
    mossy: { rock: ['#5f5140', '#4b3f33', '#6f5f4a'] },
    crystal: { rock: ['#2d2a54', '#232046', '#38356a'], gems: ['#8fdcea', '#5b8fe0', '#c79af0'] },
    tidecave: { rock: ['#2f4c5e', '#263e4f', '#3b5d70'], gems: ['#4fc3a8', '#8fe2f2', '#f4899b'] },
    desert: { sky: '#58c0e4', low: '#f9dfa4', sun: '#fff3a8', scene: 'desert', tones: ['#f2c56a', '#d9964a', '#e8b25a', '#c98448', '#f7d68a', '#b56a3a'], floor: '#b56a3a' },
    grave: { sky: '#1a1434', low: '#35275a', stars: true, moon: '#f4ecc8', scene: 'grave', tones: ['#0f0c22', '#241b42', '#2f2650', '#3f3563', '#4d5a4a', '#1a1330'], floor: '#1a1330' },
    space: { sky: '#0a0a1e', low: '#141233', stars: true, dense: true, scene: 'space', tones: ['#4a4768', '#3b3855', '#625e7e', '#787494', '#2f2d46', '#1c1a30'], floor: '#1c1a30' },
    pyramid: { rock: ['#6b4a2c', '#553a22', '#80593a'], inside: 'pyramid' },
    castle: { rock: ['#2f2b44', '#252238', '#3c3755'], inside: 'castle' },
    station: { rock: ['#26334a', '#1c273a', '#33445f'], inside: 'station' },
    icecave: { rock: ['#2f587c', '#274a6b', '#3b6a90'], gems: ['#dff7ff', '#8fd0ec', '#b9e9f8'] },
  };

  function mountains([lit, dim, rock, shade]) {
    return strip(256, 70, (x, y) => {
      const peak = (cx, h, s) => { const d = Math.min(Math.abs(x - cx), 256 - Math.abs(x - cx)); return 70 - h + d * s + ((x >> 2) % 3); };
      const p = [[60, 62, 0.95], [120, 44, 0.8], [190, 56, 0.9], [238, 40, 0.75]].map((q) => [peak(...q), q[0]]).sort((a, b) => a[0] - b[0])[0];
      if (y < p[0]) return null;
      const sunny = x < p[1];
      return y - p[0] < 7 + ((x * 7) % 5) && p[0] < 28 ? (sunny ? lit : dim) : sunny ? rock : shade;
    });
  }
  function cloudBank([white, belly]) {
    const puffs = [[20, 40, 17], [44, 24, 22], [70, 38, 17], [92, 46, 13], [112, 36, 16], [132, 44, 14], [152, 46, 13], [178, 28, 21], [200, 40, 16], [222, 46, 12], [240, 40, 14], [0, 48, 13]];
    const inner = puffs.map(([a, b, r]) => [a, b, r - 5]);
    return strip(256, 90, (x, y) => {
      if (y <= 41 && !inPuffs(puffs, x, y, 256)) return null;
      return y > 34 && y < 62 && !inPuffs(puffs, x + 3, y + 5, 256) && inPuffs(puffs, x, y - 3, 256) && !inPuffs(inner, x, y, 256) ? belly : white;
    });
  }
  const wave = (x, w, n, amp, phase = 0) => Math.round(amp * Math.abs(Math.sin((x / w) * Math.PI * n + phase)));
  const hills = ([rim, body], n, amp, phase) => strip(256, 60, (x, y) => {
    const top = 14 - wave(x, 256, n, amp, phase);
    return y < top ? null : y < top + 6 + ((x >> 1) & 1) ? rim : body;
  });
  function sea([deep, mid, light], isles) {
    return strip(384, 60, (x, y) => {
      const isle = (cx, w, h) => { const d = Math.abs(x - cx) / w; return d < 1 && y >= 14 - h * Math.sqrt(1 - d * d) && y < 14; };
      if (isle(70, 34, 9) || isle(96, 20, 6) || isle(290, 26, 12)) return y < 8 ? isles[0] : isles[1];
      if (y < 13) return null;
      if (y === 13) return light;
      if (hash(x >> 3, y) > 0.93 - (y - 13) * 0.004) return light;
      return y < 22 ? deep : mid;
    });
  }
  function field(c) {
    return strip(384, 190, (x, y) => {
      if (y < TH) { const k = TREELINE[y][x & 7]; return k === '.' ? null : c[k]; }
      const fy = y - TH;
      if (fy < 2) return c[0];
      if (fy === 2) return c[1];
      // A side stream wanders down through the meadow, as in the footage.
      const sx = 210 + Math.round(Math.sin(fy * 0.11) * 22 + fy * 0.5), sw = 5 + (fy >> 3);
      if (fy < 64 && x >= sx && x < sx + sw) return x < sx + 2 ? c[1] : c[0];
      const pond = (cx, cy, rx, ry) => { const a = (x - cx) / rx, b = (fy - cy) / ry; return a * a + b * b; };
      const p = Math.min(pond(70, 20, 44, 4), pond(330, 34, 40, 5));
      if (p < 1) return p > 0.72 ? c[1] : c[0];
      if (fy > 58) { // the meadow falls into deep shade below the ledges
        const edge = 62 + [0, 1, 3, 4, 4, 3, 1, 0][x & 7];
        if (fy > edge + 26) return c.f;
        if (fy > edge) return c.e;
      }
      if (hash(x >> 1, fy) > 0.985 || (fy % 13 === 7 && hash(x >> 3, fy) > 0.7)) return c.s;
      return c.m;
    });
  }
  /** Cave wall: the original's brickwork, with darker hollows and gems. */
  function rock([base, line, light], gems) {
    if (gems) gems = gems.map((c) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.substr(i, 2), 16) * 0.42 + parseInt(base.substr(i, 2), 16) * 0.58).toString(16).padStart(2, '0')).join('')); // sunk into the wall, so they never look like hazards
    return strip(256, 256, (x, y) => {
      const row = y >> 3, bx = (x + (row & 1) * 8) & 15;
      if (gems) {
        const gx = x >> 5, gy = y >> 5;
        if (hash(gx + 3, gy + 11) > 0.72) {
          const dx = (x & 31) - 15, dy = (y & 31) - 18, k = Math.floor(hash(gx, gy) * 3);
          if (Math.abs(dx) < 4 - Math.abs(dy) * 0.3) return dx < 0 ? gems[k] : dx < 2 ? gems[(k + 1) % 3] : line;
          if (Math.abs(dx - 5) < 2.5 - Math.abs(dy - 4) * 0.35) return gems[(k + 1) % 3];
        }
      }
      const hollow = Math.sin(x * 0.0491 + Math.sin(y * 0.0491) * 1.6) + Math.sin(y * 0.0736 + 1) > 0.95;
      if ((y & 7) === 7 || bx === 15) return hollow ? null : line;
      if (hollow) return line;
      return hash(x >> 1, y >> 1) > 0.97 ? light : base;
    });
  }

  /* Interiors: big stones with statues, arched windows, or hull plates. */
  const INSIDE = {
    pyramid([base, line, light]) {
      const eye = ['...#####...', '.##.....##.', '#..#####..#', '#.###.###.#', '#..#####..#', '.##.....##.', '...#####.#.', '..#...#...#', '.#....#....', '##....##...'];
      return strip(256, 256, (x, y) => {
        const row = y >> 4, bx = (x + (row & 1) * 16) & 31, px = x & 127;
        if (px < 22) { // painted pillars
          if (px < 2 || px > 19) return '#3c2716';
          const band = y & 63;
          if (band < 6) return band < 1 || band > 4 ? '#3c2716' : (px >> 2) & 1 ? '#8a3d2c' : '#2c5a8a';
          return px < 6 ? '#8f6642' : px > 15 ? '#523620' : '#74502f';
        }
        const ex = (px - 58) >> 1, ey = ((y & 127) - 40) >> 1;
        if (eye[ey] && eye[ey][ex] === '#') return '#8a6a3a';
        const mx = px - 96, my = (y & 127) - 34; // a watcher with a jackal's ears
        if ((Math.abs(mx) < 7 && my > 8 && my < 60) || (Math.abs(mx) < 5 && my > -4 && my <= 8) || ((mx === -4 || mx === 4) && my > -12 && my <= -4)) return my > 20 && my % 6 === 0 ? '#4a321d' : '#5f4227';
        if ((y & 15) === 15 || bx === 31) return line;
        return hash(x >> 1, y >> 1) > 0.965 ? light : base;
      });
    },
    castle([base, line, light]) {
      return strip(256, 256, (x, y) => {
        const wx = (x & 127) - 40, wy = (y & 127) - 20, arch = Math.abs(wx) < 15 && wy > -Math.sqrt(Math.max(0, 225 - wx * wx)) + 12 && wy < 66;
        if (arch) { // moonlit window with bars
          const rim = Math.abs(wx) > 12 || wy > 62 || wy < -Math.sqrt(Math.max(0, 144 - wx * wx)) + 12;
          if (rim) return '#15131f';
          if (wx === 0 || wx === -7 || wx === 7 || wy % 18 === 0) return '#15131f';
          const m = Math.hypot(wx - 4, wy - 14);
          return m < 6 ? '#f4ecc8' : m < 9 ? '#6a5f9a' : hash(x, y) > 0.985 ? '#d6d0f0' : wy > 48 - Math.abs(Math.sin(x * 0.4)) * 5 ? '#231c40' : '#3a3068';
        }
        const bx = (x & 127) - 98, by = (y & 127) - 14; // a tattered banner
        if (Math.abs(bx) < 11 && by > 0 && by < 62 - Math.abs(bx) * 0.9 - (hash(bx, 3) * 6)) return Math.abs(bx) > 8 || by < 3 ? '#8a6a2c' : Math.hypot(bx, by - 22) < 5 ? '#b0a060' : bx < 0 ? '#5a2036' : '#4a1a2e';
        const row = y >> 3, b = (x + (row & 1) * 10) % 20;
        if ((y & 7) === 7 || b === 19) return line;
        return hash(x >> 1, y >> 1) > 0.96 ? light : base;
      });
    },
    station([base, line, light]) {
      return strip(256, 256, (x, y) => {
        const wx = (x & 127) - 64, wy = (y & 127) - 50, d = Math.hypot(wx, wy); // portholes
        if (d < 26) {
          if (d > 22) return d > 24.6 ? '#0f1626' : '#4a5b73';
          const p = Math.hypot(wx - (x > 127 ? 7 : -6), wy - 6);
          if (p < 9) return p > 7.6 ? '#5fb8f0' : wx + wy > 6 ? '#22589c' : x > 127 ? '#3a9be0' : '#c9704a';
          return hash(x, y) > 0.975 ? '#dfe6ff' : '#0a0a1e';
        }
        const px = x & 63, py = y & 63;
        if (px === 63 || py === 63) return '#0f1626';
        if (px === 0 || py === 0) return light;
        if ((px === 4 || px === 58) && (py === 4 || py === 58)) return line;
        if (y % 128 > 100 && y % 128 < 108) return (x + y) % 16 < 8 ? '#8a7a2c' : line; // hazard stripe
        if (py > 44 && py < 54 && px > 14 && px < 40) return (py & 1) ? line : px % 7 < 3 && hash(x >> 2, y >> 1) > 0.6 ? '#2f9a78' : '#1c273a';
        return hash(x >> 1, y >> 1) > 0.985 ? light : base;
      });
    },
  };
  /* Outdoor scenes for worlds 5-7: a landmark layer, hills, then the ground. */
  const SCENES = {
    desert(add, [sand, shade, dune, duneDark, lit, deep]) {
      const cones = [[84, 78, 1.05], [176, 52, 1], [292, 66, 1.02]];
      add(strip(384, 92, (x, y) => {
        for (const [cx, h, s] of cones) {
          const top = 92 - h, half = (y - top) * s;
          if (y < top || Math.abs(x - cx) > half) continue;
          const step = ((y - top) & 7) === 7;
          return x < cx - half * 0.12 ? (step ? shade : lit) : step ? deep : duneDark;
        }
        return null;
      }), 0.07, 30, 0.1);
      const wave = (x, a, b, c) => Math.round(Math.sin((x / 384) * Math.PI * 2 * a + c) * b + Math.sin((x / 384) * Math.PI * 2 * (a * 2 + 1) + c) * b * 0.4);
      add(strip(384, 80, (x, y) => { const t = 14 + wave(x, 2, 7, 1); return y < t ? null : y < t + 2 ? lit : wave(x + 6, 2, 7, 1) > wave(x, 2, 7, 1) ? sand : dune; }), 0.15, 96, 0.18);
      add(strip(384, 190, (x, y) => { const t = 12 + wave(x, 3, 6, 2); if (y < t) return null; if (y < t + 2) return '#fff0c0'; if (y > t + 74 + ((x >> 2) & 3)) return deep; return (y - t + Math.round(Math.sin(x * 0.09) * 3)) % 11 === 0 && hash(x >> 3, y) > 0.35 ? shade : wave(x + 8, 3, 6, 2) > wave(x, 3, 6, 2) ? sand : dune; }), 0.32, 112, 0.32);
    },
    grave(add, [dark, hillA, hillB, rim, grass, deep]) {
      const towers = [[60, 14, 60], [84, 24, 46], [112, 12, 74], [136, 26, 40], [164, 11, 58]];
      add(strip(384, 96, (x, y) => { // the castle on its crag, windows lit
        const cx = x - 90;
        for (const [tx, w, h] of towers) {
          const dx = x - tx - 60, top = 80 - h;
          if (Math.abs(dx) < w && y >= top) return w < 15 && Math.abs(dx) < 2 && y > top + 9 && y < top + 15 ? '#ffd23f' : Math.abs(dx) % 9 < 2 && y > top + 16 && y < top + 20 && hash(tx, dx >> 3) > 0.4 ? '#f3852b' : dark;
          if (w < 15 && y < top && y > top - w * 1.7 && Math.abs(dx) < (y - top + w * 1.7) / 1.7 + 1) return dark;
          if (w > 15 && y >= top - 4 && y < top && Math.abs(dx) < w && ((dx + 40) >> 2) & 1) return dark;
        }
        return Math.abs(cx - 80) < 74 + (y - 72) * 3 && y > 70 + Math.sin(x * 0.3) * 2 ? dark : null;
      }), 0.07, 30, 0.1);
      add(hills([rim, hillA], 6, 9, 0.4), 0.15, 92, 0.17);
      add(hills([grass, hillB], 9, 7, 1), 0.21, 104, 0.22);
      add(strip(384, 190, (x, y) => { // iron fence and stones along the near ridge
        const post = x % 12;
        if (y < 18) { if ((post === 0 && y > 2) || ((post === 11 || post === 1) && y === 4) || y === 8 || y === 15) return dark; const st = x % 96 - 50; return Math.abs(st) < 7 && y > 6 + (Math.abs(st) > 5 ? 2 : 0) ? '#5f5474' : null; }
        if (y < 21) return (x * 7) % 5 < 3 ? grass : '#3f6a56';
        if (y > 84 + ((x >> 2) & 3)) return deep;
        return hash(x >> 2, y) > 0.96 ? grass : '#2b3a38';
      }), 0.32, 106, 0.32);
    },
    space(add, [ridge, ridgeDark, moon, lit, dark, deep]) {
      add(strip(512, 120, (x, y) => { // a ringed giant, and home
        const dx = x - 110, dy = y - 44, d = Math.hypot(dx, dy), ring = Math.abs(dy + dx * 0.22) < 3 - Math.abs(dx) * 0.03 && Math.abs(dx) < 62 && (d > 30 || dy + dx * 0.22 > 0);
        if (ring) return Math.abs(dx) > 52 || Math.abs(dx) < 40 ? '#e8b98a' : '#b5825f';
        if (d < 28) return dy + dx * 0.6 > 14 ? '#6a3560' : ((dy + Math.round(Math.sin(dx * 0.12) * 2)) >> 2) & 1 ? '#c96a7a' : '#a84f74';
        const ex = x - 360, ey = y - 30, e = Math.hypot(ex, ey);
        if (e < 17) return ex + ey > 12 ? '#1d3f86' : Math.sin(ex * 0.5 + Math.sin(ey * 0.4) * 2) > 0.45 ? '#54b03c' : Math.abs(ey) > 13 ? '#fffff8' : '#3a9be0';
        const n = Math.sin(x * 0.0245) * 9 + Math.sin(x * 0.049 + 1) * 6 - (y - 84); // dusty nebula
        return Math.abs(n) < 12 && hash(x >> 1, y >> 1) > 0.55 + Math.abs(n) * 0.035 ? ((x >> 1) + (y >> 1)) & 1 ? '#3a2466' : '#5a2f8a' : null;
      }), 0.03, 8, 0.07);
      add(hills([lit, ridge], 7, 11, 0), 0.15, 92, 0.17);
      add(hills([moon, ridgeDark], 9, 8, 0.8), 0.21, 104, 0.22);
      const pits = [[40, 14, 26, 5], [130, 30, 34, 7], [230, 12, 22, 4], [310, 26, 38, 8], [190, 52, 30, 6], [70, 58, 26, 5]];
      add(strip(384, 190, (x, y) => {
        if (y < 2) return lit;
        for (const [cx, cy, a, b] of pits) { const q = ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2; if (q < 1) return q > 0.72 ? (y < cy ? dark : lit) : ridgeDark; }
        if (y > 80 + ((x >> 2) & 3)) return deep;
        return hash(x >> 1, y >> 1) > 0.965 ? dark : hash(x, y) > 0.985 ? lit : ridge;
      }), 0.32, 116, 0.32);
    },
  };

  const built = {};
  PBA.buildBackground = function (biome) {
    if (built[biome]) return built[biome];
    const L = LOOKS[biome] || LOOKS.woods, bg = { look: L, layers: [] };
    const add = (img, fx, y, fy, drift = 0) => bg.layers.push({ img, fx, y, fy, drift });
    if (L.rock) {
      bg.rock = L.inside ? INSIDE[L.inside](L.rock) : rock(L.rock, L.gems);
      return (built[biome] = bg);
    }
    if (L.scene) { SCENES[L.scene](add, L.tones); return (built[biome] = bg); }
    if (L.clouds) bg.smallClouds = [[[12, 11, 8], [24, 8, 8], [35, 12, 6]], [[9, 9, 6], [18, 7, 6], [28, 6, 6], [38, 9, 5]]].map((p) => strip(48, 17, (x, y) => (inPuffs(p, x, y, 999) && y < 15 ? (y > 12 ? '#d6ebf2' : '#f8f8ef') : null)));
    if (L.mountains) add(mountains(L.mountains), 0.05, 32, 0.08);
    if (L.bank) add(cloudBank(L.bank), 0.09, L.sea ? 46 : 40, 0.12, 1.2);
    if (L.sea) add(sea(L.sea, L.isles), 0.14, 84, 0.2);
    if (L.far) add(hills(L.far, 8, 9, 0), 0.15, 86, 0.17);
    if (L.near) add(hills(L.near, 10, 8, 0.6), 0.21, 97, 0.22);
    add(field(L.field), 0.32, 103, 0.32);
    return (built[biome] = bg);
  };

  const tile = (g, img, offset, y) => {
    const w = img.width;
    let x = -(((Math.round(offset) % w) + w) % w);
    for (; x < VW; x += w) g.drawImage(img, x, Math.round(y));
  };

  /** camY is relative to the level's resting height (0 = normal ground view). */
  PBA.drawBackground = function (g, bg, camX, camY, t) {
    const L = bg.look;
    if (bg.rock) {
      g.fillStyle = L.rock[1]; g.fillRect(0, 0, VW, VH);
      const oy = (((Math.round(camY * 0.5) % 256) + 256) % 256);
      for (let y = -oy; y < VH; y += 256) tile(g, bg.rock, camX * 0.5, y);
      return;
    }
    g.fillStyle = L.sky;
    g.fillRect(0, 0, VW, VH);
    g.fillStyle = L.low; // one flat step lighter near the horizon
    g.fillRect(0, Math.round(58 - camY * 0.06), VW, VH);
    if (L.stars) for (let i = 0; i < (L.dense ? 190 : 70); i++) {
      const x = (((Math.floor(hash(i, 1) * 480) - Math.round(camX * 0.02)) % 400) + 400) % 400, y = Math.floor(hash(i, 2) * (L.dense ? 200 : 104) - camY * 0.04);
      if (Math.sin(t * 1.6 + i * 2.1) < -0.75) continue; // twinkle
      g.fillStyle = i % 5 ? (L.aurora || L.dense ? '#8fa3dc' : '#c9a3cf') : '#fff8f0';
      g.fillRect(x, y, 1, 1);
      if (i % 17 === 0) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
    }
    if (L.aurora) for (let x = 0; x < VW; x += 2) { // ribbons built from flat, dithered steps
      const wx = x + camX * 0.03;
      for (const [k, col, dim] of [[0, '#3fd6a0', '#247a78'], [1, '#6a8ff0', '#33489a']]) {
        const y = Math.round(30 + k * 16 + Math.sin(wx * 0.021 + t * 0.25 + k * 2) * 13 + Math.sin(wx * 0.053 - t * 0.18) * 5 - camY * 0.05);
        const h = 9 + Math.round(Math.sin(wx * 0.09 + t * 0.7 + k) * 4);
        g.fillStyle = dim; g.fillRect(x, y - h - 5, (x >> 1) & 1 ? 1 : 2, 6);
        g.fillStyle = col; g.fillRect(x, y - h + 1, (x >> 1) & 1 ? 2 : 1, h);
      }
    }
    if (L.sun) { g.fillStyle = L.sun; const sy = Math.round(66 - camY * 0.05); for (let y = -17; y <= 17; y++) { const w = Math.round(Math.sqrt(300 - y * y)); g.fillRect(262 - w, sy + y, w * 2, y > 4 && y % 4 === 0 ? 0 : 1); } }
    if (L.moon) { const my = Math.round(44 - camY * 0.05); for (let y = -21; y <= 21; y++) { const w = Math.round(Math.sqrt(450 - y * y)); g.fillStyle = L.moon; g.fillRect(286 - w, my + y, w * 2, 1); } g.fillStyle = '#d6cba0'; for (const [a, b, c] of [[276, -8, 7], [292, 4, 9], [280, 10, 5], [298, -10, 4]]) g.fillRect(a, my + b, c, c - 2); }
    if (bg.smallClouds) for (let i = 0; i < 5; i++) {
      const speed = 2.2 + (i % 3) * 1.1, span = VW + 80;
      const x = ((((i * 107 - camX * (0.03 + i * 0.006) + t * speed) % span) + span) % span) - 60;
      g.drawImage(bg.smallClouds[i & 1], Math.round(x), Math.round(8 + ((i * 37) % 38) - camY * 0.05));
    }
    for (const l of bg.layers) tile(g, l.img, camX * l.fx - t * l.drift, Math.round(l.y - camY * l.fy));
    const last = bg.layers[bg.layers.length - 1], foot = Math.round(last.y - camY * last.fy) + last.img.height;
    if (foot < VH) { g.fillStyle = L.floor || L.field.f; g.fillRect(0, foot, VW, VH - foot); }
    if (!L.glint) return;
    const ry = Math.round(103 - camY * 0.32) + TH; // slow glints on the river
    for (let i = 0; i < 9; i++) {
      const x = Math.round((((i * 53 - camX * 0.32) % 400) + 400) % 400) - 8;
      const phase = (t * 0.8 + i * 0.37) % 1;
      if (phase < 0.55) { g.fillStyle = phase < 0.3 ? PAL.r : L.field[1]; g.fillRect(x + Math.floor(phase * 6), ry + (i & 1), 4, 1); }
    }
  };
})(window);
