/* Ties everything together: fixed-step loop, camera, world effects, rendering
 * and the title / play / pause / complete screens. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, VIEW_W: VW, VIEW_H: VH, TILE: T, STEP } = PBA;
  const FEET_Y = 148; // screen row the camera keeps the ground on
  const REST_CAM_Y = 17 * T - FEET_Y;

  const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') + '.' + Math.floor((s % 1) * 10);
  PBA.clock = clock;
  const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

  const SWAY = new Set(['flower', 'tulip', 'tuft', 'hibiscus', 'duskflower', 'tuftdusk', 'snowtuft', 'seaweed', 'fern']);

  class Camera {
    constructor(level) { this.level = level; this.x = this.y = this.look = 0; this.shake = 0; }
    clampX(x) { return Math.max(0, Math.min(this.level.pxW - VW, x)); }
    clampY(y) { return Math.max(0, Math.min(this.level.pxH - VH, y)); }
    snap(p) {
      this.look = p.face * 30; this.floor = p.y;
      this.x = this.clampX(p.x + this.look - VW / 2); this.y = this.clampY(p.y - FEET_Y);
    }
    update(p, dt) {
      this.look += (p.face * (Math.abs(p.vx) > 20 ? 46 : 30) - this.look) * ease(2.6, dt);
      this.x = this.clampX(this.x + (p.x + this.look - VW / 2 - this.x) * ease(9, dt));
      // Vertical follow waits for a landing, so ordinary hops do not bob the view.
      if (p.grounded || p.y > this.floor) this.floor = p.y;
      else if (p.y < this.floor - 66) this.floor = p.y + 66;
      this.y = this.clampY(this.y + (this.floor - FEET_Y - this.y) * ease(p.y > this.floor - 1 && p.vy > 150 ? 11 : 5, dt));
      this.shake = Math.max(0, this.shake - dt);
    }
    get px() { return Math.round(this.clampX(this.x + (this.shake > 0 ? Math.sin(this.shake * 90) * this.shake * 9 : 0))); }
    get py() { return Math.round(this.clampY(this.y + (this.shake > 0 ? Math.cos(this.shake * 70) * this.shake * 6 : 0))); }
  }

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      canvas.width = VW; canvas.height = VH;
      this.g = canvas.getContext('2d', { alpha: false });
      this.g.imageSmoothingEnabled = false;
      this.sound = new PBA.Sound();
      this.input = new PBA.Input(canvas, () => this.sound.unlock());
      this.particles = new PBA.Particles();
      this.state = 'loading';
      this.t = 0;
      this.fade = null; // { dir, t, then }
      this.fx = { t: 0, heartPop: 0, honeyPop: 0, freeze: 0 };
      window.addEventListener('resize', () => this.resize());
      window.addEventListener('blur', () => this.autoPause());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.autoPause(); });
      this.resize();
    }

    /** Build everything a level needs. Runs behind the fade. */
    loadLevel(id) {
      const S = this.sprites;
      this.level = PBA.levels[id]();
      this.biome = PBA.BIOMES[this.level.biome];
      this.bg = PBA.buildBackground(this.level.biome);
      this.terrain = PBA.bakeTerrain(this.level, S.planks);
      this.curtains = this.level.secrets.map((s) => Object.assign({ s, alpha: 1 }, PBA.bakeCurtain(this.level, s, S.planks)));
      this.world = new PBA.World(this.level, (n, d) => this.onEvent(n, d));
      this.camera = new Camera(this.level);
      const order = { bigtree: 0, bigorange: 0, bigpine: 0, palm: 0, tree: 1, orange: 1, pine: 1, fence: 2, bush: 3, orangebush: 3, snowbush: 3, fern: 3 };
      this.decor = this.level.decor.slice().sort((a, b) => (order[a.kind] ?? 4) - (order[b.kind] ?? 4));
      if (this.biome.hang) this.hangRock();
      this.water = this.findWater();
    }
    /** Stalactites, icicles or crystals along the cave roof. */
    hangRock() {
      const L = this.level;
      for (let x = 1; x < L.w - 1; x++) {
        let y = 0;
        while (y < L.h && L.solid(x, y)) y++;
        if (y && y < L.h && L.solid(x - 1, y - 1) && !L.solid(x - 1, y) && L.solid(x + 1, y - 1) && !L.solid(x + 1, y) && PBA.hash(x, 77) > 0.72) this.decor.push({ kind: this.biome.hang, x: x * T + 8, y: y * T });
      }
    }
    /** Pools as rectangles of columns that share a surface and a bed. */
    findWater() {
      const L = this.level, W = PBA.TILES.WATER, out = [];
      for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) {
        if (L.get(x, y) !== W || L.get(x, y - 1) === W) continue;
        let h = 1;
        while (L.get(x, y + h) === W) h++;
        const prev = out.find((r) => r.x + r.w === x && r.y === y && r.h === h);
        if (prev) prev.w++; else out.push({ x, y, w: 1, h, top: !L.solid(x, y - 1) });
      }
      return out;
    }

    async start() {
      this.sprites = await PBA.loadAssets();
      this.logo = PBA.buildLogo();
      this.titleBg = PBA.buildBackground('woods');
      this.save = new PBA.Save();
      this.map = new PBA.WorldMap(this.sprites, this.save, this.sound);
      this.loadLevel(PBA.LEVEL_ORDER[0]);
      this.buildMenus();
      this.toTitle();
      this.fadeIn();
      let last = performance.now(), acc = 0;
      const frame = (now) => {
        requestAnimationFrame(frame);
        const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
        last = now;
        acc += dt;
        this.frame(dt);
        while (acc >= STEP) { acc -= STEP; this.step(STEP); }
        this.draw(dt);
      };
      requestAnimationFrame(frame);
    }

    /** Largest whole-pixel scale that fits, counted in device pixels. */
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const fit = Math.min((window.innerWidth * dpr) / VW, (window.innerHeight * dpr) / VH);
      const k = (fit >= 1 ? Math.floor(fit) : fit) / dpr;
      this.canvas.style.width = VW * k + 'px';
      this.canvas.style.height = VH * k + 'px';
    }

    /* ------------------------------ Screens ------------------------------- */
    buildMenus() {
      const s = this.sound, soundLabel = () => 'SOUND: ' + (s.settings.muted ? 'OFF' : 'ON');
      const volume = (label, key) => ({ label, value: () => s.settings[key], set: (v) => { s.settings[key] = v; s.settings.muted = false; s.apply(); } });
      this.menus = {
        title: new PBA.Menu([
          { label: 'PLAY', action: () => this.fadeTo(() => this.toMap(this.save.data.at)) },
          { label: 'CONTROLS', action: () => (this.state = 'controls') },
          { label: soundLabel, action: () => s.toggleMute() },
        ], VW / 2, 96),
        controls: new PBA.Menu([{ label: 'BACK', action: () => (this.state = 'title') }], VW / 2, 171),
        paused: new PBA.Menu([
          { label: 'RESUME', action: () => this.resume() },
          { label: 'RESTART LEVEL', action: () => this.fadeTo(() => this.play()) },
          { label: 'SOUND', action: () => (this.state = 'sound') },
          { label: 'WORLD MAP', action: () => this.fadeTo(() => this.toMap(this.map.at)) },
        ], VW / 2, 84, { w: 140, gap: 15 }),
        sound: new PBA.Menu([
          volume('MUSIC', 'music'), volume('EFFECTS', 'sfx'),
          { label: soundLabel, action: () => s.toggleMute() },
          { label: 'BACK', action: () => (this.state = 'paused') },
        ], VW / 2, 84, { w: 140, gap: 15 }),
        complete: new PBA.Menu([
          { label: 'CONTINUE', action: () => this.fadeTo(() => this.toMap(this.map.at, this.fresh)) },
          { label: 'PLAY AGAIN', action: () => this.fadeTo(() => this.play()) },
        ], VW / 2, 161, { w: 140 }),
      };
    }
    toTitle() {
      this.state = 'title';
      this.menus.title.index = 0;
      this.particles.clear();
      this.sound.setDuck(0.8);
      this.sound.startMusic('woods');
    }
    toMap(i, fresh) {
      this.state = 'map';
      this.map.enter(i, fresh);
      this.input.clear();
      this.sound.setDuck(1);
      this.sound.startMusic('map');
    }
    play() {
      this.world.reset();
      this.particles.clear();
      this.camera.snap(this.world.player);
      this.curtains.forEach((c) => (c.alpha = 1));
      this.fx.freeze = 0;
      this.introT = 0;
      this.state = 'play';
      this.input.clear();
      this.sound.setDuck(1);
      this.sound.startMusic(this.level.boss ? 'boss' : this.biome.song);
    }
    pause() {
      this.state = 'paused';
      this.menus.paused.index = 0;
      this.input.clear();
      this.sound.setDuck(0.35);
    }
    resume() { this.state = 'play'; this.input.clear(); this.sound.setDuck(1); }
    autoPause() { if (this.state === 'play' && !this.fade && !this.world.finished) this.pause(); }

    /** Fade out, run `then` while the screen is dark, fade back in. */
    fadeTo(then) { if (!this.fade || this.fade.dir < 0) this.fade = { dir: 1, t: 0, then }; }
    fadeIn() { this.fade = { dir: -1, t: 0 }; }

    /* ------------------------------- Update ------------------------------- */
    /** Once per displayed frame: menus, hotkeys and transitions. */
    frame(dt) {
      this.t += dt;
      const input = this.input;
      const busy = this.fade && this.fade.dir > 0;
      if (this.fade) {
        this.fade.t += dt / 0.28;
        if (this.fade.t >= 1) {
          if (this.fade.dir > 0) { this.fade.then(); this.fadeIn(); } else this.fade = null;
        }
      }
      if (input.queue.includes('mute')) this.sound.toggleMute();
      if (!busy) {
        const esc = input.queue.includes('escape');
        if (this.state === 'play') {
          if (esc && !this.world.finished) this.pause();
          else if (input.queue.includes('restart') && !this.world.finished) this.fadeTo(() => this.play());
        } else if (esc && this.state === 'paused') this.resume();
        else if (esc && this.state === 'sound') this.state = 'paused';
        else if (esc && this.state === 'controls') this.state = 'title';
        else if (this.state === 'map') {
          if (input.queue.includes('unlock')) { this.save.unlockAll(); this.sound.play('unlock'); }
          const go = this.map.update(dt, input);
          if (go === 'play') this.fadeTo(() => { this.loadLevel(this.map.id); this.play(); });
          else if (go === 'title') this.fadeTo(() => this.toTitle());
        } else if (input.queue.includes('restart') && (this.state === 'paused' || this.state === 'complete')) this.fadeTo(() => this.play());
        else if (this.menus[this.state]) this.menus[this.state].handle(input, this.sound);
      }
      input.queue.length = 0;
      input.pointer.moved = input.pointer.clicked = false;
      this.canvas.style.cursor = this.state === 'play' ? 'none' : 'default';
    }

    /** One fixed simulation step. */
    step(dt) {
      const fx = this.fx, w = this.world;
      fx.t += dt;
      fx.heartPop = Math.max(0, fx.heartPop - dt);
      fx.honeyPop = Math.max(0, fx.honeyPop - dt);
      if (this.state === 'title' || this.state === 'controls' || this.state === 'complete') {
        this.particles.update(dt);
        return;
      }
      if (this.state !== 'play') return;
      if (fx.freeze > 0) { fx.freeze -= dt; return; } // hit-stop
      this.introT += dt;
      const dark = this.fade && this.fade.dir > 0;
      const sample = this.input.sample();
      w.step(dt, dark ? {} : sample);
      const p = w.player;
      if (p.state !== 'dead') this.camera.update(p, dt);
      else {
        this.camera.shake = Math.max(0, this.camera.shake - dt);
        if (p.stateT > (p.deathKind === 'pit' ? 0.15 : 0.6) && !this.fade) this.fadeTo(() => { w.respawn(); this.camera.snap(p); });
      }
      for (const c of this.curtains) {
        const s = c.s, inside = p.x > s.x && p.x < s.x + s.w && p.y > s.y && p.y <= s.y + s.h;
        c.alpha = Math.max(0, Math.min(1, c.alpha + (inside ? -5 : 3) * dt));
      }
      if (p.state === 'win') {
        if (p.stateT > 0.3 && p.stateT < 2.8 && Math.random() < dt * 34) this.particles.petal(p.x + (Math.random() - 0.5) * 120, p.y - 20 - Math.random() * 40);
        if (p.stateT > 3.6 && !this.fade) this.fadeTo(() => { this.state = 'complete'; this.particles.clear(); this.menus.complete.index = 0; });
      }
      this.weather(dt);
      if (p.wet && Math.random() < dt * 5) this.particles.bubble(p.x, p.y - 10);
      if (w.boss && w.boss.dead && w.boss.deadT < 1.5 && Math.random() < dt * 22) this.particles.burst(w.boss.x + (Math.random() - 0.5) * 34, w.boss.y - Math.random() * 30, 7, 80, [PAL.r, PAL.Y, PAL.O]);
      this.particles.update(dt);
    }

    weather(dt) {
      const c = this.camera, P = this.particles, kind = this.biome.weather;
      const at = (rate, f) => { if (Math.random() < dt * rate) f(c.x + Math.random() * (VW + 60), c.y); };
      if (kind === 'leaf') at(0.7, (x, y) => P.leaf(x, y + 40 + Math.random() * 60));
      else if (kind === 'ember') at(1.3, (x, y) => P.leaf(x, y + 30 + Math.random() * 60, [PAL.G, PAL.A, '#bb3448']));
      else if (kind === 'snow') at(11, (x, y) => P.snow(x, y - 4));
      else if (kind === 'spark') at(3, (x, y) => P.sparkle(x, y + Math.random() * VH, 1));
      else if (kind === 'dust') at(1.5, (x, y) => P.mote(x, y + Math.random() * VH));
    }

    /** Store the result as soon as the level is won. */
    recordWin() {
      const w = this.world;
      this.fresh = this.save.record(this.level.id, { honey: w.collected, total: w.drops.length, pot: w.secretFound, time: w.time });
    }

    onEvent(name, d) {
      const P = this.particles, S = this.sound;
      switch (name) {
        case 'jump': S.play('jump'); P.dust(d.x, d.y, 4, 26); break;
        case 'doubleJump': S.play('doubleJump'); P.ring(d.x, d.y); break;
        case 'land': if (d.speed > 90) { S.play('land'); P.dust(d.x - 4, d.y, 3, 12, -1); P.dust(d.x + 4, d.y, 3, 12, 1); } break;
        case 'footstep': S.play('step'); P.dust(d.x - d.face * 4, d.y, 1, 6, -d.face); break;
        case 'stomp': {
          const col = { slime: [PAL.A, PAL.E, PAL.B], mushroom: [PAL.R, PAL.r, PAL.C], bee: [PAL.Y, PAL.W, PAL.f] }[d.type] || [PAL.r, PAL.C, PAL.Y];
          S.play('stomp'); P.burst(d.x, d.y - 6, 12, 90, col); P.sparkle(d.x, d.y - 8, 3);
          this.fx.freeze = 0.045; break;
        }
        case 'drop': S.play('drop'); P.sparkle(d.x, d.y, 4); P.text(d.x, d.y - 12, '+1'); this.fx.honeyPop = 0.1; break;
        case 'pot': S.play('pot'); P.sparkle(d.x, d.y - 8, 14); P.burst(d.x, d.y - 8, 18, 110, [PAL.Y, PAL.H, PAL.O]); P.text(d.x, d.y - 26, 'SECRET FOUND!'); break;
        case 'hurt': S.play('hurt'); this.camera.shake = 0.28; this.fx.heartPop = 0.4; this.fx.freeze = 0.06; P.burst(d.x, d.y, 8, 80, [PAL.r, PAL.P, PAL.R]); break;
        case 'die': S.play('die'); this.camera.shake = 0.3; this.fx.heartPop = 0.4; break;
        case 'checkpoint': S.play('checkpoint'); this.fx.heartPop = 0.3; P.sparkle(d.x + 6, d.y - 30, 10); P.text(d.x, d.y - 52, 'CHECKPOINT!'); break;
        case 'heart': S.play('heart'); this.fx.heartPop = 0.3; P.sparkle(d.x, d.y, 6); break;
        case 'spring': S.play('spring'); P.dust(d.x, d.y - 6, 5, 30); break;
        case 'splash': if (Math.abs(d.x - this.camera.x - VW / 2) < VW * 0.7) { S.play('splash'); P.splash(d.x, d.y); } break;
        case 'stroke': S.play('stroke'); for (let i = 0; i < 4; i++) P.bubble(d.x, d.y); break;
        case 'crumble': S.play('crumble'); P.dust(d.x + 8, d.y + 10, 3, 14); P.dust(d.x + 24, d.y + 10, 3, 14); break;
        case 'shoot': if (Math.abs(d.x - this.world.player.x) < VW * 0.6) S.play('shoot'); break;
        case 'splat': if (Math.abs(d.x - this.world.player.x) < VW * 0.6) { S.play('splat'); P.burst(d.x, d.y, 6, 60, { snowball: [PAL.r, PAL.W], icicle: [PAL.W, PAL.x], coconut: [PAL.D, PAL.C], acorn: [PAL.D, PAL.k] }[d.kind] || [PAL.r]); } break;
        case 'flutter': S.play('flutter'); break;
        case 'clang': S.play('clang'); P.sparkle(d.x, d.y, 4); break;
        case 'quake': S.play('quake'); this.camera.shake = d.big ? 0.3 : 0.14; P.dust(d.x - 14, d.y, 5, 24, -1); P.dust(d.x + 14, d.y, 5, 24, 1); break;
        case 'bossHit': S.play('bossHit'); this.fx.freeze = 0.09; this.camera.shake = 0.2; P.burst(d.x, d.y - d.h, 16, 130, [PAL.r, PAL.Y, PAL.H]); break;
        case 'bossDie': S.play('bossDie'); S.setDuck(0.15); this.fx.freeze = 0.16; this.camera.shake = 0.5; P.burst(d.x, d.y - d.h / 2, 26, 160, [PAL.r, PAL.Y, PAL.O]); break;
        case 'goal': this.recordWin(); S.play('win'); S.setDuck(0.25); P.sparkle(d.x, d.y - 16, 12); break;
      }
    }

    /* ------------------------------ Rendering ----------------------------- */
    draw(dt) {
      const g = this.g;
      if (this.state === 'title' || this.state === 'controls') this.drawTitle(dt);
      else if (this.state === 'complete') this.drawComplete(dt);
      else if (this.state === 'map') this.map.draw(g);
      else {
        this.drawWorld();
        PBA.drawHud(g, this.sprites, this.world, this.fx);
        if (this.world.boss) this.drawBossBar(this.world.boss);
        if (this.introT < 2.6 && this.state === 'play') this.drawIntro();
        if (this.state === 'paused' || this.state === 'sound') {
          PBA.drawFade(g, 0.5);
          PBA.panel(g, VW / 2 - 78, 50, 156, 104);
          PBA.text(g, this.state === 'paused' ? 'PAUSED' : 'SOUND', VW / 2, 63, { color: PAL.r, outline: PAL.f, align: 'center' });
          this.menus[this.state].draw(g, dt);
        }
      }
      if (this.fade) PBA.drawFade(g, this.fade.dir > 0 ? this.fade.t : 1 - this.fade.t);
    }

    drawIntro() {
      const t = this.introT, y = Math.round(t < 0.35 ? -20 + (t / 0.35) * 58 : t > 2.25 ? 38 - ((t - 2.25) / 0.35) * 58 : 38);
      const boss = this.level.boss && PBA.BOSSES[this.level.boss.type].name, label = boss || this.level.name, w = Math.max(132, PBA.measure(label) + 30);
      PBA.panel(this.g, (VW - w) >> 1, y, w, 22);
      PBA.text(this.g, label, VW / 2, y + 9, { color: boss ? PAL.P : PAL.r, outline: PAL.f, align: 'center' });
    }

    drawBossBar(b) {
      const g = this.g, w = b.maxHp * 14 + 5, x = (VW - w) >> 1, y = VH - 17;
      g.fillStyle = PAL.f; g.fillRect(x, y, w, 11);
      for (let i = 0; i < b.maxHp; i++) {
        const lost = i >= b.hp, flash = i === b.hp && b.safe > 0.6 && Math.floor(b.t * 16) & 1;
        g.fillStyle = flash ? PAL.r : lost ? PAL.M : PAL.R; g.fillRect(x + 3 + i * 14, y + 2, 13, 7);
        if (!lost) { g.fillStyle = PAL.P; g.fillRect(x + 3 + i * 14, y + 2, 13, 2); }
      }
    }

    decorItem(d, cx, cy, t) {
      const g = this.g, S = this.sprites, x = d.x - cx, y = d.y - cy;
      const wind = Math.sin(t * 1.3 + d.x * 0.013);
      if (S[d.kind + 'Trunk']) {
        PBA.drawSprite(g, S[d.kind + 'Trunk'], 0, x, y);
        PBA.drawSprite(g, S[d.kind], 0, x + Math.round(wind * 0.8), y);
      } else if (d.kind === 'butterfly') {
        const bx = x + Math.sin(t * 0.7 + d.x) * 22, by = y + Math.sin(t * 1.9 + d.x) * 7;
        PBA.drawSprite(g, S.butterfly, PBA.frameAt(S.butterfly, 'idle', t + d.x), bx, by, Math.cos(t * 0.7 + d.x) < 0);
      } else if (SWAY.has(d.kind)) {
        // The top half leans a pixel in the breeze; the stem stays planted.
        const s = S[d.kind], half = s.fh >> 1, l = Math.round(x) - s.ax, top = Math.round(y) - s.fh + 1;
        g.drawImage(s.img, 0, half, s.fw, s.fh - half, l, top + half, s.fw, s.fh - half);
        g.drawImage(s.img, 0, 0, s.fw, half, l + Math.round(Math.sin(t * 2.1 + d.x * 0.2) * 0.7), top, s.fw, half);
      } else PBA.drawSprite(g, S[d.kind], 0, x, y + (S[d.kind].ay > 2 ? 1 : 0));
    }

    drawWorld() {
      const g = this.g, S = this.sprites, w = this.world, L = this.level, p = w.player;
      const cx = this.camera.px, cy = this.camera.py, t = this.fx.t;
      const near = (x, m = 40) => x > cx - m && x < cx + VW + m;
      PBA.drawBackground(g, this.bg, cx, cy - REST_CAM_Y, t);

      this.drawWaterBack(cx, cy);
      for (const d of this.decor) if (d.kind !== 'caverock' && near(d.x)) this.decorItem(d, cx, cy, t);
      for (const h of L.hints) if (near(h.x)) PBA.drawSprite(g, S.sign, 0, h.x - cx, h.y - cy + 1);
      if (L.goal && near(L.goal.x)) PBA.drawSprite(g, S.goal, 0, L.goal.x - cx, L.goal.y - cy + 1);
      for (const c of w.checkpoints) if (near(c.x)) this.drawCheckpoint(c, cx, cy, t);

      for (const c of this.terrain) if (c.x < cx + VW && c.x + c.img.width > cx) g.drawImage(c.img, c.x - cx, -cy);
      for (const d of L.decor) if (d.kind === 'caverock' && near(d.x)) this.decorItem(d, cx, cy, t);
      for (const pl of w.platforms) if (near(pl.x, 60)) {
        if (!pl.crumble) PBA.drawSprite(g, S.platform, 0, pl.x - cx, pl.y - cy);
        else if (!pl.gone) PBA.drawSprite(g, S.crumble, 0, pl.x - cx + (pl.c ? Math.round(Math.sin(t * 60)) : 0), pl.y - cy);
        else if (pl.c < 1.1) PBA.drawSprite(g, S.crumble, 0, pl.x - cx, pl.y - cy + 500 * (pl.c - 0.6) * (pl.c - 0.6) * 2);
      }
      for (const sp of w.springs) if (near(sp.x)) PBA.drawSprite(g, S.spring, sp.t < 0.06 ? 1 : sp.t < 0.22 ? 2 : 0, sp.x - cx, sp.y - cy + 1);
      for (const h of w.hearts) if (!h.got && near(h.x)) g.drawImage(S.heart.img, Math.round(h.x - cx) - 6, Math.round(h.y - cy - 7 + Math.sin(t * 3) * 1.5));
      if (L.peppermint) this.drawPeppermint(L.peppermint, cx, cy, t)

      w.drops.forEach((d, i) => {
        if (d.got || !near(d.x)) return;
        PBA.drawSprite(g, S.honey, PBA.frameAt(S.honey, 'idle', t + i * 0.12), d.x - cx, d.y - cy + Math.sin(t * 3 + i * 0.6) * 1.6);
      });
      for (const d of w.pots) if (!d.got) {
        PBA.drawSprite(g, S.pot, 0, d.x - cx, d.y - cy + Math.round(Math.sin(t * 2.4)) - 1);
        if (Math.floor(t * 3) % 4 === 0) { g.fillStyle = PAL.r; g.fillRect(d.x - cx - 6 + (Math.floor(t * 3) % 11), d.y - cy - 13, 1, 1); }
      }
      for (const e of w.enemies) if (near(e.x)) this.drawEnemy(e, cx, cy);
      if (w.boss) this.drawBoss(w.boss, cx, cy, t);
      for (const s of w.projectiles) this.drawShot(s, cx, cy, t);
      if (p.state !== 'dead') this.drawPlayer(p, cx, cy, t);
      this.drawWaterFront(cx, cy, t);
      this.drawBrambles(cx, cy, t);
      for (const c of this.curtains) if (c.alpha > 0 && c.s.x < cx + VW && c.s.x + c.img.width > cx) {
        g.globalAlpha = Math.ceil(c.alpha * 4) / 4;
        g.drawImage(c.img, c.s.x - cx, c.y - cy);
        g.globalAlpha = 1;
      }
      this.particles.draw(g, cx, cy);
      for (const h of L.hints) if (Math.abs(p.x - h.x) < 46) this.drawHint(h, cx, cy, t);
      if (p.state === 'dead') this.drawPlayer(p, cx, cy, t); // in front of everything
      if (p.state === 'win' && !L.finale && p.stateT > 1.1) PBA.drawSprite(g, S.bubble, 0, p.x - cx + 8, p.y - cy - 17 + Math.round(Math.sin(t * 3)));
      else if (p.state === 'play' && p.idleT > 7 && p.idleT % 9 < 4) PBA.drawSprite(g, S.bubble, 0, p.x - cx + 8, p.y - cy - 17 + Math.round(Math.sin(t * 3)));
    }

    drawPlayer(p, cx, cy, t) {
      if (p.invuln > 0 && p.lock <= 0 && Math.floor(t * 16) % 2 === 0) return;
      let anim = p.anim, at = p.animT;
      if (anim === 'idle' && p.idleT > 3.2 && p.idleT % 9 > 3.2 && p.idleT % 9 < 4.6) anim = 'wave';
      if (anim === 'idle') at = p.idleT;
      const S = this.sprites.bear, frame = PBA.frameAt(S, anim, at);
      PBA.drawSprite(this.g, S, frame, p.x - cx, p.y - cy, p.face < 0, p.squash);
    }

    drawEnemy(e, cx, cy) {
      const g = this.g, S = this.sprites[e.type], x = e.x - cx, y = e.y - cy;
      if (!e.dead) {
        PBA.drawSprite(g, S, PBA.frameAt(S, e.mode && S.anims['m' + e.mode] ? 'm' + e.mode : 'walk', e.t), x, y, e.dir < 0);
      } else if (PBA.ENEMIES[e.type].flying) { // tumbles out of the air
        if (e.deadT > 1.2) return;
        g.save();
        g.translate(Math.round(x), Math.round(y - 30 * e.deadT + 320 * e.deadT * e.deadT));
        g.scale(e.dir < 0 ? -1 : 1, -1);
        g.drawImage(S.img, (S.anims.squashed || S.anims.walk).frames[0] * S.fw, 0, S.fw, S.fh, -S.ax, -S.ay, S.fw, S.fh);
        g.restore();
      } else if (e.deadT < 0.45 && (e.deadT < 0.28 || Math.floor(e.deadT * 30) % 2)) {
        if (S.anims.squashed) PBA.drawSprite(g, S, S.anims.squashed.frames[0], x, y, e.dir < 0);
        else { const h = Math.round(S.fh * 0.4), wide = S.fw + 4; g.drawImage(S.img, 0, 0, S.fw, S.fh, Math.round(x) - (wide >> 1), Math.round(y) - h + 1, wide, h); }
      }
    }

    drawCheckpoint(c, cx, cy, t) {
      const g = this.g, x = Math.round(c.x - cx), y = Math.round(c.y - cy), S = this.sprites.flag;
      g.fillStyle = PAL.f; g.fillRect(x - 2, y - 43, 4, 44); g.fillRect(x - 5, y - 3, 10, 4); g.fillRect(x - 3, y - 46, 6, 5);
      g.fillStyle = PAL.p; g.fillRect(x - 1, y - 42, 1, 40); g.fillStyle = PAL.v; g.fillRect(x, y - 42, 1, 40);
      g.fillStyle = PAL.c; g.fillRect(x - 4, y - 2, 8, 2);
      g.fillStyle = c.active ? PAL.Y : PAL.l; g.fillRect(x - 2, y - 45, 4, 3);
      // The pennant rests at the foot of the pole, then races up and overshoots.
      const u = c.active ? Math.min(1, c.t / 0.4) : 0;
      const lift = u * 24 + (c.active && c.t < 0.7 ? Math.sin(u * Math.PI) * 4 : 0);
      const frame = c.active ? PBA.frameAt(S, 'idle', t * (c.t < 1 ? 2 : 1)) : 0;
      PBA.drawSprite(g, S, frame, x + 1, y - 11 - lift);
    }

    /** Peppermint, iced in until the Yeti is beaten. */
    drawPeppermint(at, cx, cy, t) {
      const g = this.g, S = this.sprites, b = this.world.boss, free = b && b.dead && b.deadT > 1, x = at.x - cx, y = at.y - cy;
      PBA.drawSprite(g, S.peppermint, PBA.frameAt(S.peppermint, free ? 'cheer' : 'idle', t), x, y, true);
      if (free) { if (Math.random() < 0.06) this.particles.heart(at.x - 4, at.y - 20); return; }
      const l = Math.round(x) - 13, top = Math.round(y) - 25;
      g.globalAlpha = 0.45; g.fillStyle = PAL.x; g.fillRect(l, top, 26, 25); g.globalAlpha = 1;
      g.fillStyle = PAL.f; g.fillRect(l, top - 1, 26, 1); g.fillRect(l - 1, top, 1, 25); g.fillRect(l + 26, top, 1, 25);
      g.fillStyle = PAL.r; g.fillRect(l + 2, top + 2, 2, 8); g.fillRect(l + 5, top + 2, 1, 4); g.fillRect(l + 20, top + 15, 2, 6);
    }

    drawBoss(b, cx, cy, t) {
      const g = this.g, S = this.sprites[b.type], x = b.x - cx + (b.mode === 'wind' ? Math.round(Math.sin(t * 50)) : 0), y = b.y - cy;
      if (b.dead) {
        if (b.deadT < 1.5 && Math.floor(b.deadT * 20) & 1) PBA.drawSprite(g, S, PBA.frameAt(S, 'hurt', 0), x, y + Math.round(b.deadT * 6), b.dir > 0);
        return;
      }
      if (b.safe > 0 && Math.floor(t * 18) & 1) return;
      const anim = b.safe > 0.7 ? 'hurt' : S.anims[b.mode] ? b.mode : 'intro';
      PBA.drawSprite(g, S, PBA.frameAt(S, anim, b.t), x, y + 1, b.type === 'yeti' ? b.dir < 0 : b.type !== 'king' && b.dir < 0);
      if (b.mode === 'dizzy' || b.mode === 'tired' || b.mode === 'rest') for (let i = 0; i < 3; i++) { // stars: now is the time
        const a = t * 4 + (i * Math.PI * 2) / 3, sx = Math.round(x + Math.cos(a) * 15), sy = Math.round(y - b.h - 10 + Math.sin(a) * 4);
        g.fillStyle = PAL.Y; g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3);
      }
    }

    drawShot(s, cx, cy, t) {
      const g = this.g, S = this.sprites[s.kind], x = Math.round(s.x - cx), y = Math.round(s.y - cy);
      const shake = s.delay > 0 ? Math.round(Math.sin(t * 50)) : 0;
      if (s.kind === 'coconut' || s.kind === 'snowball') { // tumble in quarter turns
        g.save(); g.translate(x, y); g.rotate((Math.floor(s.t * 9) % 4) * Math.PI / 2); g.drawImage(S.img, -4, -4); g.restore();
      } else PBA.drawSprite(g, S, 0, x + shake, y);
    }

    drawWaterBack(cx, cy) {
      const g = this.g, icy = this.biome.slippery || this.level.biome === 'icecave' || this.level.biome === 'aurora', gem = this.level.biome === 'crystal';
      const tones = gem ? ['#2f4f96', '#263f80', '#1f336a'] : icy ? ['#4f9ccc', '#3f86b8', '#336f9f'] : ['#2fa3d0', '#2589ba', '#1d6f9f'];
      for (const r of this.water) {
        const x = r.x * T - cx, y = r.y * T - cy, w = r.w * T;
        if (x > VW || x + w < 0) continue;
        for (let k = 0; k < r.h; k++) { g.fillStyle = tones[Math.min(2, k >> 1)]; g.fillRect(x, y + k * T, w, T); }
        g.fillStyle = tones[0]; // light shafts
        for (let sx = -((cx * 0.2) % 46); sx < w; sx += 46) for (let k = 0; k < r.h * T - 20; k += 2) { const px = Math.round(x + sx + k * 0.4); if (px >= x && px < x + w - 7) g.fillRect(px, y + k, 7 - (k >> 4), 1); }
      }
    }
    drawWaterFront(cx, cy, t) {
      const g = this.g;
      for (const r of this.water) {
        const x = r.x * T - cx, y = r.y * T - cy, w = r.w * T;
        if (x > VW || x + w < 0) continue;
        g.globalAlpha = 0.26; g.fillStyle = '#5fd0f0'; g.fillRect(x, y + 3, w, r.h * T - 3); g.globalAlpha = 1;
        if (!r.top) continue;
        for (let sx = Math.max(0, x); sx < Math.min(VW, x + w); sx++) {
          const h = Math.round(Math.sin((sx + cx) * 0.16 + t * 2.4) * 1.2 + Math.sin((sx + cx) * 0.07 - t * 1.6));
          g.fillStyle = '#f2fdff'; g.fillRect(sx, y + 2 + h, 1, 1);
          g.fillStyle = '#8fe2f2'; g.fillRect(sx, y + 3 + h, 1, 2);
        }
      }
    }

    /** Thorny shade along the bottom of every pit: pretty, and clearly unsafe. */
    drawBrambles(cx, cy, t) {
      const g = this.g, L = this.level, base = L.pxH - cy;
      if (base - 26 > VH) return;
      for (let sx = 0; sx < VW; sx++) {
        const wx = sx + cx, tx = Math.floor(wx / T);
        if (L.solid(tx, L.h - 1)) continue;
        const sway = Math.round(Math.sin(t * 1.4 + wx * 0.05) * 1);
        const h = 13 + [0, 2, 5, 9, 5, 2, 1, 0][(wx + (wx >> 5)) & 7] + Math.round(Math.sin(wx * 0.13) * 3) + sway;
        const [edge, tip, deep] = this.biome.brambles;
        g.fillStyle = edge; g.fillRect(sx, base - h - 1, 1, 1);
        g.fillStyle = tip; g.fillRect(sx, base - h, 1, 3);
        g.fillStyle = deep; g.fillRect(sx, base - h + 3, 1, h);
      }
    }

    drawHint(h, cx, cy, t) {
      const g = this.g, beat = Math.floor(t * 2.4) % 2 === 0;
      const layout = { move: [['<', beat], ['>', !beat]], jump: [['SPACE', beat]], double: [['SPACE', beat], 'X2'], swim: [['SPACE', beat], 'SWIM UP'], ice: ['SLIPPERY!'], spiky: ['DO NOT BOP!'], stomp: null }[h.kind];
      const x0 = Math.round(h.x - cx), y = Math.round(h.y - cy - 40);
      if (!layout) { // stomp: a tiny picture instead of words
        this.board(x0 - 24, y - 12, 48, 34);
        PBA.drawSprite(g, this.sprites.bear, PBA.frameAt(this.sprites.bear, 'fall', 0), x0, y + (beat ? 3 : 7), false);
        PBA.drawSprite(g, this.sprites.slime, beat ? 0 : 2, x0, y + 20);
        return;
      }
      const width = layout.reduce((n, k) => n + (typeof k === 'string' ? PBA.measure(k) : Math.max(11, PBA.measure(k[0]) + 6)) + 3, -3);
      this.board(x0 - (width >> 1) - 5, y - 2, width + 10, 22);
      let x = x0 - (width >> 1);
      for (const k of layout) {
        if (typeof k === 'string') { PBA.text(g, k, x, y + 5, { color: PAL.k }); x += PBA.measure(k) + 3; } else x += PBA.keycap(g, x, y + 2, k[0], k[1]) + 3;
      }
    }
    board(x, y, w, h) { // parchment note above a sign
      const g = this.g, r = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(a, b, c, d); };
      r(x + 1, y, w - 2, h, PAL.f); r(x, y + 1, w, h - 2, PAL.f); r(x + 1, y + 1, w - 2, h - 2, PAL.C); r(x + 1, y + h - 3, w - 2, 2, PAL.c);
      r(x + (w >> 1) - 2, y + h, 5, 1, PAL.f); r(x + (w >> 1) - 1, y + h - 1, 3, 1, PAL.c); r(x + (w >> 1) - 1, y + h + 1, 3, 1, PAL.f);
    }

    /** Shared stage for the title and complete screens: a strip of the woods. */
    drawStage(scroll, groundY) {
      const g = this.g, S = this.sprites, t = this.t;
      PBA.drawBackground(g, this.titleBg, scroll, 0, t);
      const items = [['bigtree', 30], ['tree', 66], ['bush', 92], ['flower', 116], ['tuft', 140], ['tulip', 262], ['bush', 286], ['tree', 322], ['bigtree', 356], ['flower', 300], ['toadstool', 82], ['tuft', 240]];
      for (const [kind, x] of items) this.decorItem({ kind, x, y: groundY }, 0, 0, t);
      if (!this.stageGround) {
        const L = new PBA.Level({ id: 'stage', w: VW / T, h: 5 });
        L.tiles.fill(PBA.TILES.SOLID);
        this.stageGround = PBA.bakeTerrain(Object.assign(L, { get: (tx, ty) => (ty < 0 ? 0 : 1) }), S.planks)[0].img;
      }
      g.drawImage(this.stageGround, 0, groundY);
      this.particles.draw(g, 0, 0);
    }

    drawTitle(dt) {
      const g = this.g, S = this.sprites, t = this.t, gy = 176;
      if (Math.random() < dt * 1.2) this.particles.leaf(Math.random() * VW, 50 + Math.random() * 60);
      this.drawStage(t * 9, gy);
      // The pair face each other, as on the original's artwork.
      const cycle = t % 9, anim = cycle > 6 && cycle < 7.6 ? 'wave' : 'idle';
      PBA.drawSprite(g, S.bear, PBA.frameAt(S.bear, anim, cycle), 168, gy);
      const c2 = (t + 1.7) % 9, reply = c2 > 0.2 && c2 < 1.6 ? 'wave' : 'idle';
      PBA.drawSprite(g, S.peppermint, PBA.frameAt(S.peppermint, reply, c2 + 0.5), 216, gy, true);
      if (cycle > 6.4) { // a small heart drifts up between them
        const u = (cycle - 6.4) / 2.6;
        PBA.grid(['P.P', 'PPP', '.P.']).paint(g, Math.round(190 + Math.sin(u * 9) * 3), Math.round(gy - 14 - u * 20));
      }
      if (this.state === 'title') {
        g.drawImage(this.logo, (VW - this.logo.width) >> 1, 14 + Math.round(Math.sin(t * 1.6)));
        PBA.panel(g, VW / 2 - 58, 84, 116, 56);
        this.menus.title.draw(g, dt);
        PBA.text(g, 'DEMO VERSION', VW - 6, VH - 12, { color: PAL.C, outline: PAL.f, align: 'right' });
      } else {
        PBA.panel(g, VW / 2 - 104, 24, 208, 162);
        PBA.text(g, 'CONTROLS', VW / 2, 37, { color: PAL.r, outline: PAL.f, align: 'center' });
        const rows = [[['A', 'D', '<', '>'], 'MOVE'], [['W', '^', 'SPACE'], 'JUMP'], [['ESC'], 'PAUSE'], [['R'], 'RESTART LEVEL'], [['M'], 'SOUND ON/OFF']];
        rows.forEach(([keys, label], i) => {
          let x = VW / 2 - 90;
          const y = 53 + i * 17;
          for (const k of keys) x += PBA.keycap(g, x, y, k) + 3;
          PBA.text(g, label, VW / 2 + 2, y + 3, { color: PAL.C, outline: PAL.f });
        });
        PBA.text(g, 'JUMP AGAIN IN THE AIR TO DOUBLE JUMP', VW / 2, 143, { color: PAL.H, outline: PAL.f, align: 'center' });
        PBA.text(g, 'LAND ON ENEMIES TO BOP THEM', VW / 2, 155, { color: PAL.H, outline: PAL.f, align: 'center' });
        this.menus.controls.draw(g, dt);
      }
    }

    drawComplete(dt) {
      const g = this.g, S = this.sprites, t = this.t, w = this.world, gy = 196;
      if (Math.random() < dt * 14) this.particles.petal(Math.random() * VW, 60 + Math.random() * 40);
      this.drawStage(400, gy);
      PBA.panel(g, VW / 2 - 92, 14, 184, 178);
      PBA.text(g, 'LEVEL COMPLETE!', VW / 2, 29, { color: PAL.Y, outline: PAL.f, align: 'center' });
      const finale = this.level.finale;
      PBA.drawSprite(g, S.bear, PBA.frameAt(S.bear, 'cheer', t), VW / 2 - (finale ? 12 : 0), 66);
      if (finale) {
        PBA.drawSprite(g, S.peppermint, PBA.frameAt(S.peppermint, 'cheer', t + 0.2), VW / 2 + 12, 66, true);
        PBA.grid(['P.P', 'PPP', '.P.']).paint(g, VW / 2 - 1, 42 + Math.round(Math.sin(t * 3)));
      }
      g.fillStyle = PAL.f; g.fillRect(VW / 2 - 16, 66, 32, 1);
      const line = (y, icon, label, value, color) => {
        if (icon) PBA.drawSprite(g, S[icon], 0, VW / 2 - (icon === 'heart' ? 76 : 70), y + (icon === 'pot' ? 11 : icon === 'heart' ? -2 : 4));
        PBA.text(g, label, VW / 2 - 56, y, { color: PAL.C, outline: PAL.f });
        PBA.text(g, value, VW / 2 + 76, y, { color, outline: PAL.f, align: 'right' });
      };
      const all = w.collected === w.drops.length;
      line(80, 'honey', 'HONEY', w.collected + '/' + w.drops.length, all ? PAL.Y : PAL.r);
      if (w.boss) line(99, 'heart', 'BOSS', 'BEATEN!', PAL.Y);
      else line(99, 'pot', 'SECRET', w.secretFound ? 'FOUND!' : 'NOT FOUND', w.secretFound ? PAL.Y : PAL.l);
      line(118, null, 'TIME', clock(w.time), PAL.r);
      PBA.text(g, finale ? 'YOU FOUND PEPPERMINT! THE END' : 'PEPPERMINT IS STILL OUT THERE...', VW / 2, 139, { color: PAL.P, outline: PAL.f, align: 'center' });
      this.menus.complete.draw(g, dt);
    }
  }
  PBA.Game = Game;
})(window);
