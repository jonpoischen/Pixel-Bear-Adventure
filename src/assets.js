/* Central asset loader. Sprites come from sprites.js by default; any sheet can
 * be replaced by a PNG listed in assets/manifest.js, so original files drop in
 * without touching game code. Nothing is ever fetched from the network. */
(function (root) {
  'use strict';
  const PBA = root.PBA;

  PBA.loadAssets = async function () {
    const sprites = PBA.buildSprites();
    const overrides = PBA.ASSET_OVERRIDES || {};
    await Promise.all(Object.keys(overrides).map((name) => new Promise((done) => {
      const o = overrides[name], base = sprites[name], img = new Image();
      if (!base) { console.warn('[assets] unknown sprite in manifest:', name); return done(); }
      img.onload = () => {
        const fw = o.fw || base.fw, fh = o.fh || base.fh;
        sprites[name] = Object.assign({}, base, { ax: fw >> 1, ay: fh }, o, { img, fw, fh });
        done();
      };
      img.onerror = () => { console.warn('[assets] could not load', o.src, '- using the built-in sprite'); done(); };
      img.src = o.src;
    })));
    return sprites;
  };

  /** Which cell of a sheet to show for an animation at time t. */
  PBA.frameAt = function (sheet, anim, t) {
    const a = sheet.anims[anim] || sheet.anims.idle || Object.values(sheet.anims)[0];
    const i = Math.floor(t * a.fps);
    return a.frames[a.once ? Math.min(i, a.frames.length - 1) : i % a.frames.length];
  };

  /** Draw a cell with its anchor at (x, y). Positive squash widens and
   *  shortens it by whole pixels. Negative only makes it taller: narrowing
   *  would drop pixel columns and bend the legs. */
  PBA.drawSprite = function (g, s, frame, x, y, flip, squash) {
    x = Math.round(x); y = Math.round(y);
    const q = Math.round(squash || 0);
    const w = s.fw + Math.max(0, q), h = s.fh - q;
    if (!flip && !q) { g.drawImage(s.img, frame * s.fw, 0, s.fw, s.fh, x - s.ax, y - s.ay, w, h); return; }
    const ax = Math.round((s.ax * w) / s.fw), ay = Math.round((s.ay * h) / s.fh);
    g.save();
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(s.img, frame * s.fw, 0, s.fw, s.fh, -ax, -ay, w, h);
    g.restore();
  };
})(window);
