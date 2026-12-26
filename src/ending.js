/* The two endings. With every P-I-X-E-L letter in the game found, Peppermint is
 * free and the pair walk home through the woods. With any missing, the saucer
 * gets away with her, and the bear is told how to win her back. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const { PAL, VIEW_W: VW, VIEW_H: VH, hash } = PBA;
  const box = (g, x, y, w, h, c) => { g.fillStyle = PAL[c] || c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const heart = (g, x, y) => PBA.grid(['.P.P.', 'PHPPP', 'PPPPP', '.PPP.', '..P..']).paint(g, Math.round(x), Math.round(y));
  const smooth = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

  class Ending {
    constructor(happy, letters, total) { Object.assign(this, { happy, letters, total, t: 0 }); }
    draw(g, G, dt) { this[this.happy ? 'home' : 'gone'](g, G, dt); }

    /** Side by side through the woods, then a rest in the clearing. */
    home(g, G, dt) {
      const S = G.sprites, t = this.t, gy = 176, stop = 5, walk = smooth(t / stop), there = t > stop;
      G.drawStage(260 + walk * 150, gy, true);
      if (Math.random() < dt * 9) G.particles.petal(Math.random() * VW, -4);
      if (Math.random() < dt * 1.4) G.particles.leaf(Math.random() * VW, 40 + Math.random() * 60);
      const x = -30 + walk * 208, x2 = x + 27 + (there ? 0 : 3), hop = there && (t - stop) % 5 > 3;
      const pose = (s, q) => PBA.frameAt(s, !there ? 'run' : hop ? 'cheer' : 'idle', q);
      PBA.drawSprite(g, S.bear, pose(S.bear, t * (there ? 1 : 0.8)), x, gy);
      PBA.drawSprite(g, S.peppermint, pose(S.peppermint, t * (there ? 1 : 0.8) + 0.3), x2, gy, there);
      for (let k = 0; k < 4; k++) { // hearts rise between them
        const u = (t * 0.42 + k / 4) % 1;
        if (t < 1.5 || u > 0.9) continue;
        g.globalAlpha = u > 0.65 ? 0.6 : 1; heart(g, (x + x2) / 2 - 2 + Math.sin(u * 8 + k * 2) * 7, gy - 24 - u * 46); g.globalAlpha = 1;
      }
      const line = (at, s, y, color) => { if (t > at) PBA.text(g, s, VW / 2, y, { color, outline: PAL.f, align: 'center' }); };
      if (t > 1.2) { const h = t > 6.4 ? 76 : t > 5.2 ? 60 : 32; PBA.panel(g, VW / 2 - 112, 18, 224, h); }
      line(1.2, 'PEPPERMINT IS FREE!', 31, PAL.Y);
      line(5.2, 'ALL ' + this.total + ' LETTERS FOUND', 48, PAL.C);
      line(5.2, 'THE END', 62, PAL.H);
      line(6.4, 'THANK YOU FOR PLAYING!', 78, PAL.r);
      if (t > 8 && t * 1.6 % 1 < 0.7) line(8, PBA.touching ? 'TAP TO GO ON' : 'PRESS ENTER', VH - 14, PAL.W);
    }

    /** Night over the woods. The saucer lifts away and he is left waving. */
    gone(g, G) {
      const S = G.sprites, t = this.t, gy = 176;
      ['#10142f', '#171d42', '#1f2856', '#29346a'].forEach((c, i) => { box(g, 0, i * 46, VW, 46, c); if (i) for (let x = i & 1; x < VW; x += 2) box(g, x, i * 46 - 1, 1, 1, c); });
      for (let k = 0; k < 80; k++) if (Math.sin(t * (0.6 + hash(k, 4)) + k) > -0.7) box(g, hash(k, 1) * VW, hash(k, 2) * 140, 1, 1, hash(k, 3) > 0.7 ? 'W' : '#8593cf');
      for (let j = -15; j <= 15; j++) { const w = Math.round(Math.sqrt(230 - j * j)); if (w > 0) box(g, 62 - w, 42 + j, w * 2, 1, j > 9 ? '#cfd3e6' : '#f1efdc'); }
      box(g, 55, 36, 5, 4, '#cfd3e6'); box(g, 66, 45, 4, 3, '#cfd3e6'); box(g, 60, 50, 3, 2, '#cfd3e6');
      for (const [k, col, y0] of [[0, '#18254a', 138], [1, '#14203a', 154]]) for (let x = 0; x < VW; x++) { const h = y0 - Math.abs(Math.sin(x * (0.05 + k * 0.03) + k)) * 13 - Math.abs(Math.sin(x * 0.17 + k * 2)) * 6; box(g, x, h, 1, VH - h, col); }
      box(g, 0, gy, VW, VH - gy, '#0e1628'); for (let x = 0; x < VW; x++) box(g, x, gy, 1, 2 + (hash(x, 9) > 0.6 ? 2 : 0), '#27503f');
      for (const x of [22, 352]) { box(g, x - 3, gy - 46, 7, 46, '#0e1628'); for (let j = 0; j < 40; j++) { const w = 5 + (j % 14) * 0.9 + j * 0.22; box(g, x - w, gy - 82 + j, w * 2, 1, '#0e1628'); } }
      // It beams her up, then leaves for the stars.
      const lift = smooth((t - 0.7) / 2.3), fly = Math.max(0, t - 3.5), size = Math.max(0.6, 3 - fly * 0.75), ux = 252 + fly * fly * 13, uy = 92 - fly * 23 + Math.sin(t * 3) * 1.5, py = gy - lift * 70;
      if (t < 3.4) { // the beam
        for (let y = Math.round(uy); y < gy; y++) { const w = 9 + (y - uy) * 0.2; g.globalAlpha = (Math.floor(y - t * 40) % 8 + 8) % 8 < 3 ? 0.4 : 0.22; box(g, ux - w, y, w * 2, 1, '#a8f0c0'); }
        g.globalAlpha = 1;
        if (lift < 0.97) PBA.drawSprite(g, S.peppermint, PBA.frameAt(S.peppermint, 'fall', t), ux + Math.sin(t * 5) * 2, py, true);
      }
      if (ux < VW + 50) {
        g.save(); g.translate(Math.round(ux), Math.round(uy)); g.scale(size, size); PBA.drawSprite(g, S.ufo, Math.floor(t * 6) % 2, 0, 0); g.restore();
      }
      const near = 150 + smooth((t - 0.6) / 1.1) * 52;
      PBA.drawSprite(g, S.bear, PBA.frameAt(S.bear, t > 0.6 && t < 1.7 ? 'run' : t > 3.4 && t < 6 ? 'wave' : 'idle', t), near, gy);
      const line = (at, s, y, color) => { if (t > at) PBA.text(g, s, VW / 2, y, { color, outline: PAL.f, align: 'center' }); };
      if (t > 4.6) PBA.panel(g, VW / 2 - 118, 16, 236, t > 6 ? 102 : 46);
      line(4.6, 'THE ALIENS TOOK PEPPERMINT!', 30, PAL.P);
      line(4.6, 'THIS IS NOT THE END...', 45, PAL.C);
      line(6, 'FIND EVERY P-I-X-E-L LETTER', 64, PAL.Y);
      line(6, 'IN EVERY LEVEL, THEN BEAT', 77, PAL.Y);
      line(6, 'EMPEROR ZORB AGAIN!', 90, PAL.Y);
      line(6, 'LETTERS ' + this.letters + '/' + this.total, 104, PAL.H);
      if (t > 7.6 && t * 1.6 % 1 < 0.7) line(7, PBA.touching ? 'TAP TO GO ON' : 'PRESS ENTER', VH - 14, PAL.W);
    }
  }
  PBA.Ending = Ending;
})(window);
