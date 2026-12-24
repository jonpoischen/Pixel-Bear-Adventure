/* World 1: Whispering Woods.
 * Jump budget: single = 3 rows up / 4 columns across, double = 5 up / 7 across,
 * spring = 6 up. Rows count downwards; 17 is the usual ground line. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 1-1. The basics, quickly, and the first fork: over the hole or into it. */
  registerLevel('whispering-woods', { name: 'WHISPERING WOODS', biome: 'woods', h: 40 }, (b) => {
    b.start(12, 17).sign(8, 'move');
    b.run(8, 15).sign(2, 'jump').letter(5, 3.6);
    b.run(14, 17).sign(2, 'stomp').e('slime', 9);
    b.run(9, 17).sign(2.5, 'force').crate(6).pz('weight', { sign: true });
    b.gap(4);
    b.run(10, 16).spikes(4, 2).e('slime', 8);
    b.run(8, 12).sign(2, 'double').e('mushroom', 5);
    b.gap(6);
    b.run(13, 17).flag(3).sign(9, 'fork');
    b.fork((t) => {
      t.run(9, 17).e('slime', 6).run(8, 14).spikes(3, 2).e('mushroom', 6.5);
      t.gap(4).run(5, 12).letter(2.5, 4.4).gap(4).run(8, 15).spikes(2, 1).spikes(6, 1);
    }, (t) => {
      t.run(8, 31).bat(6, 10).trench(4).run(9, 30).e('mushroom', 5).bat(4, 9).letter(4.5, 4.6);
      t.run(6, 28).spikes(2, 2).trench(5).run(6, 31).e('slime', 3);
    });
    b.run(12, 17).flag(3).e('slime', 9);
    b.gap(13).cr(1, 0, 3, 4).buzz(6.5, 3, 1.5, 0.8);
    b.run(9, 16).spikes(3, 3).letter(4.5, 4.4);
    b.pz('crack', { sign: true });
    b.gap(12).mv(0.5, 0, 8, 0, 4.6).buzz(6, 3.6, 0, 1.4, 2.4);
    b.run(14, 15).e('mushroom', 5).spikes(7, 2).e('slime', 11);
    b.gap(6);
    b.run(7, 13).letter(3.5, 4.8);
    b.pz('foe', { sign: true });
    b.home(18);
  });

  /* 1-2. A high road through the treetops and a low one through thorns. */
  registerLevel('birdsong-hill', { name: 'BIRDSONG HILL', biome: 'woods' }, (b) => {
    b.start(11, 17).run(10, 16).fly('bird', 6, 6, -4, 5).spikes(5, 1);
    b.sky((t) => {
      t.run(8, 7).e('slime', 5).gap(5).run(5, 6).fly('bird', 5, 5, -7, 6).gap(5).run(4, 5).letter(2, 3.8);
      t.gap(6).run(6, 7).spikes(2, 2).gap(4).cr(1, 0).run(5, 9);
    }, (t) => {
      t.run(12, 17).spikes(3, 2).e('mushroom', 7).spikes(9, 2).gap(4).run(5, 16).spikes(2, 1).gap(5).run(9, 17).e('slime', 3).spikes(5, 3).letter(6.5, 4.2);
      t.run(8, 15).e('frog', 5);
    });
    b.run(12, 17).flag(5);
    b.pz('wall', { sign: true });
    b.den(12, 8); // one of the two hidden pots in the game
    b.gap(5).run(3, 14).gap(4).run(3, 12).fly('bird', 2, 5, -6, 6).gap(4).run(3, 10).letter(1.5, 4.2).gap(5).run(3, 13);
    b.gap(12).cr(0.8, 0, 3, 4, -0.7).fly('bird', 7, 7, -5, 5);
    b.run(10, 17).e('frog', 6).spikes(1, 1);
    b.pz('target', { sign: true });
    b.sky((t) => {
      t.run(5, 6).gap(6).run(3, 5).gap(6).buzz(3, 1.6, 0.4, 1.2, 2.2).run(3, 6).letter(1.5, 4.4).gap(7).run(4, 8);
    }, (t) => {
      t.run(8, 17).e('slime', 5).trench(4).run(3, 17).trench(5).run(8, 16).e('mushroom', 3).e('mushroom', 6).letter(4.5, 4.6);
      t.gap(4);
    });
    b.run(10, 17).flag(4);
    b.pz('bowl', { sign: true });
    b.gap(6).run(3, 15).spikes(1, 1).gap(5).run(9, 13).e('slime', 4).fly('bird', 5, 5).gap(7);
    b.home(18);
  });

  /* 1-3. Straight up the inside of a hollow tree. */
  registerLevel('hopping-hollow', { name: 'HOPPING HOLLOW', biome: 'mossy', h: 'tall' }, (b) => {
    b.tower({ back: true });
    b.e('slime', 12).up(3, 10, 4).up(3, 15, 5).e('slime', 2.5).up(3, 9, 4).up(3, 3, 4).spring(1.5);
    b.up(7, 8, 5).e('frog', 2.5).letter(2.5, 4).up(3, 15, 3).up(2, 19, 3).spring(1.5);
    b.up(7, 12, 5, '#').spikes(0, 1).spikes(4, 1).up(3, 6, 3).up(3, 2, 3).flag(1.5);
    // Second trunk: ledges that give way.
    b.vault('rune', { sign: true });
    b.up(3, 7, 2, 'c').up(3, 12, 2, 'c').up(3, 17, 3).bat(-3, 5).up(3, 12, 2, 'c').up(3, 7, 2, 'c').up(2, 2, 4).spring(1).letter(1, 6.8);
    b.up(7, 7, 4, '#').spikes(3, 1).up(4, 13, 3).up(3, 18, 4).e('slime', 2).up(3, 12, 3).buzz(1.5, 2.4, 3, 0.6);
    b.up(3, 6, 3).up(3, 2, 3).letter(1.5).up(2, 7, 4).flag(2);
    // Third: spring to spring, thorns on the walls.
    b.vault('gem', { sign: true });
    b.up(3, 14, 3).up(1, 19, 3).spring(1.5).wallspikes(2, 9, 3);
    b.up(7, 13, 3).up(1, 8, 3).spring(1.5).up(7, 2, 4).e('frog', 2).letter(1, 4.4).up(3, 8, 3).bat(4, 5);
    b.up(3, 13, 2, 'c').up(3, 18, 4).spikes(3, 1).spring(1.5).up(7, 10, 5, '#').spikes(0, 1).letter(2.5, 4.4).up(3, 4, 4).up(3, 10, 6, '#').goal(4);
  });

  /* 1-4. The same trick upside down: drop through the caves without landing
   * on anything sharp. Falling is quick; stopping is the hard part. */
  registerLevel('mossy-cavern', { name: 'MOSSY CAVERN', biome: 'mossy', w: 28, h: 'tall' }, (b) => {
    b.tower({ top: 14, x: 5, back: true }).block(2, 0, 24, 8);
    b.down(3, 9, 7, '#').e('slime', 4).down(4, 18, 8, '#').spikes(0, 2);
    b.down(5, 10, 5, '#').spikes(4, 1).letter(1.5, 1.5);
    b.block(9, 31, 17, 2).at(9, 31, 17).spikes(3, 11).at(2, 34, 6).via(3, 0, 2.5).bat(3, 6);
    b.down(3, 3, 6, '#').down(4, 12, 5, '#').e('slime', 2.5).down(4, 20, 6, '#').spikes(3, 3).down(4, 11, 5, '#').flag(2.5).spikes(4, 1);
    b.block(2, 54, 9, 2).block(17, 54, 9, 2).at(2, 54, 9).spikes(0, 9).at(17, 54, 9).spikes(0, 9).at(11, 57, 6).via(3, 0, 3);
    b.at(6, 61, 5).down(0, 5, 6, '#').spikes(0, 2).letter(3.5, 1.5).down(4, 14, 4, '#').spikes(3, 1).bat(-2, 5).down(4, 21, 5, '#').e('slime', 2.5).via(0.5, 0, 0.6);
    b.block(8, 73, 18, 2).at(8, 73, 18).via(15, 0, 1).e('mushroom', 13).spikes(8, 3).spikes(2, 3).letter(9.5, 4.2).via(1, 0, 0.8);
    b.at(2, 78, 6).via(2.5, 0, 2).down(3, 3, 8, '#').flag(4).spikes(0, 1);
    b.down(4, 14, 3, '#').spikes(2, 1).down(4, 20, 4, '#').spikes(0, 1).letter(2.5, 1.6).down(4, 13, 3, '#').bat(3, 5).down(3, 5, 4, '#').spikes(0, 1);
    b.bottom(5).spikes(8, 3).spikes(15, 3).e('mushroom', 13).letter(16.5, 4.2).goal(21.5);
    b.wedge(47, 'double', { from: 'R', sign: true }).wedge(23, 'ram', { from: 'R', sign: true });
  });

  /* 1-5. Barrels. Get in, pick your moment, get out. */
  registerLevel('barrel-brambles', { name: 'BARREL BRAMBLES', biome: 'woods', h: 30 }, (b) => {
    b.start(12, 17).sign(8, 'barrel');
    b.gap(12).barrel(1, 2, 0, 8);
    b.run(6, 16).spikes(2, 1);
    b.gap(20).barrel(1.5, 2.5, 45, 5).barrel(6.5, 7.4, 0, 6).barrel(14.5, 7.4, -45, 5).buzz(10.5, 7, 0, 2, 2.2).letter(10.5, 7.4);
    b.run(9, 17).e('slime', 5).flag(2);
    b.pz('bridge', { sign: true });
    b.gap(26).barrel(2, 2.4, 90, 6, { aims: [90, 45, 0, 45] }).barrel(8, 8.4, 0, 6, { aims: [0, -45, -90, -45] }).barrel(16, 8.4, 0, 6, { ay: 6, period: 3.4 }).buzz(12, 8.4, 0, 1.6, 2).buzz(20.5, 5, 0, 2.4, 2.6).letter(12, 8.4);
    b.run(5, 14).spikes(4, 1).gap(4).run(9, 16).e('mushroom', 5).flag(2);
    // Barrel to barrel over a bramble sea: no floor for thirty columns.
    b.pz('target');
    b.gap(36).barrel(2, 2, 0, 5, { ay: 5, period: 3 }).barrel(9, 4.5, 0, 5, { ay: 5, period: 3, phase: 0.5 }).bar(12.4, -1.6, 3, 2.4).letter(5.5, 4.4);
    b.barrel(16, 5, 45, 5, { aims: [45, 135, 225, 315] }).barrel(21.5, 10.2, 0, 7, { auto: true }).barrel(30, 10.2, -90, 6).buzz(26, 10, 0, 1.4, 1.8).barrel(30, 1.6, 0, 6, { aims: [0, 90] }).letter(30, 6);
    b.run(8, 16).e('slime', 5).spikes(7, 1).gap(6);
    b.run(7, 14).spikes(1, 2).letter(5, 4.6);
    b.pz('mail', { sign: true });
    b.home(18);
  });

  /* 1-6. Turning thorn wheels, with a rooty tunnel below. */
  registerLevel('thornwood', { name: 'THORNWOOD', biome: 'woods', h: 40 }, (b) => {
    b.start(11, 17).run(13, 16).bar(7, 1, 4, 3).run(6, 13).spikes(1, 1).spikes(5, 1);
    b.gap(5).bar(2.5, 0, 4, 2.6);
    b.run(11, 17).letter(8.5, 4.4).bar(8.5, 2, 3, -2.4).sign(3, 'fork');
    b.fork((t) => {
      t.run(12, 17).bar(6, 0.5, 5, 3.4).run(5, 14).spikes(2, 1).gap(5).bar(2.5, -1, 3, 2).run(5, 14).gap(4).run(11, 16).e('hedgehog', 5).letter(9, 4).bar(9, 1, 2, -1.8);
    }, (t) => {
      t.run(7, 31).spikes(4, 2).run(7, 29).bar(3.5, 5, 4, 3).trench(5, 3).run(6, 30).e('hedgehog', 3).loose(3, 9.2, 9).loose(5, 9.2, 9);
      t.trench(7, 3).mv(0, 0.5, 4, 0, 3.4).letter(3.5, 4.4).run(9, 31).bar(4.5, 0, 5, -3.6);
    });
    b.run(10, 17).flag(4);
    b.pz('haul', { sign: true });
    b.gap(14).sw(4, 7, 6, 3.4).sw(10.5, 7, 6, 3.4, 0.5).letter(7.2, 4.6);
    b.run(12, 16).spikes(2, 2).e('hedgehog', 7).bar(10, 3.6, 3, 2.2);
    b.run(3, 16).pz('rune');
    b.run(4, 13).run(4, 10).bar(2, 3.2, 2, 1.8);
    b.gap(6).run(3, 11).gap(6).run(3, 13).spikes(0, 1);
    b.gap(12).orb(6, 1, 4, 4.4).orb(6, 1, 4, 4.4, 0.5).bar(6, 1, 2, -2);
    b.run(10, 16).flag(3).e('slime', 7).trench(6, 3).bar(3, 1.4, 2, 2).run(6, 16).letter(3, 5).spikes(2, 2);
    b.pz('gem');
    b.home(17);
  });

  /* 1-7. A log the size of a house. Do not stop. */
  registerLevel('log-jam', { name: 'LOG JAM', biome: 'woods' }, (b) => {
    b.start(14, 13).chase('log', 97, -8, 236, 27);
    b.run(12, 13).spikes(6, 1).run(10, 15).e('slime', 7).run(8, 17).spikes(4, 2);
    b.gap(4).run(9, 16).letter(5, 3.4).run(6, 13).gap(4).run(9, 15).e('mushroom', 7).spikes(3, 1);
    b.gap(5).run(8, 17).spikes(3, 2).run(6, 14).gap(5).run(6, 14).spikes(2, 1).letter(4, 3.6);
    b.run(10, 17).flag(4).crate(5.6).sign(2.4, 'chase').spikes(8, 1);
    b.gap(5).run(7, 15).run(6, 12).e('slime', 4).gap(6).run(7, 13).spikes(3, 1).gap(4).cr(1, 0).run(8, 14).letter(4, 4.2).spikes(3, 2);
    b.run(8, 17).e('mushroom', 5).gap(4).run(5, 15).gap(4).run(5, 13).gap(4).run(5, 11).letter(2.5, 3);
    b.run(10, 14).flag(3).crate(5).spikes(7, 2);
    b.gap(6).run(6, 14).spikes(3, 1).run(7, 17).gap(5).run(3, 15).gap(5).run(3, 13).letter(1.5, 3.6).gap(6);
    b.run(12, 16).spikes(4, 3).run(8, 13).e('slime', 5).gap(6);
    b.run(4, 13).pz('double', 'stone', { sign: true });
    b.home(20);
  });

  /* 1-8. Outside the tree this time, where the wind lives. */
  registerLevel('canopy-climb', { name: 'CANOPY CLIMB', biome: 'woods', w: 26, h: 'tall' }, (b) => {
    b.tower();
    b.e('frog', 12).up(3, 12, 4).up(3, 18, 4).e('slime', 2).wind(-10, 0, 4, 12, 0, -150);
    b.up(3, 13, 2, 'c').up(1, 8, 2, '.').via(1, 5, 1.6).up(9, 3, 4).letter(2, 1.6).wallspikes(-1, 5, 3).up(3, 9, 3).fly('bird', 4, 5, -5, 9);
    b.up(2, 14, 5, '#').spikes(4, 1).e('slime', 1.5).up(3, 20, 3).up(3, 14, 3).flag(1.5);
    b.vault('tag', { sign: true });
    b.up(3, 8, 3, '.').sw(1.5, 5, 5, 3).up(3, 3, 3).letter(1.5).wind(6, -2, 3, 14, 0, -165).up(9, 14, 4).fly('bird', 0, 4, -8, 6).spikes(3, 1);
    b.up(3, 20, 4).up(3, 15, 2, 'c').up(3, 10, 2, 'c').up(3, 4, 4).e('frog', 2).letter(1, 4.2);
    b.up(3, 10, 3, '#').spikes(0, 1).up(3, 15, 4).flag(2);
    // Pushed about by gusts.
    b.vault('heavy', { sign: true });
    b.up(3, 20, 3).wind(-19, -4, 22, 16, -46, 0, 3.4).up(3, 14, 3).up(3, 8, 3).buzz(1.5, 2.2, 1.6, 0.4).up(3, 3, 3).up(3, 9, 3, '#').spikes(0, 1).letter(1.5, 4);
    b.up(3, 15, 3).up(3, 20, 3, '#').spikes(2, 1).up(3, 13, 3, '.').orb(1.5, -0.6, 3, 4).orb(1.5, -0.6, 3, 4, 0.5).up(5, 6, 4).letter(0.8, 4).fly('bird', 3, 5, -4, 10);
    b.up(3, 12, 8, '#').goal(5.5);
  });

  /* 1-9. Everything the woods know, on a timer. */
  registerLevel('old-mill', { name: 'THE OLD MILL', biome: 'woods', h: 40 }, (b) => {
    b.start(11, 17).run(6, 15).spikes(3, 1);
    b.gap(16).bk(1, 0, 3, { phase: 0 }).bk(6, 0.6, 3, { phase: 0.5 }).bk(11, 1.2, 3, { phase: 0 }).buzz(7.5, 4, 3, 0.4, 3);
    b.run(9, 14).crush(4.5, 7, 7, 2.6).e('slime', 7).letter(8, 4);
    b.pz('pair', { sign: true });
    b.gap(5).run(13, 17).crush(4, 7, 7, 2.4).crush(8, 7, 7, 2.4, 0.5).spikes(5.5, 1);
    b.run(10, 17).flag(3).sign(7, 'fork');
    b.fork((t) => {
      t.run(8, 16).bar(4, 0.5, 5, -3).gap(12).orb(6, 1, 4.2, 4.6).orb(6, 1, 4.2, 4.6, 0.5).letter(6, 6.4).run(6, 14).spikes(2, 2).gap(6).run(7, 15).e('hedgehog', 4);
    }, (t) => {
      t.run(10, 31).crush(3.5, 10.6, 10.6).crush(7, 10.6, 10.6).trench(9, 3).bk(0.5, 0, 3, { period: 2.4 }).bk(5, 0, 3, { period: 2.4, phase: 0.5 });
      t.run(8, 30).e('mushroom', 5).spikes(2, 1).letter(4, 5).trench(4, 3).run(8, 31).crush(4, 10.6, 10.6, 2.2);
    });
    b.run(10, 17).flag(4);
    b.pz('relay', { sign: true });
    b.gap(24).barrel(1.5, 2, 45, 5).sw(9.5, 12, 8, 3.2).sw(16, 12, 8, 3.2, 0.5).barrel(22, 4.6, 90, 5, { aims: [90, 0] }).buzz(12.7, 6, 0.5, 1.6, 2.4).letter(12.7, 5.6);
    b.run(5, 14).spikes(4, 1).gap(5).run(4, 12).bar(2, 4, 3, 2.2).gap(5).run(4, 10).crush(2, 7, 7, 2.2);
    b.pz('skeet', { sign: true });
    b.gap(12).cr(0.8, 0, 3, 4, -0.8).fly('bird', 6, 5, -5, 5);
    b.run(12, 15).spikes(2, 2).e('hedgehog', 7).spikes(9, 2).letter(10, 4.4).run(5, 12).gap(7);
    b.home(18);
  });

  /* 1-10. Boss */
  registerLevel('king-grin', { name: 'THE GRINNING KING', biome: 'woods', boss: 'KING GRIN' }, (b) => {
    b.arena('king', 27).crate(9).crate(18).sign(5.4, 'bossy').pl(5, 4, 4).pl(18, 4, 4).heart(13.5, 1);
  });
})(typeof window !== 'undefined' ? window : globalThis);
