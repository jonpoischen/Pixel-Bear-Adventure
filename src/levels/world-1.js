/* World 1, levels 2-5. (Level 1 is whispering-woods.js.) */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 2. Birds, and the tall pillars of the original. */
  registerLevel('birdsong-hill', { name: 'BIRDSONG HILL', biome: 'woods' }, (b) => {
    b.start(14, 17).h(8, 4);
    b.run(9, 15).h(2, 5);
    b.run(18, 17).fly('bird', 10, 6, -5, 6).h(4, 3).pl(12, 3, 4);
    b.gap(3, 3);
    b.run(12, 16).e('slime', 7).h(3, 3);
    b.run(5, 12).h(1, 3); // tall step: double jump
    b.run(5, 8).h(1, 3).fly('bird', 9, 4, -4, 8);
    b.run(10, 13).h(3, 4);
    b.gap(4, 4);
    b.run(3, 12).h(0.5, 2);
    b.gap(4, 3);
    b.run(3, 10).h(0.5, 2).fly('bird', 5, 5, -7, 7);
    b.gap(4, 3);
    b.run(3, 12).h(0.5, 2);
    b.gap(4, 4);
    b.run(20, 17).e('mushroom', 7).e('slime', 14).bl(5, 4, 4).bl(11, 7, 4).heart(16.5, 1);
    b.run(12, 17).flag(6);
    b.den(24, 13).e('mushroom', 18);
    b.gap(6, 5);
    b.run(6, 16).h(1, 4);
    b.gap(12).mv(0.5, 0, 8, 0, 5).h(3, 5, 2, 1.4).fly('bird', 6, 6, -5, 5);
    b.run(14, 15).e('slime', 6).pl(3, 3, 3).pl(8, 6, 4);
    b.gap(4, 3);
    b.run(4, 12).gap(4, 3).run(4, 10).fly('bird', 2, 5, -6, 8).gap(5, 4);
    b.run(6, 13).h(1, 4);
    b.home(24).h(2, 5);
  });

  /* 3. Frogs and springs: the most vertical of the woods. */
  registerLevel('hopping-hollow', { name: 'HOPPING HOLLOW', biome: 'woods' }, (b) => {
    b.start(15, 17).h(8, 4);
    b.run(18, 17).e('frog', 10).h(4, 4);
    b.run(10, 15).h(2, 5);
    b.run(14, 17).spring(8).h(8, 1, 3).h(8, 1, 5).h(8, 1, 6.4); // first spring, straight up to a ledge
    b.run(8, 11).h(2, 4);
    b.run(16, 17).e('frog', 8).e('frog', 13);
    b.gap(4, 4);
    b.run(8, 16).spring(5);
    b.run(10, 10).e('slime', 5).h(2, 5);
    b.gap(5, 4);
    b.run(5, 10).h(1, 3);
    b.run(13, 17).flag(7).h(9, 3);
    b.pool(12, 3).h(2, 5, -1.4, 1.8); // a first, harmless pond
    b.run(14, 17).e('frog', 7).bl(4, 4, 3).bl(9, 7, 3);
    b.gap(3, 3);
    b.run(4, 15).gap(4, 3).run(4, 13).gap(4, 3).run(6, 13).spring(3.5);
    b.run(12, 7).e('mushroom', 6).h(2, 6).pl(4, 4, 4).prize(6, 5);
    b.gap(5, 4);
    b.run(6, 9).h(1, 4);
    b.gap(10).mv(0.5, 0, 6, 0, 4.4).h(3, 4, 2, 1.4).buzz(5, 5, 1, 1, 2.8);
    b.run(12, 12).e('frog', 6).h(3, 4).heart(10);
    b.gap(4, 3);
    b.home(24).e('frog', 5).h(2, 5);
  });

  /* 4. Into the original's brown brick caves. */
  registerLevel('mossy-cavern', { name: 'MOSSY CAVERN', biome: 'mossy' }, (b) => {
    b.ceiling(6).start(14, 17).h(8, 4);
    b.ceiling(8).run(16, 17).bat(9).h(3, 5);
    b.ceiling(9).run(8, 15).h(2, 4);
    b.ceiling(7).run(12, 17).e('slime', 6).spikes(9, 1).h(8, 3, 3);
    b.gap(5, 4);
    b.run(10, 16).bat(5).h(2, 4);
    b.ceiling(5).gap(15).cr(1, 0, 4, 3.4).h(1.8, 4, 1.6, 3.4); // crumbling ledges
    b.run(10, 16).h(3, 4);
    b.ceiling(8).run(14, 17).e('mushroom', 5).e('mushroom', 10).spikes(7, 1).heart(12);
    b.run(12, 17).flag(6);
    b.ceiling(5).run(8, 14).h(2, 4);
    b.run(8, 11).bat(5).h(2, 4);
    b.run(14, 17).e('frog', 9).spring(4).bl(8, 6, 4).prize(10, 6);
    b.ceiling(8).run(18, 17).spikes(4, 2).spikes(10, 2).bat(8).h(3.5, 3, 3.4).h(9.5, 3, 3.4);
    b.gap(4, 3);
    b.run(4, 15).gap(4, 3).run(4, 13);
    b.ceiling(4).gap(13).cr(1, 0, 3, 4, 1).h(2, 3, 2, 4).bat(6);
    b.run(12, 11).e('slime', 6).h(2, 6);
    b.gap(5, 4);
    b.ceiling(6).run(12, 15).bat(6).e('mushroom', 8);
    b.home(22).h(2, 5);
  });

  /* 5. Boss */
  registerLevel('king-grin', { name: 'THE GRINNING KING', biome: 'woods', boss: 'KING GRIN' }, (b) => {
    b.arena('king', 27).pl(5, 4, 4).pl(18, 4, 4).heart(13.5, 1);
  });
})(typeof window !== 'undefined' ? window : globalThis);
