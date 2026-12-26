/* Pixel font, logo, wooden panels, HUD and menus. All drawn on the game grid. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, VIEW_W: VW, VIEW_H: VH } = PBA;

  /* 5x7 glyphs, one hex byte per column, bit 0 at the top. < > ^ are arrows. */
  const FONT = {
    ' ': '000000', '!': '5F', "'": '03', '(': '1C2241', ')': '41221C', '+': '08083E0808', ',': '6020', '-': '08080808', '.': '60', '/': '2010080402',
    0: '3E5149453E', 1: '427F40', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E',
    ':': '36', '?': '0201510906', '<': '081C2A0808', '>': '08082A1C08', '^': '04027F0204', '%': '2313086462',
    A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941', F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '417F41', J: '2040413F01',
    K: '7F08142241', L: '7F40404040', M: '7F020C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101',
    U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807', Z: '6151494543',
  };
  const GLYPH = {};
  for (const k in FONT) GLYPH[k] = FONT[k].match(/../g).map((h) => parseInt(h, 16));

  const measure = (str) => { let w = -1; for (const ch of str) w += (GLYPH[ch] || GLYPH['?']).length + 1; return w; };
  const cache = new Map();
  /** Text is baked once per string and style, then blitted. */
  PBA.text = function (g, str, x, y, { color = PAL.r, outline = null, align = 'left' } = {}) {
    str = String(str).toUpperCase();
    const key = str + '|' + color + '|' + outline;
    let img = cache.get(key);
    if (!img) {
      const [c, q] = PBA.makeCanvas(Math.max(1, measure(str)) + 2, 9);
      const plot = (ox, oy, col) => {
        q.fillStyle = col;
        let px = 1 + ox;
        for (const ch of str) {
          const cols = GLYPH[ch] || GLYPH['?'];
          cols.forEach((bits, i) => { for (let r = 0; r < 7; r++) if (bits & (1 << r)) q.fillRect(px + i, 1 + r + oy, 1, 1); });
          px += cols.length + 1;
        }
      };
      if (outline) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) if (ox || oy) plot(ox, oy, outline);
      plot(0, 0, color);
      if (cache.size > 400) cache.clear();
      cache.set(key, (img = c));
    }
    const w = img.width - 2;
    const px = align === 'center' ? x - (w >> 1) : align === 'right' ? x - w : x;
    g.drawImage(img, Math.round(px) - 1, Math.round(y) - 1);
  };
  PBA.measure = (s) => measure(String(s).toUpperCase());

  /* --------------------------------- Logo --------------------------------- */
  /** Bitmap of a word, smoothed with Scale2x so big letters keep full pixel
   *  density instead of turning into chunky blocks. */
  function word(str, doublings, bold) {
    let w = measure(str), h = 7, d = new Uint8Array(w * h), x = 0;
    for (const ch of str) { GLYPH[ch].forEach((bits, i) => { for (let r = 0; r < 7; r++) if (bits & (1 << r)) d[r * w + x + i] = 1; }); x += GLYPH[ch].length + 1; }
    for (let n = 0; n < doublings; n++) {
      const at = (px, py) => (px >= 0 && py >= 0 && px < w && py < h ? d[py * w + px] : 0), o = new Uint8Array(w * h * 4);
      for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
        const P = at(i, y), A = at(i, y - 1), B = at(i + 1, y), C = at(i - 1, y), D = at(i, y + 1), q = (y * 2) * w * 2 + i * 2;
        o[q] = C === A && C !== D && A !== B ? A : P;
        o[q + 1] = A === B && A !== C && B !== D ? B : P;
        o[q + w * 2] = D === C && D !== B && C !== A ? C : P;
        o[q + w * 2 + 1] = B === D && B !== A && D !== C ? D : P;
      }
      d = o; w *= 2; h *= 2;
    }
    const g = new PBA.Grid(w + 10, h + 14);
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[y * w + i]) for (let b = 0; b <= bold; b++) g.set(4 + i + b, 3 + y, 'x');
    return g;
  }
  function paintWord(str, doublings, bold, tones, dripping) {
    const g = word(str, doublings, bold), h = 7 * (1 << doublings), out = new PBA.Grid(g.w, g.h);
    if (dripping) // honey runs off the foot of some letters
      for (let x = 4; x < g.w - 4; x++) {
        const n = PBA.hash(x >> 2, 5);
        if (n > 0.6 && (x & 3) < 3 && g.get(x, 2 + h) === 'x') for (let k = 0; k < 2 + n * 4 - ((x & 3) === 1 ? 0 : 2); k++) g.set(x, 3 + h + k, 'x');
      }
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.get(x, y) === 'x') {
      const v = (y - 3) / h;
      let c = v < 0.34 ? tones[0] : v < 0.68 + ((x >> 1) & 1) * 0.04 ? tones[1] : tones[2];
      if (g.get(x, y - 1) !== 'x') c = 'r';
      else if (g.get(x + 1, y) !== 'x' && g.get(x - 1, y) === 'x') c = tones[2];
      out.set(x, y, c);
    }
    out.outline('f');
    const shadow = new PBA.Grid(out.w, out.h);
    for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) if (out.get(x, y) !== '.') for (const k of [1, 2]) shadow.set(x, y + k, 'f');
    for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) if (out.get(x, y) !== '.') shadow.set(x, y, out.get(x, y));
    const [c, q] = PBA.makeCanvas(shadow.w, shadow.h);
    shadow.paint(q, 0, 0);
    return c;
  }
  PBA.buildLogo = function () {
    const a = paintWord('PIXEL BEAR', 2, 1, ['H', 'Y', 'O'], true), b = paintWord('ADVENTURE', 1, 1, ['r', 'W', '1'], false);
    const [c, g] = PBA.makeCanvas(a.width, 66);
    g.drawImage(a, 0, 6);
    g.drawImage(b, (a.width - b.width) >> 1, 42);
    // Bear ears growing out of the B
    const bx = 4 + measure('PIXEL ') * 4 + 4;
    PBA.grid(['.ffff.', 'fjoojf', 'fjooof', 'fjjjjf']).paint(g, bx - 1, 5);
    PBA.grid(['.ffff.', 'fjoojf', 'foookf', 'fjjjjf']).paint(g, bx + 13, 5);
    return c;
  };

  /* ---------------------------- Panels and menus -------------------------- */
  const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  /** Wooden board with a grassy lip, made from the level's own materials. */
  PBA.panel = function (g, x, y, w, h) {
    rect(g, x + 1, y, w - 2, h, PAL.f); rect(g, x, y + 1, w, h - 2, PAL.f);
    rect(g, x + 1, y + 1, w - 2, h - 2, PAL.h);
    rect(g, x + 1, y + 1, w - 2, 1, PAL.p); rect(g, x + 1, y + 1, 1, h - 2, PAL.p);
    rect(g, x + 1, y + h - 3, w - 2, 2, PAL.v); rect(g, x + w - 2, y + 1, 1, h - 2, PAL.v);
    for (let yy = y + 14; yy < y + h - 6; yy += 14) {
      rect(g, x + 2, yy, w - 4, 1, PAL.v); rect(g, x + 2, yy + 1, w - 4, 1, '#c98548');
      for (let i = 0; i < w - 12; i += 23) rect(g, x + 7 + ((i + yy * 7) % (w - 16)), yy + 5, 5, 1, '#a9632f');
    }
    for (let i = 1; i < w - 1; i++) {
      const d = [2, 3, 4, 4, 3, 2, 2, 3][(x + i) & 7];
      rect(g, x + i, y + 1, 1, d, PAL[3]); rect(g, x + i, y + 1 + d, 1, 1, PAL.a);
    }
    for (const [nx, ny] of [[x + 4, y + h - 8], [x + w - 6, y + h - 8]]) { rect(g, nx, ny, 2, 2, PAL.f); rect(g, nx, ny, 1, 1, PAL.c); }
  };
  /** On a phone the signs show the buttons on the glass instead of keys. */
  const GLASS = { SPACE: ['#8a4fd0', '#5a2f96'], '^': ['#3a9a4a', '#256a38'] };
  const KEYS_ONLY = { W: true, A: true, D: true };
  PBA.keysFor = (list) => (PBA.touching ? list.filter((k) => !KEYS_ONLY[Array.isArray(k) ? k[0] : k]) : list);
  PBA.capWidth = (label) => (PBA.touching && GLASS[label] ? 13 : Math.max(11, PBA.measure(label) + 6));
  /** A keycap; returns its width. */
  PBA.keycap = function (g, x, y, label, down) {
    const w = PBA.capWidth(label), o = down ? 1 : 0;
    if (PBA.touching && GLASS[label]) {
      const [c, dark] = GLASS[label];
      rect(g, x + 2, y, w - 4, 13, PAL.f); rect(g, x, y + 2, w, 9, PAL.f); rect(g, x + 1, y + 1, w - 2, 11, PAL.f);
      rect(g, x + 2, y + 1, w - 4, 11, dark); rect(g, x + 1, y + 2, w - 2, 9, dark);
      rect(g, x + 2, y + 1 + o, w - 4, 9, c); rect(g, x + 1, y + 2 + o, w - 2, 7, c);
      if (label === '^') PBA.text(g, '^', x + 4, y + 2 + o, { color: PAL.r });
      else ['.#.#.', '#...#', '.....', '.###.', '#####', '##.##'].forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === '#') rect(g, x + 4 + i, y + 3 + j + o, 1, 1, PAL.r); });
      return w;
    }
    rect(g, x + 1, y, w - 2, 13, PAL.f); rect(g, x, y + 1, w, 11, PAL.f);
    rect(g, x + 1, y + 1 + o, w - 2, 9, PAL.r);
    if (!down) rect(g, x + 1, y + 10, w - 2, 2, PAL.c);
    PBA.text(g, label, x + (w >> 1), y + 2 + o, { color: PAL.k, align: 'center' });
    return w;
  };
  const PAW = PBA.grid(['.ff.ff.', 'fjfjjf.', '.f.ff.f', '.fjjff.', 'fjoojf.', 'fjjjjf.', '.ffff..']);
  let paw = null;

  /** Vertical menu. Items: { label | label(), action, left, right, value() } */
  class Menu {
    constructor(items, x, y, { gap = 14, w = 110 } = {}) { Object.assign(this, { all: items, x, y, gap, w, index: 0, t: 0 }); }
    /** Entries with a `when` only show while it holds. */
    get items() { return this.all.filter((it) => !it.when || it.when()); }
    row(i) { return this.y + i * this.gap; }
    handle(input, sound) {
      const p = input.pointer, n = this.items.length;
      const hit = this.items.findIndex((_, i) => Math.abs(p.x - this.x) < this.w / 2 && p.y >= this.row(i) - 3 && p.y < this.row(i) + this.gap - 3);
      if (p.moved && hit >= 0 && hit !== this.index) { this.index = hit; sound.play('move'); }
      const go = (item) => { if (item.action) { sound.play('select'); item.action(); } };
      if (p.clicked && hit >= 0) {
        this.index = hit;
        const it = this.items[hit];
        if (it.set) { it.set(Math.max(0, Math.min(10, Math.round((p.x - this.x - 1) / 5)))); sound.play('move'); } else go(it);
        return;
      }
      for (const a of input.queue) {
        const it = this.items[this.index];
        if (a === 'up' || a === 'down') { this.index = (this.index + (a === 'up' ? n - 1 : 1)) % n; sound.play('move'); }
        else if ((a === 'left' || a === 'right') && it.set) { it.set(Math.max(0, Math.min(10, it.value() + (a === 'left' ? -1 : 1)))); sound.play('move'); }
        else if (a === 'enter' || a === 'space') { go(it); return; }
      }
    }
    draw(g, dt) {
      this.t += dt;
      if (!paw) { const [c, q] = PBA.makeCanvas(7, 7); PAW.paint(q, 0, 0); paw = c; }
      this.items.forEach((it, i) => {
        const on = i === this.index, y = this.row(i), label = typeof it.label === 'function' ? it.label() : it.label;
        const color = on ? PAL.H : PAL.C;
        if (it.set) {
          PBA.text(g, label, this.x - 50, y, { color, outline: PAL.f });
          for (let k = 0; k < 10; k++) { rect(g, this.x + 2 + k * 5, y, 4, 7, PAL.f); rect(g, this.x + 3 + k * 5, y + 1, 2, 5, k < it.value() ? (on ? PAL.Y : PAL.G) : PAL.M); }
          if (on) g.drawImage(paw, this.x - 62 + (Math.sin(this.t * 7) > 0 ? 1 : 0), y);
        } else {
          PBA.text(g, label, this.x, y, { color, outline: PAL.f, align: 'center' });
          const half = (PBA.measure(label) >> 1) + 12 + (Math.sin(this.t * 7) > 0 ? 1 : 0);
          if (on) { g.drawImage(paw, this.x - half, y); g.drawImage(paw, this.x + half - 7, y); }
        }
      });
    }
  }
  PBA.Menu = Menu;

  /* ---------------------------------- HUD --------------------------------- */
  PBA.drawHud = function (g, S, world, fx) {
    const p = world.player;
    for (let i = 0; i < PBA.TUNING.hearts; i++) {
      const full = i < p.hp;
      const beat = full && p.hp === 1 && Math.sin(fx.t * 9) > 0.4 ? 1 : 0;
      const pop = i === p.hp && fx.heartPop > 0 ? (Math.floor(fx.heartPop * 20) & 1) : 0;
      g.drawImage((full ? S.heart : S.heartEmpty).img, 7 + i * 15, 7 - beat - pop);
    }
    if (world.letters.length) for (let i = 0; i < 5; i++) {
      const got = world.collected >> i & 1, hop = fx.letterPop > 0 && (i === fx.letter || world.collected === 31) ? Math.round(Math.abs(Math.sin(fx.letterPop * 12 + i)) * 3) : 0;
      g.drawImage(S.slots[i].img, got ? 11 : 0, 0, 11, 11, 6 + i * 12, 24 - hop, 11, 11);
    }
  };

  /** Ordered-dither fade: amount 0 (clear) to 1 (dark), in 16 flat steps. */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const fades = [];
  PBA.drawFade = function (g, amount) {
    const level = Math.max(0, Math.min(16, Math.round(amount * 16)));
    if (!level) return;
    if (!fades[level]) {
      const [c, q] = PBA.makeCanvas(4, 4);
      q.fillStyle = '#19140e';
      BAYER.forEach((b, i) => { if (b < level) q.fillRect(i & 3, i >> 2, 1, 1); });
      fades[level] = g.createPattern(c, 'repeat');
    }
    g.fillStyle = fades[level];
    g.fillRect(0, 0, VW, VH);
  };
})(window);
