/* World 7: Outer Space. Gravity is halved, so jumps go twice as far:
 * single = 6 rows up / 8 columns across, double = 10 up / 13 across. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 7-1. Small steps, giant leaps. */
  registerLevel('moon-hop', { name: 'MOON HOP', biome: 'space', h: 40 }, (b) => {
    b.start(12, 17).sign(8, 'moon').gap(9).run(6, 17).spikes(4, 2).gap(11).run(5, 14).spikes(0, 1).spikes(4, 1).gap(11).buzz(5.5, 4, 0, 3, 2.4).run(12, 17).e('alien', 6).letter(4, 7.6).spikes(9, 2);
    b.run(4, 17).pz('loft');
    b.run(11, 17).flag(3);
    b.fork((t) => {
      t.run(8, 17).e('alien', 5).gap(11).fly('ufo', 5, 9, -6, 6).run(4, 15).spikes(3, 1).gap(11).run(4, 13).spikes(0, 1).letter(2, 8).gap(11).run(9, 16).e('alien', 5).spikes(2, 1);
    }, (t) => {
      t.run(8, 31).spikes(4, 3).trench(11, 3).bar(5.5, 3, 4, 2.6).run(5, 30).spikes(4, 1).trench(12, 3).crush(6, 9.4, 10, 2.2).run(12, 30).e('alien', 5).spikes(8, 3).turret(11.8, 5, -1, 1.7).letter(9.4, 6.6);
    });
    b.run(10, 17).flag(3).stash(8, 9, 0, 3).gap(10).run(6, 14).spikes(2, 1).stash(4.5, 8, 1, 3).gap(10);
    b.run(4, 17).pz('gems');
    b.gap(27).cr(7, 0).cr(16.4, 2).fly('ufo', 12, 11, -8, 8).buzz(22, 4, 0, 3, 2).letter(17.4, 8.6);
    b.run(6, 15).spikes(3, 2).gap(12).fly('ufo', 6, 10, -7, 7).run(5, 12).spikes(0, 1).spikes(4, 1).gap(12).run(12, 16).e('alien', 5).spikes(8, 2).letter(9, 8).gap(11);
    b.run(4, 17).pz('bowl');
    b.home(18).e('alien', 5);
  });

  /* 7-2. The locals, and their pets. */
  registerLevel('crater-creatures', { name: 'CRATER CREATURES', biome: 'space', sky: 'comets' }, (b) => {
    b.start(11, 17).run(13, 17).e('alien', 6).e('alien', 10).spikes(3, 2).run(7, 12).e('alien', 4).spikes(6, 1).gap(11).fly('ufo', 5, 10, -6, 6).run(9, 15).spikes(2, 2).e('alien', 6.4).letter(3, 8);
    b.pz('strike');
    b.sky((t) => {
      t.run(5, 8).gap(12).buzz(6, 3, 0, 3, 2).run(4, 8).spikes(3, 1).gap(12).fly('ufo', 6, 6, -7, 7).letter(6, 4).run(5, 9);
    }, (t) => {
      t.run(9, 17).e('alien', 5).trench(9, 3).fly('ufo', 4, 5.8, -5, 5).run(11, 17).e('alien', 4).spikes(6, 2).e('alien', 9.4).letter(7, 6).trench(9, 3);
    }, { high: 8 });
    b.run(9, 17).flag(3);
    b.pz('pair');
    b.gap(12).turret(12, 1.4, -1, 1.9).run(10, 17).spikes(1, 1).e('alien', 6).gap(12).fly('ufo', 6, 10, -8, 8).run(4, 14).spikes(3, 1).gap(12).meteor(9, 14, 22, -7, 2.4).run(4, 13).spikes(0, 1).letter(2, 8).gap(12).meteor(9, 13, 22, -7, 2.4, 0.5);
    b.run(12, 16).flag(3).e('alien', 8);
    b.pz('haul');
    b.gap(32).mv(5, 1, 5, 0, 3).fly('ufo', 9, 10, -8, 8).cr(19, 2).buzz(15.4, 4, 0, 3, 1.8).fly('ufo', 24, 12, -8, 8).letter(20, 8.4).mv(24, 0, 0, 5, 2.6);
    b.run(9, 17).e('alien', 4).spikes(6, 2).gap(11);
    b.home(18).e('alien', 6);
  });

  /* 7-3. Ten seconds to launch, and you are not on board. */
  registerLevel('rocket-shaft', { name: 'ROCKET SHAFT', biome: 'station', w: 28, h: 'tall' }, (b) => {
    b.tower({ back: true }).rising('plasma', 42);
    b.up(6, 6, 4, '#').spikes(3, 1).up(7, 14, 3).turret(11.8, 2, -1, 1.8).up(7, 20, 4, '#').spikes(0, 1).up(8, 11, 3).letter(1.5, 1.6).up(7, 3, 4).e('alien', 2).up(7, 11, 3, 'b', { period: 2.6 }).up(8, 19, 4, '#').spikes(3, 1).bar(-5, 2, 3, 2.4).up(8, 11, 3).flag(1.5);
    b.vault('mirror');
    b.up(8, 3, 3, '#').spikes(2, 1).up(8, 11, 4, '.').orb(1.6, 0, 4, 4).orb(1.6, 0, 4, 4, 0.5).letter(1.6, 1).up(8, 20, 3).turret(5.8, 5, -1, 1.5).up(8, 11, 2, 'c').crush(5, 8, 8, 2).up(8, 3, 4, '#').spikes(3, 1).up(8, 12, 3, 'b', { period: 2.2 }).up(8, 20, 4).flag(2);
    b.up(8, 12, 2, 'c').up(8, 4, 2, 'c').turret(-1.8, 5, 1, 1.5).letter(0.8, 4).up(8, 12, 4, '#').spikes(0, 1).up(8, 20, 3).bar(-4, 3, 3, 1.9).up(8, 12, 3, 'b', { period: 2 }).letter(1.4, 5).up(8, 3, 3, '#').spikes(0, 1).up(8, 11, 3).flag(1.5);
    b.vault('ram');
    b.up(8, 19, 3, '#').spikes(0, 1).up(8, 11, 4, '.').orb(1.6, 0, 3.6, -3).orb(1.6, 0, 3.6, -3, 0.5).bar(1.6, 0, 2, 2).up(8, 3, 3).letter(1.5, 1.6).up(8, 9, 9, '#').goal(6);
  });

  /* 7-4. Barrels, adrift, among the rocks. */
  registerLevel('asteroid-belt', { name: 'ASTEROID BELT', biome: 'space', h: 34 }, (b) => {
    b.start(11, 18);
    b.pz('behind');
    b.gap(40).barrel(3, 2, 45, 8, { aims: [90, 45, 0, 45], beat: 0.4 }).barrel(10, 9, 0, 8, { ay: -3, period: 2.4 }).meteor(16, 15, 26, -8, 2.2).barrel(20.4, 9, -45, 8, { aims: [-90, -45, 0, 45], beat: 0.4 }).barrel(27.4, 2, 45, 8, { auto: true }).meteor(27, 17, 28, -8, 2.2, 0.5).barrel(34.4, 9, -45, 7, { ax: 3, period: 2.2 }).letter(23.6, 5.8);
    b.run(9, 17).flag(3).spikes(7, 1);
    b.pz('heavy');
    b.gap(13).meteor(8, 16, 26, -8, 2).run(5, 15).spikes(4, 1).gap(13).meteor(12, 14, 26, -8, 2, 0.5).run(5, 13).spikes(0, 1).letter(2.4, 7.6).gap(12).fly('ufo', 6, 8, -7, 7).run(9, 17).flag(3).e('alien', 6).stash(8, 9, 0, 3).gap(10).run(5, 14).stash(2.5, 8, 1, 3).gap(10).run(9, 17).clear(b.o + 3, 17, 3, 4).stash(4.5, -4, 2);
    b.pz('trio');
    b.gap(50).barrel(3, 2, 90, 9, { ax: 5, period: 2.4 }).barrel(8, 12, 0, 9, { aims: [180, 90, 0, -90], beat: 0.36 }).barrel(19, 12, -90, 10, { aims: [0, -90, 180, 90], beat: 0.36 }).letter(19, 7).barrel(19, 0.4, 0, 9, { auto: true }).buzz(24, 0.4, 0, 2.4, 1.6).barrel(30, 0.4, 45, 9, { ay: 5, period: 2.4 }).meteor(34, 20, 28, -8, 2).barrel(38.6, 9.2, -45, 8, { aims: [45, 0, -45, 0], beat: 0.36 }).barrel(45, 2.6, 45, 6, { auto: true }).letter(41.4, 6.2);
    b.run(9, 16).spikes(2, 2).e('alien', 6).gap(13).meteor(9, 15, 26, -8, 1.9).run(4, 14).spikes(3, 1).letter(1.6, 8).gap(12);
    b.home(18);
  });

  /* 7-5. Mind the machinery. */
  registerLevel('space-station', { name: 'SPACE STATION', biome: 'station', h: 40 }, (b) => {
    b.ceiling(5).start(11, 17).run(16, 17).belt(1, 14, -58).spikes(4, 1).spikes(9, 1).turret(15.8, 4, -1, 1.6).run(9, 12).e('alien', 5).spikes(7, 2).letter(3, 5.4).trench(12, 3).crush(6, 7, 7.4, 2.2).run(12, 15).belt(0, 12, 58).spikes(5, 2).spikes(10, 2);
    b.pz('snapshot');
    b.run(11, 17).flag(3);
    b.fork((t) => {
      t.run(9, 17).turret(8.8, 5.6, -1, 1.5).e('alien', 5).run(9, 12).belt(0, 9, -58).spikes(3, 1).spikes(7, 1).gap(11).bar(5.5, 2, 3, 2).run(5, 12).spikes(0, 1).letter(3, 5.2).gap(11).crush(5.5, 6, 10, 2).run(9, 16).e('alien', 5);
    }, (t) => {
      t.run(14, 31).belt(0, 14, 62).spikes(4, 2).spikes(10, 3).trench(11, 3).bk(4.4, 1, 3, { period: 2.2 }).run(12, 30).belt(0, 12, -62).turret(11.8, 0.4, -1, 1.4).spikes(4, 1).spikes(8, 1).letter(6.5, 5).trench(9, 3).bar(4.5, 3, 4, 2);
    });
    b.run(9, 17).flag(3);
    b.pz('airlock');
    b.trench(28, 4).cr(6, 1).turret(28, 5, -1, 1.4).cr(14, 3).crush(10.8, 11, 11, 2).bk(20, 2, 3, { period: 2 }).bar(17.6, 4, 2, 1.7).letter(15, 7);
    b.run(12, 15).belt(0, 12, -64).spikes(3, 1).spikes(7, 1).e('alien', 10).run(9, 11).crush(4.5, 5, 5, 1.6).trench(12, 3).turret(12, 0.4, -1, 1.5).letter(6, 4.4).run(8, 14).spikes(1, 1);
    b.run(4, 17).pz('relay');
    b.ceiling(0).home(18, 12).e('alien', 6);
  });

  /* 7-6. In one hole, out of another. */
  registerLevel('warp-zone', { name: 'WARP ZONE', biome: 'station', w: 68, h: 70 }, (b) => {
    const L = b.tower({ back: true, x: 5 }).level; L.exact = true;
    const rows = { 1: 67, 2: 51, 3: 34, 4: 17 }, col = { a: 2, b: 24, c: 46 };
    for (const n of [2, 3, 4]) b.block(2, rows[n], 64, 2);
    for (const x of [22, 44]) b.block(x, 0, 2, 70);
    b.block(2, 0, 64, 3);
    const room = (k, n) => b.at(col[k], rows[n], 20);
    const door = (dx, k, n, tx, hue, up = 0, tu = 0) => b.portal(dx, up, col[k] + tx, rows[n] - tu, hue);
    room('a', 1).spikes(6, 4).e('alien', 13).turret(19.8, 5, -1, 1.6).pl(14, 7, 4); door(17, 'c', 2, 1.4, 0, 7);
    room('c', 2).spikes(5, 12).bk(4, 3, 3, { period: 2.4 }).bk(11, 5, 3, { period: 2.4, phase: 0.5 }).letter(9, 9.4).bar(9.2, 5, 2, 1.8); door(18.6, 'b', 1, 1.4, 1);
    room('b', 1).crush(5, 13.8, 13.8, 2).crush(9, 13.8, 13.8, 2, 0.33).crush(13, 13.8, 13.8, 2, 0.66).spikes(6.6, 1).spikes(11, 1).letter(11.4, 7); door(18.6, 'a', 3, 1.4, 2);
    room('a', 3).stash(3, 8, 0, 3).stash(9, 11, 1, 3).lock('gems', 0, 17).flag(4.4); door(18.4, 'b', 4, 1.4, 0);
    room('b', 4).spikes(5, 12).orb(6.6, 5, 3.4, 3).orb(6.6, 5, 3.4, 3, 0.5).orb(14, 5, 3.4, -3).orb(14, 5, 3.4, -3, 0.5).letter(10.2, 9); door(18.6, 'c', 1, 1.4, 1);
    room('c', 1).lock('chain', 0, 17); door(18.6, 'a', 4, 1.4, 2);
    room('a', 4).flag(3).bar(9, 0.4, 7, 2.8, 0, 2).bar(15.6, 6, 3, -1.8).spikes(12, 2).letter(9, 9.6); door(18.6, 'c', 4, 1.4, 0);
    room('c', 4).cr(5, 3).spikes(5, 9).cr(11, 5).buzz(8.6, 7, 0, 3, 1.8).turret(19.8, 5, -1, 1.4).letter(12, 9.4).goal(17);
    for (const [k, n] of [['a', 2], ['b', 2], ['b', 3], ['c', 3]]) room(k, n).spikes(1, 18);
  });

  /* 7-7. Borrowed without asking. */
  registerLevel('saucer-ride', { name: 'SAUCER RIDE', biome: 'space', h: 40 }, (b) => {
    const ride = (pts, v) => { b.rail(pts, v); pts.slice(1, -1).forEach(([x, u]) => b.via(x + 1, u, 1)); return b; };
    b.start(11, 20);
    b.pz('gallery');
    b.gap(96); ride([[0.4, 0], [10, 0], [20, 9], [36, 9], [44, -4], [60, -4], [68, 6], [82, 6], [92.6, 0]], 108);
    b.bl(13, 5, 1, 1).meteor(20, 20, 30, -9, 1.9).bl(26, 12, 1, 3).bl(33, 11, 1, 2).letter(29.6, 13.6).buzz(40, 4, 0, 3, 1.7).spikes(49, 3, -3).spikes(56, 3, -3).letter(54, 1.4).fly('ufo', 62, 9, -10, 10).bar(75, 8, 3, 1.8).meteor(84, 18, 28, -9, 1.9);
    b.run(12, 19).flag(4).e('alien', 8);
    b.pz('double');
    b.gap(104); ride([[0.4, 0], [8, 0], [14, 9], [22, 0], [30, 9], [46, 9], [54, -6], [70, -6], [78, 5], [92, 5], [100.6, 0]], 124);
    b.bar(11.4, 6, 2, -1.5).bar(18.6, 6, 2, 1.5).buzz(27, 6, 0, 3, 1.4).bl(36, 11, 1, 2).bl(41, 12, 1, 3).meteor(48, 20, 30, -9, 1.7).letter(38.6, 13).fly('ufo', 50, 6, -8, 8).spikes(59, 2, -5).spikes(64, 2, -5).spikes(69, 1, -5).letter(66.6, -1).crush(74, 9, 9, 1.6).bl(84, 7, 1, 2).bl(89, 7, 1, 2).meteor(98, 18, 28, -9, 1.7);
    b.run(10, 19).flag(3).spikes(8, 1).gap(12).run(4, 16).spikes(0, 1).gap(12).fly('ufo', 6, 9, -7, 7).run(4, 14).letter(2, 8).spikes(3, 1).gap(12);
    b.run(4, 19).pz('mail');
    b.home(18);
  });

  /* 7-8. It eats everything. It is behind you. */
  registerLevel('black-hole', { name: 'BLACK HOLE', biome: 'space' }, (b) => {
    b.start(14, 13).chase('hole', 98, -10, 296, 34);
    b.run(9, 15).spikes(5, 1).gap(9).run(9, 17).e('alien', 5).gap(10).run(6, 16).spikes(2, 1).letter(3, 7).gap(11).run(6, 13).spikes(5, 1).gap(9).run(9, 17).spikes(3, 3);
    b.gap(10).run(4, 14).gap(11).run(4, 11).letter(2, 6).gap(11).run(9, 16).flag(3).crate(5.2).spikes(7, 1);
    b.gap(12).cr(5, 1).meteor(11, 15, 24, -6, 2.2).run(7, 17).spikes(3, 1).run(7, 11).gap(11).fly('ufo', 5, 9, -6, 6).run(6, 14).spikes(2, 1).gap(12).letter(6, 8).run(6, 15).e('alien', 4).gap(10).run(9, 16).flag(3).crate(5.2).spikes(7, 1);
    b.gap(11).run(3, 14).gap(11).run(3, 12).gap(11).run(3, 10).letter(1.5, 6).gap(12).run(4, 15).spikes(1, 1).gap(11).run(9, 17).spikes(2, 2).spikes(6, 2).gap(12).cr(5.4, 2).letter(6.4, 8).run(8, 16).e('alien', 5);
    b.run(8, 16).gap(11).run(10, 17);
    b.pz('sniper', 'pair');
    b.home(26, 18);
  });

  /* 7-9. The top of everything. */
  registerLevel('last-orbit', { name: 'LAST ORBIT', biome: 'space', w: 30, h: 'tall', sky: 'comets' }, (b) => {
    b.tower();
    b.e('alien', 14).up(8, 6, 3, '#').spikes(2, 1).up(8, 14, 4, '.').orb(1.6, 0, 4.4, 3.6).orb(1.6, 0, 4.4, 3.6, 0.5).bar(1.6, 0, 3, -2).letter(1.6, 1).up(8, 23, 3).fly('ufo', -8, 8, -7, 7).up(8, 14, 2, 'c').up(8, 5, 3, '#').spikes(0, 1).flag(1.6);
    b.vault('safe');
    b.up(8, 13, 3, 'b', { period: 2 }).up(8, 21, 3, 'b', { period: 2, phase: 0.5 }).letter(1.6, 5).up(8, 12, 2, 'c').buzz(5, 3, 2, 2, 1.8).up(8, 4, 3).e('alien', 1.4).barrel(6, 2, 45, 7, { aims: [90, 45, 0, 45], beat: 0.34 }).barrel(13, 9, 90, 7, { ax: 5, period: 2 }).up(18, 22, 4, '#').spikes(0, 1).flag(2);
    b.up(8, 13, 4, '.').orb(1.6, 0, 3.4, -2.8).orb(1.6, 0, 3.4, -2.8, 0.5).bar(1.6, 0, 2, 1.8).up(8, 4, 3, '#').spikes(0, 1).letter(2, 6).up(8, 13, 2, 'c').fly('ufo', 1, 8, -8, 8).up(8, 21, 2, 'c').up(8, 13, 3, 'b', { period: 1.8 }).up(8, 4, 3, '#').spikes(2, 1).flag(1);
    b.vault('strike');
    b.up(8, 12, 2, 'c').meteor(8, 10, 26, -8, 1.9).letter(1, 5).up(8, 20, 3, 'b', { period: 1.7 }).up(8, 12, 3, 'b', { period: 1.7, phase: 0.5 }).buzz(-3, 3, 0, 3, 1.6).up(8, 4, 3, '#').spikes(0, 1).letter(1.8, 6).up(8, 12, 9, '#').goal(6);
  });

  /* 7-10. The last boss, and Peppermint in the middle of it all. */
  registerLevel('the-mothership', { name: 'THE MOTHERSHIP', biome: 'station', boss: 'EMPEROR ZORB', finale: true }, (b) => {
    b.arena('zorb', 27).crate(9).crate(18).pl(3, 6, 4).pl(20, 6, 4);
    b.level.peppermint = { x: 13.5 * 16, y: 10.6 * 16, fate: 'free' };
  });
})(typeof window !== 'undefined' ? window : globalThis);
