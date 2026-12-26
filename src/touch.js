/* Phones and tablets: left and right under the left thumb, Bear Force and
 * jump under the right, a pause button, and full screen. Every finger is followed on its
 * own, so he can run, charge and jump at once. The areas that react are much
 * bigger than the buttons that show. Add ?touch to the address to try it with
 * no touch screen. */
(function (root) {
  'use strict';
  const PBA = root.PBA, { PAL } = PBA;
  const SLACK = 48; // how far outside a button still counts, in CSS pixels
  const CSS = `
    #touch { position: fixed; inset: 0; pointer-events: none; display: none; --gap: 14px; --btn: clamp(84px, 24vmin, 116px); --pad: calc(var(--btn) * 64 / 30); --up: 4vmin;
      --l: max(var(--gap), env(safe-area-inset-left)); --r: max(var(--gap), env(safe-area-inset-right)); --b: max(var(--gap), env(safe-area-inset-bottom)); }
    #touch canvas { position: absolute; display: none; opacity: .82; transition: opacity .18s; }
    #touch canvas.over { opacity: .48; }
    #touch.play canvas, #touch.map canvas { display: block; }
    #touch .pad { left: var(--l); bottom: calc(var(--b) + var(--up)); width: var(--pad); height: var(--btn); }
    #touch .force, #touch .jump { width: var(--btn); height: var(--btn); bottom: calc(var(--b) + var(--up)); }
    #touch .jump { right: var(--r); }
    #touch .force { right: calc(var(--r) + var(--btn) + var(--gap)); }
    #touch .pause { right: var(--r); top: max(10px, env(safe-area-inset-top)); width: 44px; height: 44px; }
    #touch .turn { display: none !important; }
    body.touch { position: fixed; inset: 0; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
    body.touch #touch { display: block; }
    @media (orientation: portrait) {
      body.touch { place-items: start center; }
      body.touch #game { margin-top: max(9vh, env(safe-area-inset-top)); }
      #touch { --btn: min(20vw, 112px); --b: max(9vh, env(safe-area-inset-bottom)); }
      #touch .turn { display: block !important; left: 50%; top: calc(max(9vh, env(safe-area-inset-top)) + 56.25vw + 18px); transform: translateX(-50%); }
    }`;

  /* ------------------------------ The buttons ----------------------------- */
  const PAW = ['..##..##..', '..##..##..', '#..#..#..#', '##......##', '##.####.##', '..######..', '.########.', '.########.', '..##..##..'];
  const ARROW = ['....##....', '...####...', '..######..', '.########.', '##########', '...####...', '...####...', '...####...', '...####...'];
  const RIGHT = ['....##....', '....###...', '....####..', '#########.', '##########', '#########.', '....####..', '....###...', '....##....'], LEFT = RIGHT.map((r) => [...r].reverse().join(''));
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const stamp = (g, rows, x, y, c) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') px(g, x + i, y + j, 1, 1, c); });
  function round(g, icon, [light, mid, dark], down, at = 0) {
    const n = 30, c = n / 2;
    g.clearRect(at, 0, n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const r = Math.hypot(x + 0.5 - c, y + 0.5 - c);
      if (r > 14.6) continue;
      px(g, at + x, y, 1, 1, r > 13.2 ? PAL.f : down ? (r > 11.6 ? light : mid) : y > 23 || r > 12.2 && y > 15 ? dark : r > 11.6 ? light : mid);
    }
    stamp(g, icon, at + 10, 11 + (down ? 1 : 0), PAL.f); stamp(g, icon, at + 10, 10 + (down ? 1 : 0), PAL.r);
  }
  function sides(g, dir) {
    const wood = [PAL.p, PAL.h, PAL.v], lit = [PAL.r, PAL.p, PAL.h];
    round(g, LEFT, dir === 'left' ? lit : wood, dir === 'left'); round(g, RIGHT, dir === 'right' ? lit : wood, dir === 'right', 34);
  }
  function pauseIcon(g) { px(g, 1, 0, 16, 18, PAL.f); px(g, 0, 1, 18, 16, PAL.f); px(g, 1, 1, 16, 16, PAL.h); px(g, 1, 1, 16, 1, PAL.p); px(g, 5, 5, 3, 8, PAL.r); px(g, 10, 5, 3, 8, PAL.r); }

  class Touch {
    constructor(game) {
      this.game = game;
      this.on = false;
      this.fingers = new Map(); // pointer id -> { part, x, y, action }
      this.shown = ''; this.since = 0; this.want = false;
      const style = document.createElement('style');
      style.textContent = CSS;
      document.head.appendChild(style);
      this.box = document.createElement('div');
      this.box.id = 'touch';
      this.parts = {};
      for (const [k, n] of [['pad', 64], ['force', 30], ['jump', 30], ['pause', 18]]) this.parts[k] = this.canvas(k, n, Math.min(n, 30));
      pauseIcon(this.parts.pause.getContext('2d'));
      const words = 'TURN YOUR PHONE SIDEWAYS FOR A BIG PICTURE', turn = this.canvas('turn', PBA.measure(words) + 4, 11);
      PBA.text(turn.getContext('2d'), words, 2, 2, { color: PAL.C });
      turn.style.width = 'min(88vw, 460px)';
      document.body.appendChild(this.box);
      this.paint();
      const own = (e) => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
      root.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch' && !(this.forced && e.pointerType === 'mouse')) return;
        this.show(true);
        const part = this.at(e.clientX, e.clientY);
        if (!part) return; // a tap on the picture: menus and the map take it
        own(e);
        this.fingers.set(e.pointerId, { part, x: e.clientX, y: e.clientY });
        this.apply();
      }, true);
      root.addEventListener('pointermove', (e) => {
        const f = this.fingers.get(e.pointerId);
        if (!f) return;
        own(e);
        f.x = e.clientX; f.y = e.clientY;
        // A thumb may slide from one button onto the other, but only right onto it.
        if (f.part === 'force' || f.part === 'jump') { const to = f.part === 'force' ? 'jump' : 'force'; if (this.off(to, f.x, f.y) === 0) { f.part = to; f.action = null; } }
        this.apply();
      }, true);
      const lift = (e) => {
        this.game.sound.unlock(); // phones only allow sound and full screen once a finger lifts
        if (this.want) this.enter();
        if (!this.fingers.delete(e.pointerId)) return;
        own(e);
        this.apply();
      };
      root.addEventListener('pointerup', lift, true);
      root.addEventListener('pointercancel', lift, true);
      root.addEventListener('blur', () => this.drop());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.drop(); });
      document.addEventListener('contextmenu', (e) => { if (this.on) e.preventDefault(); });
      for (const k of ['touchstart', 'touchmove']) document.addEventListener(k, (e) => { if (this.on && e.cancelable) e.preventDefault(); }, { passive: false }); // no zoom, scroll or loupe
      root.addEventListener('keydown', (e) => { if (!this.forced && !e.metaKey) this.show(false); }); // a real keyboard: out of the way
      root.addEventListener('orientationchange', () => setTimeout(() => this.game.resize(), 300)); // Safari reports the new size late
      this.forced = /[?&]touch\b/.test(location.search);
      if (this.forced || (root.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches)) this.show(true);
    }
    canvas(name, w, h) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h; c.className = name;
      this.box.appendChild(c);
      return c;
    }
    show(on) {
      if (on === this.on) return;
      this.on = PBA.touching = on;
      document.body.classList.toggle('touch', on);
      if (!on) this.drop();
      this.game.resize();
    }
    /** How far (x, y) is from a button, 0 when on it. */
    off(part, x, y) {
      const r = this.parts[part].getBoundingClientRect();
      return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
    }
    /** The button a finger means: the nearest within reach, and always the one
     *  between the finger and the edge of the screen. */
    at(x, y) {
      if (!this.shown) return null;
      let best = null, near = SLACK;
      for (const k in this.parts) {
        const r = this.parts[k].getBoundingClientRect(), low = k !== 'pause' && y > r.bottom ? r.bottom : y;
        const side = k === 'pad' && x < r.left ? r.left : (k === 'jump' || k === 'pause') && x > r.right ? r.right : x;
        const d = this.off(k, side, low);
        if (d < near) { near = d; best = k; }
      }
      return best;
    }
    /** Left or right: whichever half of the pair the thumb is on. */
    lean(f) { const r = this.parts.pad.getBoundingClientRect(); return f.x < (r.left + r.right) / 2 ? 'left' : 'right'; }
    apply() {
      const want = new Set(), input = this.game.input;
      this.dir = null;
      for (const f of this.fingers.values()) {
        if (f.part === 'pad') f.action = this.dir = this.lean(f);
        else if (!f.action) f.action = f.part === 'pause' ? 'escape' : this.shown === 'play' ? (f.part === 'jump' ? 'up' : 'space') : this.game.t - this.since > 0.4 ? 'enter' : null;
        if (f.action) want.add(f.action);
      }
      for (const a of [...input.touched]) if (!want.has(a)) input.touched.delete(a);
      for (const a of want) if (!input.touched.has(a)) { input.touched.add(a); input.press(a); }
      this.paint();
    }
    drop() { this.fingers.clear(); this.apply(); }
    paint() {
      const held = (k) => [...this.fingers.values()].some((f) => f.part === k), look = [this.dir, held('force'), held('jump')].join();
      if (look === this.look) return;
      this.look = look;
      sides(this.parts.pad.getContext('2d'), this.dir);
      round(this.parts.force.getContext('2d'), PAW, ['#c79af0', '#8a4fd0', '#5a2f96'], held('force'));
      round(this.parts.jump.getContext('2d'), ARROW, ['#8fdc7e', '#3a9a4a', '#256a38'], held('jump'));
    }
    /** Once a frame: the buttons only show where they are of use. */
    frame() {
      const s = this.game.state, shown = s === 'play' ? 'play' : s === 'map' ? 'map' : '';
      if (shown === 'play' && this.on) this.clearView();
      if (shown === this.shown) return;
      this.shown = shown; this.since = this.game.t;
      this.box.className = shown;
      if (shown !== 'play') for (const k in this.parts) this.parts[k].classList.remove('over');
      if (!shown) this.drop();
    }

    /** A button turns to glass while he is behind it. */
    clearView() {
      const G = this.game, r = G.canvas.getBoundingClientRect(), k = r.width / PBA.VIEW_W, p = G.world.player, x = r.left + (p.x - G.camera.px) * k, y = r.top + (p.y - 8 - G.camera.py) * k;
      for (const n of ['pad', 'force', 'jump']) this.parts[n].classList.toggle('over', this.off(n, x, y) < 12 * k);
    }

    /* ------------------------------ Full screen ----------------------------- */
    get full() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
    /** Opened from the home screen, it has the whole screen already. */
    get app() { return !!navigator.standalone || (root.matchMedia && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches && !this.full); }
    get able() { const d = document.documentElement; return !!((d.requestFullscreen && document.fullscreenEnabled !== false) || d.webkitRequestFullscreen); }
    toggle() {
      if (this.full) { this.want = false; (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      this.want = true;
      if (!navigator.userActivation || navigator.userActivation.isActive) this.enter(); // else as the finger lifts
    }
    enter() {
      const d = document.documentElement;
      this.want = false;
      const turn = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p) p.catch(() => {}); } catch (e) { /* not every phone lets a page turn it */ } };
      try {
        const p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen();
        if (p && p.then) p.then(turn, () => {}); else turn();
      } catch (e) { /* refused: carry on as before */ }
    }
  }
  PBA.Touch = Touch;
})(window);
