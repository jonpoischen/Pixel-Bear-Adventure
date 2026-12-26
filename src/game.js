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

  // How far the top of each plant leans in the wind, in pixels. Trees with a
  // trunk of their own move only their crown.
  const FLAME = { torch: [9, 26], candle: [9, 17] }; // height of the flame, reach of its light
  const SWAY = { flower: 1, tulip: 1, tuft: 1, hibiscus: 1, duskflower: 1, tuftdusk: 1, snowtuft: 1, seaweed: 1.6, fern: 1.3, gravetuft: 1, sandtuft: 1, spaceflower: 1.2, coral: 0.8,
    palm: 3, pine: 2, bigpine: 2.6, deadtree: 1.6, bush: 1, orangebush: 1, snowbush: 0.8, drybush: 1.2, cactus: 0.8, smallcactus: 0.7, antenna: 0.8 };

  const DIM = new Set(['mossy', 'tidecave', 'crystal', 'icecave', 'aurora', 'pyramid', 'grave', 'castle', 'space', 'station']);
  class Camera {
    constructor(level) { this.level = level; this.x = this.y = this.look = 0; this.shake = 0;
      // On the way down the view looks further below the bear.
      this.feet = level.tall && level.goal && level.goal.y > level.spawn.y + VH ? 104 : FEET_Y; this.at = this.feet;
      // Peppermint's arenas are framed so that she never leaves the picture.
      if (level.peppermint) { this.feet = this.at = 186; this.stay = level.spawn.y - this.feet; }
    }
    clampX(x) { return Math.max(0, Math.min(this.level.pxW - VW, x)); }
    clampY(y) { return Math.max(0, Math.min(this.level.pxH - VH, y)); }
    snap(p) {
      this.look = p.face * 30; this.floor = p.y;
      this.x = this.clampX(p.x + this.look - VW / 2); this.at = this.feet; this.y = this.clampY(p.y - this.feet); this.still = false;
    }
    update(p, dt) {
      this.look += (p.face * (Math.abs(p.vx) > 20 ? 46 : 30) - this.look) * ease(2.6, dt);
      this.x = this.clampX(this.x + (p.x + this.look - VW / 2 - this.x) * ease(9, dt));
      // Vertical follow waits for a landing, so ordinary hops do not bob the view.
      // Swimming, it stays with him and shows as much above as below.
      const slack = this.feet < FEET_Y ? 40 : 66;
      if (this.stay === undefined) this.at += ((p.wet ? 122 : this.feet) - this.at) * ease(2.5, dt);
      if (p.grounded || p.wet || p.y > this.floor) this.floor = p.y;
      else if (p.y < this.floor - slack) this.floor = p.y + slack;
      if (this.still && this.stay !== undefined) this.y += (this.stay - this.y) * ease(5, dt);
      else this.y = this.clampY(this.y + (this.floor - this.at - this.y) * ease(p.y > this.floor - 1 && p.vy > 150 ? 11 : 5, dt));
      if (this.stay !== undefined) this.y = Math.max(this.stay - 100, Math.min(this.stay, this.y));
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
      this.fx = { t: 0, heartPop: 0, letterPop: 0, letter: 0, freeze: 0 };
      window.addEventListener('resize', () => this.resize());
      window.addEventListener('blur', () => this.autoPause());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.autoPause(); });
      this.touch = new PBA.Touch(this);
      this.resize();
    }

    /** Build everything a level needs. Runs behind the fade. */
    loadLevel(id) {
      const S = this.sprites;
      this.level = PBA.levels[id]();
      this.biome = PBA.BIOMES[this.level.biome];
      this.bg = PBA.buildBackground(this.level.biome);
      this.terrain = PBA.bakeTerrain(this.level, S.planks);
      // She only goes free once every letter in the game has been found.
      if (this.level.finale) this.level.peppermint.fate = this.save.letters >= this.save.total ? 'free' : 'ufo';
      this.ambience = new PBA.Ambience(this.level, this.biome);
      this.world = new PBA.World(this.level, (n, d) => this.onEvent(n, d));
      this.camera = new Camera(this.level);
      const order = { bigtree: 0, bigorange: 0, bigpine: 0, palm: 0, tree: 1, orange: 1, pine: 1, fence: 2, bush: 3, orangebush: 3, snowbush: 3, fern: 3 };
      this.decor = this.level.decor.slice().sort((a, b) => (order[a.kind] ?? 4) - (order[b.kind] ?? 4));
      if (this.biome.hang) this.hangRock();
      this.posts = PBA.LabView.posts(this.level);
      for (const e of this.level.enemies) if (e.type === 'spider') e.hang = this.roofOver(e.x, e.y - 12);
      this.stage = new PBA.Stage(this.level, S, this.biome, this.terrain);
      this.water = this.stage.pools(PBA.TILES.WATER);
      // Tall levels rest on their floor; the sky slides by slowly on the climb.
      const L = this.level, rise = L.pxH - VH;
      this.sky = L.tall ? { rest: rise, k: Math.min(1, 420 / Math.max(1, rise)) } : { rest: this.camera.stay ?? REST_CAM_Y, k: 1 };
    }
    /** Where a thread that starts at (x, y) is fastened; 0 is out of sight. */
    roofOver(x, y) {
      const tx = Math.floor(x / T);
      let ty = Math.floor(y / T);
      const barrel = this.level.barrels.find((b) => Math.abs(b.x - x) < 10 && b.y < y && b.y > y - 96); // hangs from a cannon
      if (barrel) return barrel.y + 10;
      while (ty >= 0 && !this.level.solid(tx, ty)) ty--;
      return (ty + 1) * T;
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
      const k = (fit >= 1 && !PBA.touching ? Math.floor(fit) : fit) / dpr; // a phone has pixels to spare: fill the glass
      this.canvas.style.width = VW * k + 'px';
      this.canvas.style.height = VH * k + 'px';
    }

    /* ------------------------------ Screens ------------------------------- */
    buildMenus() {
      const s = this.sound, soundLabel = () => 'SOUND: ' + (s.settings.muted ? 'OFF' : 'ON');
      const phone = this.touch;
      const wide = { label: () => (phone.full ? 'LEAVE FULL SCREEN' : 'FULL SCREEN'), when: () => phone.on && !phone.app, action: () => { if (phone.able) phone.toggle(); else { this.back = this.state; this.state = 'homescreen'; } } };
      const volume = (label, key) => ({ label, value: () => s.settings[key], set: (v) => { s.settings[key] = v; s.settings.muted = false; s.apply(); } });
      this.menus = {
        title: new PBA.Menu([
          // A new game always starts in the laboratory; once he has escaped, it can be replayed from here.
          { label: 'PLAY', action: () => this.fadeTo(() => (this.save.data.escaped ? this.toMap(this.save.data.at) : this.escape())) },
          { label: 'THE ESCAPE', when: () => this.save.data.escaped, action: () => this.fadeTo(() => this.escape()) },
          wide,
          { label: 'CONTROLS', action: () => (this.state = 'controls') },
          { label: soundLabel, action: () => s.toggleMute() },
        ], VW / 2, 96),
        controls: new PBA.Menu([{ label: 'BACK', action: () => (this.state = 'title') }], VW / 2, 171),
        homescreen: new PBA.Menu([{ label: 'BACK', action: () => (this.state = this.back) }], VW / 2, 142),
        paused: new PBA.Menu([
          { label: 'RESUME', action: () => this.resume() },
          { label: 'RESTART LEVEL', action: () => this.fadeTo(() => this.play()) },
          { label: 'SOUND', action: () => (this.state = 'sound') },
          wide,
          { label: () => (this.save.data.escaped ? 'WORLD MAP' : 'TITLE SCREEN'), action: () => this.fadeTo(() => (this.save.data.escaped ? this.toMap(this.map.at ?? this.save.data.at) : this.toTitle())) },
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
      this.sound.setRain(0);
      this.menus.title.index = 0;
      this.particles.clear();
      this.sound.setDuck(0.8);
      this.sound.startMusic('woods');
    }
    escape() { this.loadLevel('the-escape'); this.play(); }
    toMap(i, fresh) {
      this.state = 'map';
      this.sound.setRain(0);
      this.map.enter(i, fresh);
      this.input.clear();
      this.sound.setDuck(1);
      this.sound.startMusic('map');
    }
    play() {
      this.world.reset();
      this.particles.clear();
      this.camera.snap(this.world.player);
      this.fx.freeze = 0;
      this.introT = 0;
      this.ambience.reset();
      this.sound.setRain({ rain: 0.6, storm: 1 }[this.level.sky] || 0);
      this.state = 'play';
      this.input.clear();
      this.sound.setDuck(1);
      this.sound.startMusic(this.level.boss ? 'boss' : this.biome.song);
    }
    pause() {
      this.state = 'paused';
      this.menus.paused.index = 0;
      this.input.clear();
      this.sound.setRain(0);
      this.sound.setDuck(0.35);
    }
    resume() { this.state = 'play'; this.sound.setRain({ rain: 0.6, storm: 1 }[this.level.sky] || 0); this.input.clear(); this.sound.setDuck(1); }
    autoPause() { if (this.state === 'play' && !this.fade && !this.world.finished) this.pause(); }

    /** Fade out, run `then` while the screen is dark, fade back in. */
    fadeTo(then) { if (!this.fade || this.fade.dir < 0) this.fade = { dir: 1, t: 0, then }; }
    fadeIn() { this.fade = { dir: -1, t: 0 }; }

    /* ------------------------------- Update ------------------------------- */
    /** Once per displayed frame: menus, hotkeys and transitions. */
    frame(dt) {
      this.t += dt;
      this.touch.frame();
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
        else if (esc && this.state === 'homescreen') this.state = this.back;
        else if (this.state === 'map') {
          if (input.queue.includes('unlock')) { this.save.unlockAll(); this.sound.play('unlock'); }
          const go = this.map.update(dt, input);
          if (go === 'play') this.fadeTo(() => { this.loadLevel(this.map.id); this.play(); });
          else if (go === 'title') this.fadeTo(() => this.toTitle());
        } else if (input.queue.includes('restart') && (this.state === 'paused' || this.state === 'complete')) this.fadeTo(() => this.play());
        else if (this.state === 'fall') { if (this.t - this.fallT > 6 || ((esc || input.queue.includes('enter') || input.queue.includes('space') || input.pointer.clicked) && this.t - this.fallT > 0.6)) this.fadeTo(() => this.toMap(this.save.data.at)); }
        else if (this.state === 'ending') { this.ending.t += dt; if (this.ending.t > 2 && (esc || input.queue.includes('enter') || input.queue.includes('space') || input.pointer.clicked)) this.fadeTo(() => this.toMap(this.map.at)); }
        else if (this.menus[this.state]) this.menus[this.state].handle(input, this.sound);
        const word = this.state === 'title' && ['bear', 'pixel'].find((s) => input.typed.endsWith(s)); // for play-testing
        if (word) {
          input.typed = '';
          if (word === 'bear') this.save.openAll(); else this.save.findAll();
          this.starText = word === 'bear' ? 'LEVELS UNLOCKED!' : 'ALL LETTERS FOUND!';
          this.starT = this.t; this.sound.play('unlock'); this.sound.play('ufo');
        }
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
      fx.letterPop = Math.max(0, fx.letterPop - dt);
      if (this.state === 'title' || this.state === 'controls' || this.state === 'complete' || this.state === 'ending') {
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
      if (w.boss) this.camera.still = w.boss.dead;
      if (p.state !== 'dead') this.camera.update(p, dt);
      else {
        this.camera.shake = Math.max(0, this.camera.shake - dt);
        if (p.stateT > (p.deathKind === 'pit' ? 0.12 : 0.5) && !this.fade) this.fadeTo(() => { w.respawn(); this.camera.snap(p); });
      }
      if (p.state === 'win') {
        if (!(w.pep && w.pep.fate === 'ufo') && p.stateT > 0.3 && p.stateT < 2.8 && Math.random() < dt * 34) this.particles.petal(p.x + (Math.random() - 0.5) * 120, p.y - 20 - Math.random() * 40);
        if (this.level.extra) { if (p.stateT > 1.3 && !this.fade) this.fadeTo(() => { this.state = 'fall'; this.fallT = this.t; this.particles.clear(); }); } else if (p.stateT > (this.level.finale && !this.happy ? 2 : 3.6) && !this.fade) this.fadeTo(() => { this.sound.setRain(0); if (this.level.finale) { this.toEnding(); return; } this.state = 'complete'; this.particles.clear(); this.menus.complete.index = 0; });
      }
      this.weather(dt);
      this.ambience.update(dt, this);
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
      else if (kind === 'sand') at(16, (x, y) => P.grit(x, y + Math.random() * VH));
      else if (kind === 'fog') at(1.6, (x, y) => P.wisp(x, y + 60 + Math.random() * 130));
      else if (kind === 'star') at(0.5, (x, y) => P.comet(x, y + Math.random() * 90));
      else if (kind === 'dust') at(1.5, (x, y) => P.mote(x, y + Math.random() * VH));
    }

    get happy() { return this.level.peppermint && this.level.peppermint.fate === 'free'; }
    toEnding() {
      this.state = 'ending';
      this.ending = new PBA.Ending(this.happy, this.save.letters, this.save.total, this.world);
      this.particles.clear();
      this.sound.setDuck(1);
      this.sound.startMusic(this.happy ? 'map' : 'dusk');
    }
    /** Store the result as soon as the level is won. */
    recordWin() {
      const w = this.world;
      if (this.level.extra) { this.save.data.escaped = true; this.save.write(); return; }
      this.fresh = this.save.record(this.level.id, { letters: w.collected, time: w.time, falls: w.deaths });
      if (this.level.finale && this.happy) { this.save.data.rescued = true; this.save.write(); }
    }

    onEvent(name, d) {
      const P = this.particles, S = this.sound;
      switch (name) {
        case 'grab': S.play('grab'); P.burst(d.x, d.y - d.h / 2, 10, 60, ['#c79af0', PAL.r, '#8a63bd'], 0); break;
        case 'letGo': S.play('land'); break;
        case 'fling': S.play(d.hard ? 'hurl' : 'fling'); if (d.hard) P.ring(d.x, d.y - d.h / 2); this.camera.shake = Math.max(this.camera.shake, d.hard ? 0.16 : 0.06); P.burst(d.x, d.y - d.h / 2, 8, 90, ['#c79af0', PAL.r], 0); break;
        case 'forceMiss': S.play('forceMiss'); P.burst(d.x, d.y, 4, 40, ['#c79af0', '#8a63bd'], 0); break;
        case 'turned': S.play('turned'); P.burst(d.x, d.y, 9, 90, ['#c79af0', PAL.r], 0); this.fx.freeze = 0.03; break;
        case 'knock': S.play('knock'); this.fx.freeze = 0.05; this.camera.shake = Math.max(this.camera.shake, 0.1); P.burst(d.x, d.y - d.h / 2, 14, 120, [PAL.r, PAL.Y, '#c79af0']); P.sparkle(d.x, d.y - d.h, 4); break;
        case 'bump': if (Math.abs(d.x - this.camera.x - VW / 2) < VW * 0.6) { S.play('thump'); P.dust(d.x, d.y, 4, 22); if (d.heavy) this.camera.shake = Math.max(this.camera.shake, 0.06); } break;
        case 'crateBack': P.sparkle(d.x, d.y - 8, 8); break;
        case 'plateDown': S.play('plate'); break;
        case 'plateUp': S.play('step'); break;
        case 'charge': S.play('charge'); break;
        case 'charged': S.play('charged'); P.burst(d.x, d.y - d.h / 2, 12, 80, ['#c79af0', PAL.W], 0); break;
        case 'rune': S.play('rune'); P.burst(d.x, d.y, 14, 80, ['#c79af0', PAL.r], 0); break;
        case 'bull': S.play('bull'); this.fx.freeze = 0.05; this.camera.shake = Math.max(this.camera.shake, 0.14); P.burst(d.x, d.y, 20, 130, [PAL.R, PAL.r, PAL.Y]); P.text(d.x, d.y - 16, 'BULLSEYE!'); break;
        case 'bullWrong': S.play('knock'); S.play('forceMiss'); P.burst(d.x, d.y, 10, 70, [PAL.s, PAL.R]); P.text(d.x, d.y - 16, 'WRONG ORDER!'); break;
        case 'flop': if (Math.abs(d.x - this.camera.x - VW / 2) < VW * 0.6) { S.play('step'); P.dust(d.x, d.y, 2, 14); } break;
        case 'flipped': S.play('thump'); P.dust(d.x, d.y, 6, 30); break;
        case 'upright': S.play('step'); P.dust(d.x, d.y, 4, 20); break;
        case 'latch': S.play('plate'); P.sparkle(d.x, d.y - 44, 4); break;
        case 'smash': S.play('smash'); this.fx.freeze = 0.07; this.camera.shake = 0.32; P.burst(d.x, d.y, 34, 180, [PAL.l, PAL.c, PAL.r, PAL.D]); P.dust(d.x, d.y + 20, 8, 40); break;
        case 'bonk': S.play('smash'); this.fx.freeze = 0.05; this.camera.shake = 0.25; P.text(d.x, d.y - 26, 'BONK!'); break;
        case 'splinter': S.play('crumble'); P.burst(d.x, d.y - 8, 18, 140, [PAL.D, PAL.E, PAL.O]); break;
        case 'plug': S.play('plug'); this.fx.freeze = 0.04; P.burst(d.x, d.y, 18, 100, ['#c79af0', PAL.W, PAL.Y], 0); P.sparkle(d.x, d.y - 6, 8); break;
        case 'gang': S.play('plug'); P.text(d.x, d.y - 24, 'STRIKE!'); break;
        case 'wreck': { const s = this.sprites.crusher; S.play('smash'); this.fx.freeze = 0.04; this.camera.shake = Math.max(this.camera.shake, 0.26); P.pieces(s, PBA.frameAt(s, 'walk', 0), d.x, d.y); P.dust(d.x, d.y, 8, 50); break; }
        case 'door': S.play('door'); P.dust(d.x, d.y, 4, 20); break;
        case 'zap': S.play('zap'); this.camera.shake = 0.12; P.burst(d.x, d.y - 8, 8, 70, ['#c79af0', PAL.r, PAL.N], 0); break;
        case 'freed': S.play('shatter'); S.play('alarm'); this.camera.shake = 0.5; P.burst(d.x, d.y - 8, 44, 190, [PAL.W, PAL.r, PAL.N, '#c79af0']); break;
        case 'pepGone': S.play('ufo'); P.dust(d.x, d.y, 8, 40); break;
        case 'jump': S.play('jump'); P.dust(d.x, d.y, 4, 26); break;
        case 'doubleJump': S.play('doubleJump'); P.ring(d.x, d.y); break;
        case 'land': if (d.speed > 90) { S.play('land'); P.dust(d.x - 4, d.y, 3, 12, -1); P.dust(d.x + 4, d.y, 3, 12, 1); } break;
        case 'footstep': S.play('step'); P.dust(d.x - d.face * 4, d.y, 1, 6, -d.face); break;
        case 'stomp': {
          const col = { slime: [PAL.A, PAL.E, PAL.B], mushroom: [PAL.R, PAL.r, PAL.C], bee: [PAL.Y, PAL.W, PAL.f] }[d.type] || [PAL.r, PAL.C, PAL.Y];
          S.play('stomp'); P.burst(d.x, d.y - 6, 12, 90, col); P.sparkle(d.x, d.y - 8, 3);
          this.fx.freeze = 0.045; break;
        }
        case 'letter': {
          const all = this.world.collected === 31;
          S.play(all ? 'pixel' : 'letter' + d.i); P.sparkle(d.x, d.y, all ? 16 : 7); P.text(d.x, d.y - 14, all ? 'PIXEL!' : 'PIXEL'[d.i]);
          this.fx.letterPop = all ? 1.2 : 0.35; this.fx.letter = d.i; break;
        }
        case 'barrel': S.play('barrel'); P.dust(d.x, d.y + 8, 4, 24); break;
        case 'blast': S.play('blast'); this.camera.shake = 0.12; P.burst(d.x, d.y, 14, 120, [PAL.H, PAL.O, PAL.l]); P.dust(d.x, d.y, 6, 40); break;
        case 'portal': S.play(d.out ? 'portalOut' : 'portal'); P.burst(d.x, d.y, 12, 90, [[PAL.W, '#5fb8f0'], [PAL.H, PAL.A], ['#f0fff4', '#5fd67a']][d.hue % 3], 0); break;
        case 'board': S.play('board'); P.dust(d.x + 24, d.y + 8, 6, 30); break;
        case 'sandhop': S.play('land'); P.burst(d.x, d.y, 5, 50, [PAL[4], PAL[5]]); break;
        case 'rumble': S.play('rumble'); this.camera.shake = 0.6; break;
        case 'chaserEnd': S.play('quake'); this.camera.shake = 0.6; P.burst(d.x, d.y, 34, 190, [PAL.l, PAL.c, PAL.r, PAL.D]); break;
        case 'slam': if (Math.abs(d.x - this.camera.x - VW / 2) < VW * 0.6 && Math.abs(d.y - this.camera.y - VH / 2) < VH * 0.7) { S.play('slam'); this.camera.shake = Math.max(this.camera.shake, 0.09); P.dust(d.x - 12, d.y, 3, 20, -1); P.dust(d.x + 12, d.y, 3, 20, 1); } break;
        case 'crack': S.play('crack'); this.camera.shake = 0.3; P.burst(d.x, d.y - 16, 10, 70, [PAL.r, PAL.x]); break;
        case 'shatter': S.play('shatter'); this.camera.shake = 0.4; this.fx.freeze = 0.08; P.burst(d.x, d.y - 16, 40, 190, [PAL.r, PAL.x, PAL.W, PAL.X]); P.sparkle(d.x, d.y - 16, 16); break;
        case 'ufo': S.play('ufo'); break;
        case 'hurt': S.play('hurt'); this.camera.shake = 0.28; this.fx.heartPop = 0.4; this.fx.freeze = 0.06; P.burst(d.x, d.y, 8, 80, [PAL.r, PAL.P, PAL.R]); break;
        case 'die': S.play('die'); this.camera.shake = 0.3; this.fx.heartPop = 0.4; break;
        case 'checkpoint': S.play('checkpoint'); this.fx.heartPop = 0.3; P.sparkle(d.x + 6, d.y - 30, 10); P.text(d.x, d.y - 52, 'CHECKPOINT!'); break;
        case 'heart': S.play('heart'); this.fx.heartPop = 0.3; P.sparkle(d.x, d.y, 6); break;
        case 'spring': S.play('spring'); P.dust(d.x, d.y - 6, 5, 30); break;
        case 'splash': if (Math.abs(d.x - this.camera.x - VW / 2) < VW * 0.7) { S.play('splash'); P.splash(d.x, d.y); } break;
        case 'stroke': S.play('stroke'); for (let i = 0; i < 4; i++) P.bubble(d.x, d.y); break;
        case 'crumble': S.play('crumble'); P.dust(d.x + 8, d.y + 10, 3, 14); P.dust(d.x + 24, d.y + 10, 3, 14); break;
        case 'shoot': if (Math.abs(d.x - this.world.player.x) < VW * 0.6 && Math.abs(d.y - this.world.player.y) < VH) S.play('shoot'); break;
        case 'splat': if (Math.abs(d.x - this.world.player.x) < VW * 0.6 && Math.abs(d.y - this.world.player.y) < VH) { S.play('splat'); P.burst(d.x, d.y, 6, 60, { snowball: [PAL.r, PAL.W], icicle: [PAL.W, PAL.x], shinbone: [PAL.r, PAL.l], bolt: [PAL.N, PAL.r], curse: [PAL.u, PAL.P], flame: [PAL.K, PAL.r], meteor: [PAL.A, PAL.H, PAL.M], coconut: [PAL.D, PAL.C], acorn: [PAL.D, PAL.k] }[d.kind] || [PAL.r]); } break;
        case 'flutter': S.play('flutter'); break;
        case 'clang': S.play('clang'); P.sparkle(d.x, d.y, 4); break;
        case 'quake': S.play('quake'); this.camera.shake = d.big ? 0.3 : 0.14; P.dust(d.x - 14, d.y, 5, 24, -1); P.dust(d.x + 14, d.y, 5, 24, 1); break;
        case 'bossHit': S.play('bossHit'); this.fx.freeze = 0.09; this.camera.shake = 0.2; P.burst(d.x, d.y - d.h, 16, 130, [PAL.r, PAL.Y, PAL.H]); break;
        case 'bossDie': S.play('bossDie'); S.setDuck(0.15); this.fx.freeze = 0.16; this.camera.shake = 0.5; P.burst(d.x, d.y - d.h / 2, 26, 160, [PAL.r, PAL.Y, PAL.O]); break;
        case 'goal': this.recordWin(); S.play(this.level.finale && !this.happy ? 'sad' : 'win'); S.setDuck(0.25); P.sparkle(d.x, d.y - 16, 12); break;
      }
    }

    /* ------------------------------ Rendering ----------------------------- */
    draw(dt) {
      const g = this.g;
      if (this.state === 'title' || this.state === 'controls' || (this.state === 'homescreen' && this.back === 'title')) this.drawTitle(dt);
      else if (this.state === 'complete') this.drawComplete(dt);
      else if (this.state === 'map') this.map.draw(g);
      else if (this.state === 'ending') this.ending.draw(g, this, dt);
      else if (this.state === 'fall') PBA.LabView.fall(g, this.sprites, this.t - this.fallT);
      else {
        this.drawWorld();
        PBA.drawHud(g, this.sprites, this.world, this.fx);
        if (this.world.boss && !this.world.boss.dead) this.drawBossBar(this.world.boss);
        if (this.introT < 2.6 && this.state === 'play') this.drawIntro();
        if (this.state === 'paused' || this.state === 'sound') {
          const menu = this.menus[this.state];
          menu.gap = PBA.touching ? 18 : 15; // room for fingers
          PBA.drawFade(g, 0.5);
          const i = PBA.LEVEL_ORDER.indexOf(this.level.id), PER = PBA.PER_WORLD, where = (i < 0 ? '' : Math.floor(i / PER) + 1 + '-' + ((i % PER) + 1) + '  ') + this.level.name, wide = Math.max(156, PBA.measure(where) + 28);
          PBA.panel(g, (VW - wide) >> 1, 36, wide, 58 + Math.max(4, menu.items.length) * menu.gap);
          PBA.text(g, where, VW / 2, 49, { color: PAL.Y, outline: PAL.f, align: 'center' });
          PBA.text(g, this.state === 'paused' ? 'PAUSED' : 'SOUND', VW / 2, 65, { color: PAL.r, outline: PAL.f, align: 'center' });
          menu.draw(g, dt);
        }
        if (this.state === 'homescreen') PBA.drawFade(g, 0.5);
      }
      if (this.state === 'homescreen') this.drawHomeScreen(dt);
      if (this.fade) PBA.drawFade(g, this.fade.dir > 0 ? this.fade.t : 1 - this.fade.t);
    }

    /** iPhones keep full screen for pages opened from the home screen. */
    drawHomeScreen(dt) {
      const g = this.g, line = (s, y, color) => PBA.text(g, s, VW / 2, y, { color, outline: PAL.f, align: 'center' });
      PBA.panel(g, VW / 2 - 108, 44, 216, 114);
      line('FULL SCREEN ON THIS PHONE', 58, PAL.r);
      line('1. TAP THE SHARE BUTTON', 78, PAL.C);
      line('2. ADD TO HOME SCREEN', 92, PAL.C);
      line('3. OPEN IT FROM THERE', 106, PAL.C);
      line('PROGRESS STARTS AFRESH THERE', 124, PAL.H);
      this.menus.homescreen.draw(g, dt);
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
      const gale = this.ambience && this.ambience.windy && this.state !== 'title' ? 1.9 : 1, wind = Math.sin(t * 1.3 * Math.sqrt(gale) + d.x * 0.013) * gale;
      if (S[d.kind + 'Trunk']) {
        PBA.drawSprite(g, S[d.kind + 'Trunk'], 0, x, y);
        PBA.drawSprite(g, S[d.kind], 0, x + Math.round(wind * 0.8), y);
      } else if (SWAY[d.kind]) this.leanSprite(S[d.kind], x, y, SWAY[d.kind] * gale, t * Math.sqrt(gale) * (S[d.kind].fh > 30 ? 1.3 : 2.1) + d.x * 0.2, d.kind === 'palm');
      else if (FLAME[d.kind]) this.flame(d, x, y + 1, t);
      else PBA.drawSprite(g, S[d.kind], 0, x, y + (S[d.kind].ay > 2 ? 1 : 0));
    }
    /** A living flame: it jumps from shape to shape, its light breathes on the
     *  wall behind it, and now and then a spark gets away. */
    flame(d, x, y, t) {
      const g = this.g, S = this.sprites[d.kind], [up, r] = FLAME[d.kind], k = d.x * 0.37, beat = Math.floor(t * 9 + k), fy = Math.round(y - up);
      const glow = 1 + Math.sin(t * 7.3 + k) * 0.09 + Math.sin(t * 13.1 + k * 3) * 0.07 + (PBA.hash(beat, Math.floor(k)) - 0.5) * 0.16;
      for (const [size, a, c] of [[r, 0.09, PAL.A], [r * 0.66, 0.12, PAL.A], [r * 0.36, 0.17, PAL.Y]]) {
        const R = Math.round(size * glow); g.globalAlpha = a; g.fillStyle = c;
        for (let j = -R; j <= R; j += 2) { const w = Math.round(Math.sqrt(R * R - j * j) / 2) * 2; g.fillRect(Math.round(x) - w, fy + j, w * 2, 2); }
      }
      g.globalAlpha = 1;
      PBA.drawSprite(g, S, Math.floor(PBA.hash(beat, Math.floor(k) + 5) * 4) & 3, x, y, (beat >> 2) & 1);
      const u = (t * 0.6 + k) % 1;
      if (PBA.hash(Math.floor(t * 0.6 + k), Math.floor(k)) < 0.5 && u < 0.8) { g.fillStyle = u < 0.4 ? PAL.Y : PAL.A; g.fillRect(Math.round(x + Math.sin(u * 9 + k) * 3), Math.round(fy - 4 - u * 16), 1, 1); }
    }
    /** Bends a plant: the foot stays planted and every row above leans a little
     *  more, in whole pixels. Palm fronds also lift and dip at their tips. */
    leanSprite(s, x, y, amount, phase, fronds) {
      const g = this.g, l = Math.round(x) - s.ax, top = Math.round(y) - s.fh + 1, bend = (row) => Math.round(Math.sin(phase) * amount * Math.pow(1 - row / s.fh, 1.4)), crown = fronds ? 40 : 0;
      for (let row = crown; row < s.fh;) { // rows that lean equally far go together
        const by = bend(row);
        let n = 1;
        while (row + n < s.fh && bend(row + n) === by) n++;
        g.drawImage(s.img, 0, row, s.fw, n, l + by, top + row, s.fw, n);
        row += n;
      }
      if (!crown) return;
      const by = bend(crown), mid = 30, lift = (c) => Math.round(Math.sin(phase * 1.6 + 1 + Math.abs(c - mid) * 0.09) * Math.min(1, Math.abs(c - mid) / 20) * 1.7);
      for (let c = 0; c < s.fw;) {
        const up = lift(c);
        let n = 1;
        while (c + n < s.fw && lift(c + n) === up) n++;
        g.drawImage(s.img, c, 0, n, crown, l + by + c, top + up, n, crown);
        c += n;
      }
    }

    drawWorld() {
      const g = this.g, S = this.sprites, w = this.world, L = this.level, p = w.player, st = this.stage;
      const cx = this.camera.px, cy = this.camera.py, t = this.fx.t;
      const near = (x, m = 40) => x > cx - m && x < cx + VW + m;
      PBA.drawBackground(g, this.bg, cx, (cy - this.sky.rest) * this.sky.k, t);
      if (!this.bg.rock) this.ambience.sky(g, cx, (cy - this.sky.rest) * this.sky.k, t);
      st.drawBack(g, cx, cy);
      this.ambience.haunt(g, cx, cy, t);

      this.drawWaterBack(cx, cy);
      st.drawPortals(g, cx, cy, t);
      for (const d of this.decor) if (d.kind !== 'caverock' && near(d.x)) this.decorItem(d, cx, cy, t);
      this.ambience.creatures(g, cx, cy, t);
      for (const h of L.hints) if (near(h.x)) PBA.drawSprite(g, S.sign, 0, h.x - cx, h.y - cy + 1);
      if (L.goal && !L.extra && near(L.goal.x)) PBA.drawSprite(g, S.goal, 0, L.goal.x - cx, L.goal.y - cy + 1, L.goal.left);
      for (const c of w.checkpoints) if (near(c.x)) this.drawCheckpoint(c, cx, cy, t);

      for (const c of this.terrain) if (c.x < cx + VW && c.x + c.img.width > cx) g.drawImage(c.img, c.x - cx, -cy);
      for (const d of L.decor) if (d.kind === 'caverock' && near(d.x)) this.decorItem(d, cx, cy, t);
      st.drawBelts(g, cx, cy, t);
      st.drawPlatforms(g, w, cx, cy, t);
      for (const sp of w.springs) if (near(sp.x)) PBA.drawSprite(g, S.spring, sp.t < 0.06 ? 1 : sp.t < 0.22 ? 2 : 0, sp.x - cx, sp.y - cy + 1);
      for (const h of w.hearts) if (!h.got && near(h.x)) g.drawImage(S.heart.img, Math.round(h.x - cx) - 6, Math.round(h.y - cy - 7 + Math.sin(t * 3) * 1.5));
      st.drawLetters(g, w, cx, cy, t);
      if (w.force) PBA.LabView.back(g, this, cx, cy, t);
      for (const e of w.enemies) if (near(e.x) && !((e.held || e.loose) && !e.dead)) this.drawEnemy(e, cx, cy);
      if (w.force) PBA.LabView.things(g, this, cx, cy, t);
      st.drawPeppermint(g, w, cx, cy, t);
      if (w.boss) this.drawBoss(w.boss, cx, cy, t);
      for (const s of w.projectiles) this.drawShot(s, cx, cy, t);
      if (p.state !== 'dead' && !p.barrel) this.drawPlayer(p, cx, cy, t);
      if (w.force) PBA.LabView.front(g, this, cx, cy, t);
      st.drawBarrels(g, w, cx, cy, t);
      st.drawBars(g, w, cx, cy);
      st.drawSand(g, cx, cy, t);
      st.drawWinds(g, w, cx, cy, t);
      this.drawWaterFront(cx, cy, t);
      this.drawBrambles(cx, cy, t);
      st.drawChaser(g, w, cx, cy);
      st.drawFlood(g, w, cx, cy, t);
      this.particles.draw(g, cx, cy);
      this.ambience.front(g, cx, cy, t);
      const note = L.hints.filter((h) => Math.abs(p.x - h.x) < 46 && Math.abs(p.y - 8 - (h.y - 20)) < 58 && !(h.kind === 'grab' && w.force.held)).sort((a, b) => Math.abs(p.x - a.x) - Math.abs(p.x - b.x))[0];
      if (note) this.drawHint(note, cx, cy, t); // only the one he stands at, never one from another floor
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
      // A thin warm rim keeps the dark bear readable in dark places.
      const L = this.level, dim = DIM.has(L.biome) || L.back[Math.floor((p.y - 8) / T) * L.w + Math.floor(p.x / T)] ? 1 : 0;
      this.rim = (this.rim || 0) + (dim - (this.rim || 0)) * 0.12;
      const mind = this.world.force ? this.world.force.glow : 0; // violet while he uses the Force
      if (mind > 0.05) { PBA.LabView.glow(this.g, (q, x, y) => PBA.drawSprite(q, S, frame, x, y, p.face < 0, p.squash), p.x - cx, p.y - cy, mind); return; }
      if (this.rim > 0.05) { this.g.globalAlpha = this.rim * 0.8; PBA.drawSprite(this.g, this.sprites.bearRim, frame, p.x - cx, p.y - cy, p.face < 0, p.squash); this.g.globalAlpha = 1; }
      PBA.drawSprite(this.g, S, frame, p.x - cx, p.y - cy, p.face < 0, p.squash);
    }

    drawEnemy(e, cx, cy) {
      const g = this.g, S = this.sprites[e.type === 'guard' ? 'alien' : e.type], x = e.x - cx, y = e.y - cy;
      if (e.off || e.wrecked || y < -60 || y > VH + 60) return;
      if (!e.dead) { // threads and trails
        if (e.type === 'spider' && !e.def.walks) { g.fillStyle = PAL.r; const top = Math.max(0, Math.round((e.def.hang ?? e.def.y - 60) - cy)); g.fillRect(Math.round(x), top, 1, Math.max(0, Math.round(y) - 14 - top)); }
        if (e.type === 'meteor') for (let k = 1; k < 7; k++) { const d = e.def, n = Math.hypot(d.slide, d.drop), s = Math.max(1, 9 - k); g.fillStyle = k < 3 ? PAL.H : k < 5 ? PAL.A : PAL.Q; g.fillRect(Math.round(x - (d.slide / n) * k * 5 - s / 2 + Math.sin(e.t * 40 + k)), Math.round(y - 7 - (d.drop / n) * k * 5 - s / 2), s, s); }
        if (e.flip > 0) { // on its back, legs in the air, then rocking to get up
          const rock = e.flip < 1.3 ? Math.sin(e.flip * 34) * (1.6 - e.flip * 0.6) : 0;
          PBA.drawSprite(g, S, PBA.frameAt(S, 'belly', this.fx.t * (e.flip < 1.3 ? 2 : 1)), x + Math.round(rock), y - (Math.abs(rock) > 1 ? 1 : 0), e.dir < 0); return;
        }
        if (e.daze > 0) { // stars go round its head; it shakes itself just before it is off again
          PBA.drawSprite(g, S, PBA.frameAt(S, 'walk', 0), x + (e.daze < 0.4 ? Math.round(Math.sin(e.daze * 60)) : 0), y, e.dir < 0);
          for (let i = 0; i < 3; i++) { const a = this.fx.t * 5 + i * 2.1, sx = Math.round(x + Math.cos(a) * 9), sy = Math.round(y - e.h - 5 + Math.sin(a) * 2.5); g.fillStyle = PAL.f; g.fillRect(sx - 2, sy - 1, 5, 3); g.fillRect(sx - 1, sy - 2, 3, 5); g.fillStyle = PAL.H; g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3); }
          return;
        }
        const shiver = (e.type === 'crusher' || e.type === 'loose') && e.mode === 1 ? Math.round(Math.sin(e.t * 70)) : 0;
        if (e.type === 'ghost' && !e.mode) g.globalAlpha = 0.72;
        if (shiver || g.globalAlpha < 1) { PBA.drawSprite(g, S, PBA.frameAt(S, S.anims['m' + e.mode] ? 'm' + e.mode : 'walk', e.t), x + shiver, y, e.dir < 0); g.globalAlpha = 1; return; }
      }
      if (!e.dead) {
        const paint = (q, a, b) => { PBA.drawSprite(q, S, PBA.frameAt(S, e.mode && S.anims['m' + e.mode] ? 'm' + e.mode : 'walk', e.t), a, b, e.dir < 0); if (e.type === 'guard') PBA.LabView.gun(q, a, b - 8, e.dir); };
        const F = this.world.force;
        if (F && (F.target === e || e.friendly)) PBA.LabView.glow(g, paint, x, y, 0.45); else paint(g, x, y);
      } else if (PBA.ENEMIES[e.type].flying || e.flung) { // tumbles out of the air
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

    drawBoss(b, cx, cy, t) {
      const g = this.g, S = this.sprites[b.type], x = b.x - cx + (b.mode === 'wind' ? Math.round(Math.sin(t * 50)) : 0), y = b.y - cy;
      if (b.hidden) return;
      if (b.beam) { const h = Math.max(0, Math.round(b.floor - cy - y)); for (const [n, c] of [[15, PAL.L], [12, PAL.N], [6, PAL.r]]) { g.fillStyle = c; const k = n - (Math.floor(t * 30) & 1); g.fillRect(Math.round(x) - k, Math.round(y) - 2, k * 2, h + 2); } }
      else if (b.type === 'zorb' && b.mode === 'beam' && Math.floor(t * 20) & 1) { g.fillStyle = PAL.N; g.fillRect(Math.round(x) - 1, Math.round(y), 2, Math.round(b.floor - cy - y)); }
      if (b.mode === 'smoke' && Math.random() < 0.3) this.particles.dust(b.x + (Math.random() - 0.5) * 30, b.y - 24, 1, 12);
      if (b.dead) {
        if (b.deadT < 1.5 && Math.floor(b.deadT * 20) & 1) PBA.drawSprite(g, S, PBA.frameAt(S, 'hurt', 0), x, y + Math.round(b.deadT * 6), b.dir > 0);
        return;
      }
      if (b.safe > 0 && Math.floor(t * 18) & 1) return;
      const anim = b.safe > 0.7 ? 'hurt' : S.anims[b.mode] ? b.mode : 'intro';
      PBA.drawSprite(g, S, PBA.frameAt(S, anim, b.t), x, y + 1, b.type === 'yeti' ? b.dir < 0 : b.type !== 'king' && b.dir < 0);
      if (['dizzy', 'tired', 'rest', 'stuck', 'solid', 'smoke'].includes(b.mode)) for (let i = 0; i < 3; i++) { // stars: now is the time
        const a = t * 4 + (i * Math.PI * 2) / 3, sx = Math.round(x + Math.cos(a) * 15), sy = Math.round(y - b.h - 10 + Math.sin(a) * 4);
        g.fillStyle = PAL.Y; g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3);
      }
    }

    drawShot(s, cx, cy, t) {
      const g = this.g, S = this.sprites[s.kind === 'meteor' ? 'rock' : s.kind], x = Math.round(s.x - cx), y = Math.round(s.y - cy);
      const shake = s.delay > 0 ? Math.round(Math.sin(t * 50)) : 0;
      if (s.kind === 'coconut' || s.kind === 'snowball') { // tumble in quarter turns
        g.save(); g.translate(x, y); g.rotate((Math.floor(s.t * 9) % 4) * Math.PI / 2); g.drawImage(S.img, -4, -4); g.restore();
      } else if (s.kind === 'shinbone') { g.save(); g.translate(x, y); g.rotate((Math.floor(s.t * 12) % 4) * Math.PI / 2); g.drawImage(S.img, -(S.fw >> 1), -(S.fh >> 1)); g.restore(); } else {
        if (s.delay > 0 && s.kind === 'meteor') { g.fillStyle = Math.floor(t * 12) & 1 ? PAL.R : PAL.H; g.fillRect(x - 5, 26, 10, 2); g.fillRect(x - 3, 28, 6, 2); g.fillRect(x - 1, 30, 2, 2); return; } // warning arrow
        PBA.drawSprite(g, S, PBA.frameAt(S, 'idle', s.t), x + shake, y);
      }
    }

    drawWaterBack(cx, cy) {
      const g = this.g, icy = this.biome.slippery || this.level.biome === 'icecave' || this.level.biome === 'aurora', gem = this.level.biome === 'crystal';
      const tones = gem ? ['#2f4f96', '#263f80', '#1f336a'] : icy ? ['#4f9ccc', '#3f86b8', '#336f9f'] : ['#2fa3d0', '#2589ba', '#1d6f9f'];
      for (const r of this.water) {
        const x = r.x * T - cx, y = r.y * T - cy, w = r.w * T;
        if (x > VW || x + w < 0) continue;
        for (let k = 0; k < r.h; k++) { g.fillStyle = tones[Math.min(2, (k + r.deep) >> 1)]; g.fillRect(x, y + k * T, w, T); }
        g.fillStyle = tones[0]; // light shafts
        for (let k = 0; k < r.h * T - (r.deep ? 0 : 6); k += 2) {
          const d = r.deep * T + k, n = Math.max(2, 7 - (d >> 4)); // one set of shafts for the whole body, fading with depth
          g.globalAlpha = d < 80 ? 1 : 0.45;
          for (let px = Math.floor((d * 0.4 - cx * 1.2) % 46) - 46; px < Math.min(VW, x + w); px += 46) { const l = Math.max(px, x), e = Math.min(px + n, x + w); if (e > l) g.fillRect(l, y + k, e - l, 1); }
        }
        g.globalAlpha = 1;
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
      let layout = { move: [['<', beat], ['>', !beat]], jump: [['W', beat], ['^', beat]], double: [['W', beat], ['^', beat], 'X2'], swim: [['^', beat], 'SWIM UP'], ice: ['SLIPPERY!'], spiky: ['DO NOT BOP!'], stomp: null,
        force: [['SPACE', beat], 'GRAB, HOLD TO THROW'], crate: ['TAP', ['SPACE', beat], 'TO PUT IT DOWN'], shots: [['SPACE', beat], 'TURNS SHOTS ROUND'], plate: ['NEEDS A WEIGHT'], grab: ['GRAB THE CRUSHERS!'], two: ['TWO PLATES, ONE DOOR'],
        charge: ['HOLD', ['SPACE', beat], 'LET GO: BIG THROW!'], rune: [['SPACE', beat], 'THEN RUN!'], gem: ['FIND THE GEM', 'BRING IT TO ITS STAND'], bossy: ['THROW THE BOXES AT HIM!'], chase: ['THROW IT BACK AT IT!'],
        barrel: [['^', beat], 'FIRE!'], sand: ['KEEP HOPPING!'], wind: ['WAIT FOR A LULL'], ghost: ['FACE THEM!'], moon: ['MOON JUMPS!'] }[h.kind];
      let x0 = Math.round(h.x - cx);
      const y = Math.max(4, Math.round(h.y - cy - 40));
      if (!layout) { // stomp: a tiny picture instead of words
        this.board(x0 - 24, y - 12, 48, 34);
        PBA.drawSprite(g, this.sprites.bear, PBA.frameAt(this.sprites.bear, 'fall', 0), x0, y + (beat ? 3 : 7), false);
        PBA.drawSprite(g, this.sprites.slime, beat ? 0 : 2, x0, y + 20);
        return;
      }
      layout = PBA.keysFor(layout);
      const width = layout.reduce((n, k) => n + (typeof k === 'string' ? PBA.measure(k) : PBA.capWidth(k[0])) + 3, -3);
      x0 = Math.max((width >> 1) + 8, Math.min(VW - (width >> 1) - 8, x0)); // the whole note stays in the picture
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
    drawStage(scroll, groundY, alive) {
      const g = this.g, S = this.sprites, t = this.t;
      PBA.drawBackground(g, this.titleBg, scroll, 0, t);
      if (alive) { this.titleLife = this.titleLife || new PBA.Ambience(new PBA.Level({ id: 'title', biome: 'woods', w: 24, h: 8 }), PBA.BIOMES.woods); this.titleLife.sky(g, scroll, 0, t); }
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
      this.drawStage(t * 9, gy, true);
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
        PBA.panel(g, VW / 2 - 58, 84, 116, 14 + this.menus.title.items.length * 14);
        this.menus.title.draw(g, dt);
        this.drawStar(t - this.starT);
      } else if (this.state === 'controls') {
        PBA.panel(g, VW / 2 - 104, 24, 208, 162);
        PBA.text(g, 'CONTROLS', VW / 2, 37, { color: PAL.r, outline: PAL.f, align: 'center' });
        const all = [[['A', 'D', '<', '>'], 'MOVE'], [['W', '^'], 'JUMP'], [['SPACE'], 'BEAR FORCE'], [['ESC'], 'PAUSE'], [['R'], 'RESTART LEVEL'], [['M'], 'SOUND ON/OFF']], rows = PBA.touching ? all.slice(0, 3) : all, step = PBA.touching ? 23 : 15;
        rows.forEach(([keys, label], i) => {
          let x = VW / 2 - 90;
          const y = 51 + i * step;
          for (const k of PBA.keysFor(keys)) x += PBA.keycap(g, x, y, k) + 3;
          PBA.text(g, label, VW / 2 + 2, y + 3, { color: PAL.C, outline: PAL.f });
        });
        if (PBA.touching) {
          PBA.keycap(g, VW / 2 - 90, 120, 'SPACE'); PBA.text(g, 'TAP AGAIN: PUT IT DOWN', VW / 2 - 70, 123, { color: PAL.H, outline: PAL.f });
          PBA.keycap(g, VW / 2 - 90, 140, 'SPACE'); PBA.text(g, 'HOLD, LET GO: THROW IT', VW / 2 - 70, 143, { color: PAL.H, outline: PAL.f });
        } else PBA.text(g, 'TAP SPACE AGAIN: PUT IT DOWN', VW / 2, 143, { color: PAL.H, outline: PAL.f, align: 'center' });
        if (!PBA.touching) PBA.text(g, 'HOLD SPACE, LET GO: THROW IT', VW / 2, 155, { color: PAL.H, outline: PAL.f, align: 'center' });
        this.menus.controls.draw(g, dt);
      }
    }

    /** A shooting star, for those who know the word. */
    drawStar(u) {
      if (!(u >= 0 && u < 5.5)) return;
      const g = this.g, at = (k) => [VW + 20 - k * (VW + 150), 6 + k * 92 - Math.sin(k * 3) * 14], n = u / 1.25;
      for (let i = 90; i >= 0; i--) { // the tail thins out and breaks into sparks
        const k = n - i * 0.0055; if (k < 0 || k > 1.4) continue;
        const [x, y] = at(k), f = 1 - i / 90, s = i < 4 ? 5 - i : Math.max(1, Math.round(f * 4)), wob = i > 30 ? (PBA.hash(i, Math.floor(u * 20)) - 0.5) * i * 0.14 : 0;
        if (i > 45 && PBA.hash(i, Math.floor(u * 24)) < 0.45) continue;
        g.globalAlpha = 0.25 + f * 0.75; g.fillStyle = i < 14 ? '#fffff8' : i < 40 ? PAL.H : i < 66 ? PAL.Y : PAL.A; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2 + wob), s + 1, s);
      }
      g.globalAlpha = 1;
      const [hx, hy] = at(n);
      if (n < 1.2) { const b = 6 + (Math.floor(u * 30) & 1) * 3; g.fillStyle = '#fffff8'; g.fillRect(Math.round(hx - b), Math.round(hy), b * 2 + 1, 1); g.fillRect(Math.round(hx), Math.round(hy - b), 1, b * 2 + 1); }
      if (u > 0.7 && (u < 4.6 || Math.floor(u * 12) & 1)) {
        const pop = Math.min(1, (u - 0.7) / 0.2), w = Math.round((PBA.measure(this.starText) + 40) * pop);
        PBA.panel(g, (VW - w) >> 1, 186, w, 20);
        if (pop === 1) PBA.text(g, this.starText, VW / 2, 193, { color: Math.floor(u * 6) & 1 ? PAL.Y : PAL.r, outline: PAL.f, align: 'center' });
      }
    }

    drawComplete(dt) {
      const g = this.g, S = this.sprites, t = this.t, w = this.world, gy = 196;
      if (Math.random() < dt * 14) this.particles.petal(Math.random() * VW, 60 + Math.random() * 40);
      this.drawStage(400, gy);
      PBA.panel(g, VW / 2 - 92, 14, 184, 178);
      PBA.text(g, 'LEVEL COMPLETE!', VW / 2, 29, { color: PAL.Y, outline: PAL.f, align: 'center' });
      PBA.drawSprite(g, S.bear, PBA.frameAt(S.bear, 'cheer', t), VW / 2, 66);
      g.fillStyle = PAL.f; g.fillRect(VW / 2 - 16, 66, 32, 1);
      const line = (y, label, value, color) => {
        PBA.text(g, label, VW / 2 - 62, y, { color: PAL.C, outline: PAL.f });
        PBA.text(g, value, VW / 2 + 62, y, { color, outline: PAL.f, align: 'right' });
      };
      let y = 76;
      if (w.boss) { PBA.text(g, 'BOSS BEATEN!', VW / 2, y + 3, { color: PAL.Y, outline: PAL.f, align: 'center' }); y += 19; } else {
        for (let i = 0; i < 5; i++) {
          const got = w.collected >> i & 1, s = S.letters[i];
          if (got) PBA.drawSprite(g, s, PBA.frameAt(s, 'idle', t + i * 0.12), VW / 2 - 44 + i * 22, y + 6 - (w.collected === 31 ? Math.abs(Math.sin(t * 4 - i * 0.6)) * 3 : 0));
          else g.drawImage(S.slots[i].img, 0, 0, 11, 11, VW / 2 - 49 + i * 22, y + 1, 11, 11);
        }
        y += 23;
      }
      line(y, 'TIME', clock(w.time), PAL.r); y += 13;
      line(y, 'FALLS', String(w.deaths), w.deaths ? PAL.r : PAL.Y); y += 13;
      PBA.text(g, this.level.peppermint ? 'A SAUCER TOOK PEPPERMINT!' : 'PEPPERMINT IS STILL OUT THERE...', VW / 2, 143, { color: PAL.P, outline: PAL.f, align: 'center' });
      this.menus.complete.draw(g, dt);
    }
  }
  PBA.Game = Game;
})(window);
