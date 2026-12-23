/* World 4, levels 16-20: everything underfoot is slippery except wood. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 16. Learn the ice: wide landings first, then penguins. */
  registerLevel('slippery-slopes', { name: 'SLIPPERY SLOPES', biome: 'snow' }, (b) => {
    b.start(18, 17).h(8, 6).sign(14, 'ice');
    b.run(14, 15).h(3, 6);
    b.run(14, 17).h(3, 4);
    b.gap(3, 3);
    b.run(18, 17).e('penguin', 13).h(4, 4);
    b.run(10, 14).h(2, 5);
    b.gap(4, 4);
    b.run(12, 15).e('slime', 6).pl(4, 3, 4);
    b.gap(4, 3);
    b.run(9, 13).h(2, 4);
    b.gap(4, 3);
    b.run(18, 17).e('penguin', 6).e('penguin', 14).bl(7, 4, 4);
    b.run(12, 17).flag(6).heart(9);
    b.den(24, 13).e('penguin', 18);
    b.gap(12).mv(0.5, 0, 8, 0, 5).h(3, 5, 2, 1.4);
    b.run(12, 16).fly('bird', 6, 6).h(2, 5);
    b.run(8, 13).h(2, 4);
    b.gap(5, 4);
    b.run(14, 14).e('penguin', 9).pl(3, 4, 4);
    b.gap(5, 4);
    b.home(26).h(2, 6);
  });

  /* 17. Snowmen on every ridge. */
  registerLevel('snowball-pass', { name: 'SNOWBALL PASS', biome: 'snow' }, (b) => {
    b.start(14, 17).h(8, 4);
    b.run(18, 17).e('snowman', 14).h(4, 4);
    b.run(9, 14).h(2, 5);
    b.run(16, 17).e('penguin', 7).bl(9, 4, 4, 2, false).e('snowman', 11, 10);
    b.gap(4, 4);
    b.run(8, 15).gap(4, 3).run(9, 13).e('snowman', 7).h(1, 4);
    b.gap(5, 4);
    b.run(12, 16).spring(9).h(9, 4, 3, 0).bl(3, 8, 4, 2, false).prize(5, 8);
    b.run(12, 9).e('snowman', 9).h(2, 5);
    b.run(14, 17).flag(8).heart(11);
    b.gap(13).cr(1, 0, 3, 4).h(1.8, 3, 1.6, 4);
    b.run(16, 16).e('penguin', 5).e('snowman', 13).pl(4, 4, 4).pl(9, 7, 3);
    b.gap(13).mv(0.5, 0, 3, 0, 4.4).mv(7.5, 1, 2.5, 0, 4.4, 0.5).fly('bird', 6, 7, -5, 5).h(2, 4, 2, 2.8);
    b.run(7, 14).gap(5, 4).run(7, 12).e('snowman', 5).gap(5, 4);
    b.run(16, 15).e('penguin', 6).e('hedgehog', 12).pl(9, 4, 4);
    b.gap(5, 4);
    b.home(26).e('penguin', 8).h(2, 4);
  });

  /* 18. A frozen cave with icy water. */
  registerLevel('frozen-grotto', { name: 'FROZEN GROTTO', biome: 'icecave' }, (b) => {
    b.ceiling(6).start(14, 17).h(8, 4);
    b.ceiling(8).run(20, 17).spikes(13, 2).bat(7).h(3, 4).h(12.5, 3, 3.4);
    b.ceiling(6).run(9, 14).h(2, 5);
    b.gap(16).cr(1, 0, 4, 3.8).h(1.8, 4, 1.6, 3.8);
    b.run(14, 15).e('penguin', 8).h(2, 5);
    b.ceiling(9).pool(24, 7, 17).fly('fish', 7, -2.4, -4, 4).jelly(13, -4, 2).fly('fish', 19, -4.4, -4, 4).bl(12, -6, 3, 1, false).h(2, 5, -3.4, 1.8).h(15, 5, -2.6, 1.6).prize(22.5, -7);
    b.ceiling(8).run(14, 17).flag(7).heart(10);
    b.ceiling(5).run(18, 17).e('penguin', 6).bat(9).bat(13).pl(5, 4, 4).pl(11, 4, 4);
    b.gap(5, 4);
    b.run(8, 15).gap(5, 4).run(8, 13).h(2, 4);
    b.ceiling(3).gap(13).mv(0.5, 0, 9, 0, 5).bat(6).h(3, 5, 2, 1.6);
    b.run(10, 13).spring(7).h(7, 3, 3, 0);
    b.run(14, 7).e('hedgehog', 8).h(3, 3);
    b.ceiling(5).run(20, 17).spikes(8, 2).spikes(15, 2).e('slime', 12).h(7.5, 3, 3.4).h(14.5, 3, 3.4);
    b.gap(5, 4);
    b.home(26).e('penguin', 8).h(2, 4);
  });

  /* 19. The last climb, under the northern lights. */
  registerLevel('aurora-peak', { name: 'AURORA PEAK', biome: 'aurora' }, (b) => {
    b.start(14, 17).h(8, 4);
    b.run(16, 17).e('penguin', 10).h(3, 4);
    b.run(6, 14).run(7, 11).h(1, 5);
    b.gap(5, 4);
    b.run(14, 13).e('snowman', 11).e('hedgehog', 6).pl(3, 4, 5);
    b.gap(16).cr(1, 0, 4, 3.8).h(1.8, 4, 1.6, 3.8).fly('bird', 8, 7, -6, 6);
    b.run(10, 14).spring(7).h(7, 4, 3, 0);
    b.run(12, 7).e('penguin', 7).h(2, 5);
    b.gap(5, 4);
    b.run(8, 9).e('snowman', 6).gap(5, 4).run(8, 11).h(2, 4);
    b.run(14, 17).flag(8).heart(11);
    b.pool(18, 7, 17).jelly(6, -3.6, 1.8).jelly(12, -3.6, 1.8, 2.4).h(2, 7, -3.4, 2.2).prize(16.5, -7);
    b.run(12, 16).fly('bird', 6, 6).e('penguin', 7);
    b.gap(17).mv(0.5, 0, 4, 0, 4.4).mv(9, 1, 4, 0, 4.4, 0.5).bee(b.o + 8, 10.4, 1, 1, 2.8).h(2, 5, 2, 3);
    b.run(9, 14).e('snowman', 7);
    b.gap(4, 3).run(6, 12).gap(4, 3).run(6, 10).h(1, 4);
    b.gap(9).mv(3, 0, 0, -4, 4.4).h(4.5, 3, 2, 0);
    b.run(14, 7).e('hedgehog', 5).e('penguin', 11).pl(4, 4, 4);
    b.gap(6, 5);
    b.home(26).h(2, 5);
  });

  /* 20. Boss, and Peppermint */
  registerLevel('grumble-yeti', { name: 'THE SUMMIT', biome: 'aurora', boss: 'GRUMBLE THE YETI', finale: true }, (b) => {
    b.arena('yeti', 30).block(26, 10, 4, 7).pl(4, 4, 4).pl(15, 4, 4).heart(12.5, 1);
    b.level.boss.x = 20 * 16; b.level.boss.max = 24.6 * 16;
    b.level.peppermint = { x: 28 * 16, y: 10 * 16 };
  });
})(typeof window !== 'undefined' ? window : globalThis);
