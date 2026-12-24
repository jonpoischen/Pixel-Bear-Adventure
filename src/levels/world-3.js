/* World 3: Amber Dusk. Purple skies, orange trees, crystal caves. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 3-1. Everything here has spines. High road, or the crypt of thorns. */
  registerLevel('prickly-path', { name: 'PRICKLY PATH', biome: 'dusk', h: 40 }, (b) => {
    b.start(11, 17).sign(8, 'spiky').run(15, 17).e('hedgehog', 6).e('hedgehog', 11).spikes(8, 1);
    b.pz('foe');
    b.run(5, 14).spikes(4, 1).run(5, 11).spikes(4, 1).letter(2, 4.4).gap(6).run(3, 12).spikes(2, 1).gap(6);
    b.run(12, 17).e('hedgehog', 5).spikes(1, 1).sign(8, 'fork').flag(3.5);
    b.fork((t) => {
      t.run(6, 17).e('hedgehog', 3).gap(5).run(3, 15).spikes(2, 1).gap(6).run(3, 14).spikes(0, 1).gap(5).run(8, 16).e('hedgehog', 3).e('hedgehog', 6).letter(4.5, 4.4).trench(6, 2).bar(3, 1.4, 2, 2);
    }, (t) => {
      t.run(8, 31).spikes(3, 3).loose(6, 10.4, 10.4).run(6, 28).e('hedgehog', 3).trench(6, 3).cr(2, 0).run(10, 30).spikes(2, 2).spikes(6, 2).bat(5, 9).letter(5, 4.6).trench(8, 3).mv(0, 1, 5, 0, 2.8).loose(4, 9.4, 11);
    });
    b.run(9, 17).flag(3);
    b.pz('mail');
    b.gap(5).run(4, 15).spikes(0, 1).spikes(3, 1).gap(6).run(4, 14).spikes(0, 1).spikes(3, 1).letter(2, 4.4).gap(6).run(4, 12).spikes(3, 1);
    b.pz('dash');
    b.gap(13).cr(1.4, 0, 3, 4.2).buzz(3.8, 1.8, 0, 1, 1.8).buzz(8, 1.8, 0, 1, 1.8, 0.5);
    b.run(12, 15).e('hedgehog', 4).spikes(6, 2).e('hedgehog', 10).run(5, 12).spikes(2, 1).letter(0.8, 4.6).gap(7);
    b.home(17).e('hedgehog', 4);
  });

  /* 3-2. Up through the boughs with bats at every fork. */
  registerLevel('batty-boughs', { name: 'BATTY BOUGHS', biome: 'dusk', w: 26, h: 'tall' }, (b) => {
    b.tower();
    b.e('hedgehog', 12).up(3, 5, 5).bat(6, 6).up(3, 11, 4).up(3, 17, 4).e('hedgehog', 2).up(3, 12, 2, 'c').up(3, 6, 4, '#').spikes(3, 1).letter(1).bat(4, 6).up(3, 2, 3).up(3, 8, 2, 'c').up(3, 13, 4).spikes(0, 1).up(3, 19, 4).flag(2);
    b.vault('target');
    b.up(3, 13, 4, '#').spikes(0, 1).up(3, 8, 2, 'c').bat(3, 6).up(3, 3, 3, '#').up(5, 8, 3).up(3, 13, 3).bat(4, 5).up(2, 18, 3).spring(1.4).up(7, 12, 3).letter(1.5).bat(-2, 5).bat(5, 5).up(3, 6, 4, '#').spikes(0, 1).spikes(3, 1).up(3, 12, 3).flag(1.5);
    b.up(3, 17, 2, 'c').up(3, 21, 3).up(3, 15, 3, '#').spikes(0, 1).up(3, 9, 3, 'b', { period: 2.6 }).bat(-3, 5).up(3, 14, 3, 'b', { period: 2.6, phase: 0.5 }).up(3, 19, 4).e('hedgehog', 2).letter(3, 4.4).up(3, 13, 2, 'c').up(3, 8, 2, 'c').up(3, 3, 3).flag(1.5);
    b.vault('snapshot', { sign: true });
    b.up(2, 9, 4, '.').sw(2, 5, 5, 2.8).up(3, 16, 4, '#').spikes(3, 1).bat(1, 6).up(3, 21, 3).up(3, 16, 2, 'c').up(3, 10, 4).e('hedgehog', 2).letter(0.6, 4.2).up(3, 5, 3).bat(4, 6).up(3, 10, 2, 'c').up(3, 14, 3).up(3, 6, 6, '#').goal(2).letter(5, 3);
  });

  /* 3-3. Down into the crystal, part falling, part swimming. */
  registerLevel('crystal-deep', { name: 'CRYSTAL DEEP', biome: 'crystal', w: 30, h: 'tall' }, (b) => {
    b.tower({ top: 14, x: 5, back: true }); b.block(2, 0, 26, 8);
    b.down(4, 10, 5, '#').spikes(0, 1).down(4, 18, 4, '#').e('hedgehog', 2).down(5, 24, 4, '#').spikes(0, 1).down(4, 16, 5, '#').spikes(3, 2).letter(1.4, 1.6).down(5, 8, 5, '#').spikes(0, 2).bat(3, 6).down(4, 2, 5, '#').flag(2);
    b.block(9, 40, 19, 2).at(9, 40, 19).spikes(0, 19); b.at(2, 46, 8).via(4, 0, 3).down(2, 11, 4, '#').spikes(3, 1).down(4, 19, 4, '#').spikes(0, 1).down(5, 13, 3, '#').spikes(2, 1).letter(1, 1.5);
    b.block(2, 60, 12, 2).block(19, 60, 9, 2).at(2, 60, 12).spikes(8, 4).at(19, 60, 9).spikes(0, 5).at(14, 62, 5).via(2.5, 0, 2);
    // The lake under the crystals.
    b.fill(2, 65, 26, 21, 4).block(2, 86, 26, 4); b.at(2, 71, 20).block(2, 71, 20, 2).spikes(4, 3).spikes(12, 3).jelly(9, 3, 2, 2).jelly(17, 3, 2, 2.2).via(22.6, 0).letter(1.6, 1.4).via(23.4, 0.6, 1.6).via(23.4, -2, 1.6);
    b.at(8, 79, 20).block(8, 79, 20, 2).crush(14, 5.8, 5.7, 2.4).crush(8, 5.8, 5.7, 2.4, 0.5).spikes(10, 2).flag(18).via(10, 2.4).letter(3, 4.4).via(-3, 0, 2);
    b.bottom(7 + 0).jelly(8, 2.6, 1.2, 2).jelly(14, 2.6, 1.2, 2.4).jelly(20, 2.6, 1.2, 2).letter(17, 1.4).goal(23.5);
    b.wedge(35, 'strike', { from: 'R' }).wedge(20, 'chain', { from: 'L', sign: true });
  });

  /* 3-4. The biggest pumpkin of the harvest has got loose. */
  registerLevel('harvest-dash', { name: 'HARVEST DASH', biome: 'dusk' }, (b) => {
    b.start(14, 9).chase('pumpkin', 98, -8, 262, 28);
    b.run(9, 11).spikes(5, 1).run(9, 13).e('slime', 5).gap(5).run(9, 14).spikes(3, 1).spikes(7, 1).letter(5, 3.8).run(7, 17);
    b.gap(6).run(4, 16).gap(5).run(4, 15).spikes(1, 1).gap(5).run(9, 15).e('hedgehog', 6).run(8, 12).spikes(3, 2).letter(4, 4);
    b.gap(6).run(9, 16).flag(3).crate(5.4).spikes(7, 1);
    b.gap(8).cr(3, 0.6).run(6, 15).spikes(2, 2).run(6, 12).gap(6).run(6, 12).e('slime', 4).gap(5).run(5, 10).spikes(2, 1).letter(2.5, 4).gap(7).run(9, 15).spikes(3, 1).spikes(6, 1).run(6, 17);
    b.gap(5).cr(1.5, 0.4).run(9, 16).flag(3).crate(5).e('hedgehog', 7.6);
    b.gap(5).run(3, 14).gap(5).run(3, 12).gap(5).run(3, 10).letter(1.5, 3.2).gap(6).run(3, 13).gap(5).run(9, 16).spikes(2, 2).spikes(6, 2).run(6, 13).gap(6).run(10, 15).e('slime', 4).spikes(7, 2).letter(8, 4);
    b.gap(6).run(6, 14).spikes(2, 1).gap(6).run(10, 17);
    b.pz('bridge', 'skeet');
    b.home(18);
  });

  /* 3-5. Windmill sails, and the wind that turns them. */
  registerLevel('windmill-rise', { name: 'WINDMILL RISE', biome: 'dusk', w: 28, h: 'tall' }, (b) => {
    b.tower();
    b.up(3, 6, 4).up(3, 12, 4, '#').spikes(3, 1).up(4, 17, 4, '.').orb(2, 0, 4, 4.6).orb(2, 0, 4, 4.6, 0.5).bar(2, 0, 2, -2.4).up(5, 9, 4).letter(1).up(3, 3, 3);
    b.wind(5, -1, 4, 13, 0, -160).wallspikes(4, 6, 2).up(12, 13, 5, '#').spikes(4, 1).e('hedgehog', 2).up(3, 20, 4).flag(2);
    b.vault('relay');
    b.up(5, 13, 4, '.').orb(1, 0, 4.4, -4).orb(1, 0, 4.4, -4, 0.33).orb(1, 0, 4.4, -4, 0.66).letter(1, 0.4).up(5, 5, 4).fly('bird', 6, 5, -6, 12).up(3, 11, 2, 'c').up(3, 16, 2, 'c').up(3, 21, 4).flag(2.4);
    b.wind(-18, -2, 20, 15, 50, 0, 3).up(3, 15, 3).up(3, 9, 3, '#').spikes(2, 1).up(3, 3, 3).up(3, 9, 3).buzz(1.5, 2, 2, 0.6, 2).letter(1.5, 3.8).up(3, 15, 3, '#').spikes(0, 1).up(3, 21, 4);
    b.vault('sniper').up(3, 21, 4);
    b.wind(-4, -2, 3, 14, 0, -170).wallspikes(-1, 4, 2).up(13, 11, 4, '#').spikes(3, 1).letter(1.4, 4).up(4, 5, 4, '.').orb(1, 0, 3, 3.6).orb(1, 0, 3, 3.6, 0.5).up(5, 12, 8, '#').goal(5.5).letter(7.2, 3.4);
  });

  /* 3-6. A cave of doors that go somewhere else. */
  registerLevel('glowshroom-maze', { name: 'GLOWSHROOM MAZE', biome: 'crystal', w: 46, h: 58 }, (b) => {
    const L = b.tower({ back: true, x: 5 }).level; L.exact = true;
    for (const y of [10, 21, 32, 43]) b.block(2, y, 42, 2);
    for (const x of [16, 31]) b.block(x, 0, 2, 58);
    b.block(2, 0, 42, 3);
    const rows = { 1: 55, 2: 43, 3: 32, 4: 21, 5: 10 }, col = { a: 2, b: 18, c: 33 };
    const room = (k, n) => b.at(col[k], rows[n], k === 'c' ? 11 : k === 'a' ? 14 : 13);
    const door = (dx, k, n, tx, hue, up = 0, tu = 0) => b.portal(dx, up, col[k] + tx, rows[n] - tu, hue);
    // Every room is a test; its far door leads to the next. Wrong doors cost you.
    room('a', 1).spikes(6, 3).e('hedgehog', 11); door(12.6, 'c', 1, 1.4, 0);
    room('c', 1).spikes(3, 2).crush(7, 8.8, 8.8, 2).pl(1, 3, 2).pl(6, 5.0, 2).letter(9.4, 6); door(9.6, 'b', 2, 1.4, 1);
    room('b', 2).spikes(3, 7).bk(3, 1.4, 2, { period: 2.4 }).bk(7, 2.4, 2, { period: 2.4, phase: 0.5 }).bat(6, 8.2).letter(6, 5.4); door(11.6, 'a', 3, 1.4, 2);
    room('a', 3).lock('weight', 0, 11).flag(0.7); door(12.4, 'c', 3, 1.4, 0);
    room('c', 3).spikes(2.0, 8).cr(3, 1.4).cr(6.4, 2.8); b.buzz(5.6, 3.6, 0.6, 1.4, 1.8); door(9.8, 'b', 4, 1.4, 1);
    room('b', 4).turret(12, 0.2, -1, 1.6).turret(12, 2, -1, 1.6, 0.5).spikes(5, 1).spikes(8, 1).pl(9, 4, 3).letter(4, 4.6); door(10.6, 'a', 5, 1.4, 2, 5);
    room('a', 5).lock('crack', 0, 11).flag(0.7); door(12.6, 'a', 2, 1.4, 0);
    room('a', 2).spikes(3, 9).orb(7.4, 3, 3, 3.6).orb(7.4, 3, 3, 3.6, 0.5).letter(7.4, 7.4); door(12.8, 'c', 5, 1.4, 1);
    room('c', 5).spikes(3, 1).spikes(6, 1).bat(5, 6).letter(8, 4).goal(9);
    // Decoys: the way back to the start.
    room('b', 1).spikes(2, 9); room('b', 3).spikes(2, 9); room('b', 5).spikes(2, 9); room('c', 2).spikes(1, 9); room('c', 4).spikes(1, 9); room('a', 4).spikes(1, 12);
  });

  /* 3-7. Nothing you stand on stays. */
  registerLevel('tumbledown-trail', { name: 'TUMBLEDOWN TRAIL', biome: 'dusk' }, (b) => {
    b.start(11, 17).gap(22).cr(1, 0, 5, 4.2, 0.5).buzz(11, 5, 3, 0.4, 2.4);
    b.run(6, 14).spikes(3, 1).letter(1.6, 4.4);
    b.pz('stone');
    b.sky((t) => {
      t.gap(3).cr(1, 0).gap(12).cr(1, 1, 3, 3.8, 0.4).fly('bird', 6, 6, -6, 6).run(3, 4).letter(1.5, 4.2).gap(14).cr(1.4, 0, 3, 4.3).buzz(7, 1.8, 0, 1.4, 1.7).run(4, 6);
    }, (t) => {
      t.run(4, 14).trench(8, 3).cr(1, 0).cr(5, 0).run(3, 14).spikes(1, 1).trench(10, 3).cr(1, 0.6).cr(4.4, 1.2).cr(7.8, 0.6).run(8, 15).e('hedgehog', 3).e('hedgehog', 6).letter(4.5, 4.6);
    }, { high: 5 });
    b.run(9, 17).flag(4).spikes(7, 1);
    b.pz('tag');
    b.gap(24).cr(1, 0, 2, 4.2, 1).cr(9.4, 3).cr(13.6, 4, 2, 4.4, -1.4).crush(10.4, 9, 5.8, 2.4).bar(19.6, 1.4, 3, 2.2).letter(14.6, 6.4);
    b.run(6, 15).e('hedgehog', 3).gap(8).cr(3, 0.4).run(4, 13).spikes(0, 1).spikes(3, 1).gap(9).cr(3.4, 1);
    b.run(8, 16).flag(3).spikes(6, 1);
    b.pz('pair');
    b.gap(30).cr(1, 0, 3, 4, 1).fly('bird', 9, 7, -6, 8).cr(13, 1.4).cr(17, 2.6).cr(21, 1.4).cr(25.4, 0.4).buzz(16.2, 4.4, 0, 1.6, 1.8).buzz(24.4, 3.4, 0, 1.6, 1.8, 0.5).letter(17.8, 4.6);
    b.home(16);
  });

  /* 3-8. Barrels that will not hold still. */
  registerLevel('cannon-canyon', { name: 'CANNON CANYON', biome: 'dusk', h: 34 }, (b) => {
    b.start(11, 17);
    b.pz('mirror', { sign: true });
    b.gap(30).barrel(2.5, 1.6, 45, 5, { aims: [45, 90, 135, 90], beat: 0.4 }).barrel(8, 7, 0, 6, { aims: [0, 45, 90, 45], beat: 0.4 }).bar(12.4, 7, 2, 1.6).barrel(17, 7, -45, 6, { aims: [-45, -90, -135, -90], beat: 0.4 }).barrel(23, 1, 45, 5, { aims: [45, 0, -45, 0], beat: 0.4 }).letter(20, 4);
    b.run(7, 15).e('hedgehog', 4).flag(1.6);
    b.pz('herd');
    b.gap(34).barrel(2, 2, 90, 7, { ax: 6, period: 2.8 }).barrel(8, 11, 0, 7, { ay: -2, period: 2 }).buzz(12, 11, 0, 2.6, 1.8).barrel(17.5, 11, -90, 9, { aims: [-90, 0, 90, 180], beat: 0.35 }).crush(17.5, 7.2, 0.1, 2).letter(17.5, 5).barrel(17.5, -0.6, 45, 5, { ax: 3, period: 2.4 }).barrel(26, 4.4, 0, 6, { ay: 6, period: 2.6 }).via(26, 4, 1);
    b.run(6, 14).spikes(4, 1).gap(5).run(8, 16).flag(2).e('hedgehog', 6);
    b.pz('loft');
    b.gap(44).barrel(2, 3, 45, 4, { auto: true }).barrel(6.4, 7.4, -45, 7, { auto: true }).barrel(13, 0.8, 90, 7, { auto: true }).letter(13, 5).barrel(13, 9.8, 0, 6, { aims: [180, 90, 0, -90], beat: 0.35 }).buzz(17, 9.8, 0.4, 1.8, 1.6).barrel(22, 9.8, 0, 6, { ay: 7, period: 2.6 }).bar(27, 5, 4, 1.8).barrel(31.6, 5, 45, 6, { aims: [45, -45], beat: 0.6 }).barrel(37, 10.4, -45, 5, { auto: true }).letter(34.4, 7.8);
    b.run(6, 15).spikes(2, 1).spikes(5, 1).gap(6).run(5, 13).letter(2.5, 4.6).gap(6);
    b.home(17);
  });

  /* 3-9. Storeys of stained glass and thorns. */
  registerLevel('thorn-cathedral', { name: 'THORN CATHEDRAL', biome: 'crystal', w: 38, h: 'tall' }, (b) => {
    b.tower({ back: true });
    b.spikes(10, 3).e('hedgehog', 16).bar(21, 2, 4, 2.4).crush(26, 5.8, 5.8, 2);
    b.storey(8, 'R').clear(4, b.row, 5, 2).clear(13, b.row, 7, 2).cr(15.4, 0).bar(11, 2.4, 2, 1.8).bat(6, 6).letter(6.4, 4.4).via(2, 0, 1);
    b.storey(9, 'L').flag(3).turret(27, 0.2, -1, 1.5).turret(27, 1.8, -1, 1.5, 0.5).spikes(8, 2).spikes(14, 2).spikes(20, 2).letter(21, 4.2).via(23, 0, 1);
    b.vault('ram', 'weight', { from: 'R' });
    b.storey(9, 'R', 6, 'c').crush(20, 6.8, 6.8, 1.9).crush(16, 6.8, 6.8, 1.9, 0.33).crush(12, 6.8, 6.8, 1.9, 0.66).e('hedgehog', 7).spikes(4, 1).via(2, 0, 1);
    b.storey(9, 'L').flag(3).clear(14, b.row, 18, 2).bk(7, 0, 2, { period: 2.2 }).bk(11, 0.8, 2, { period: 2.2, phase: 0.5 }).bk(15, 1.6, 2, { period: 2.2 }).bk(19, 0.8, 2, { period: 2.2, phase: 0.5 }).buzz(13.4, 4, 4, 0.6, 2.4).letter(16, 5).via(25, 0, 1);
    b.vault('gallery', 'crack', { from: 'R' });
    b.storey(9, 'R').spikes(20, 1).bar(17, 0.4, 5, 2.6).bar(8, 0.4, 5, -2.6).spikes(12, 1).letter(4.4, 4.6).via(2, 0, 1);
    b.storey(9, 'L', 6, 'c').loose(6, 6, 6).loose(9, 6, 6).loose(12, 6, 6).loose(15, 6, 6).spikes(10, 1).spikes(13, 1).e('hedgehog', 20).goal(25.5).letter(23, 4.4);
  });

  /* 3-10. Boss */
  registerLevel('baron-hoot', { name: 'THE OLD OAK', biome: 'dusk', boss: 'BARON HOOT' }, (b) => {
    b.arena('hoot', 27).crate(9).crate(18).pl(4, 4, 4).pl(19, 4, 4).heart(13.5, 1);
  });
})(typeof window !== 'undefined' ? window : globalThis);
