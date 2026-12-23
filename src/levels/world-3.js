/* World 3, levels 11-15: the original's purple dusk, bats and crystal caves. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 11. Hedgehogs: the first enemy you must not stomp. */
  registerLevel('prickly-path', { name: 'PRICKLY PATH', biome: 'dusk' }, (b) => {
    b.start(14, 17).h(8, 4).sign(11, 'spiky');
    b.run(16, 17).e('hedgehog', 9).h(8, 3, 3.4);
    b.run(5, 14).h(1, 3).run(5, 11).h(1, 3); // stepped pillar, as in the footage
    b.run(10, 11).e('slime', 5).h(2, 5);
    b.gap(5, 4);
    b.run(3, 13).gap(4, 3).run(3, 13).gap(4, 3);
    b.run(18, 17).e('hedgehog', 5).e('hedgehog', 12).pl(3, 4, 4).pl(9, 4, 4);
    b.gap(4, 3);
    b.run(12, 15).fly('bird', 6, 6).e('mushroom', 6).h(2, 5);
    b.run(12, 17).flag(6).heart(9);
    b.den(24, 13).e('hedgehog', 17);
    b.run(4, 14).run(4, 11).run(8, 8).h(2, 4).fly('bird', 8, 5, -5, 7);
    b.gap(5, 4);
    b.run(12, 12).e('hedgehog', 6).pl(4, 3, 4);
    b.gap(12).mv(0.5, 0, 8, 0, 5).h(3, 5, 2, 1.4).buzz(6, 4.6, 2, 0.6, 3);
    b.run(14, 15).e('hedgehog', 4).e('slime', 10);
    b.gap(6, 5);
    b.home(24).e('hedgehog', 5).h(2, 2);
  });

  /* 12. High branches, bats and springs. */
  registerLevel('batty-boughs', { name: 'BATTY BOUGHS', biome: 'dusk' }, (b) => {
    b.start(14, 17).h(8, 4);
    b.run(18, 17).bl(5, 6, 6, 2, false).bat(8, 3.4).h(3, 5).e('slime', 14);
    b.run(9, 16).spring(6).h(6, 4, 3, 0);
    b.run(12, 9).h(2, 5).e('frog', 7);
    b.gap(5, 4);
    b.run(4, 9).gap(4, 3).run(4, 11).h(0.6, 3);
    b.run(16, 17).bl(4, 7, 8, 2).bat(6, 4.4).bat(10, 4.4).h(4, 5);
    b.gap(4, 3);
    b.run(8, 16).spring(5);
    b.gap(6).pl(1, 6, 4);
    b.run(8, 9).e('hedgehog', 4).h(2, 4, 3.4);
    b.run(12, 17).flag(6).heart(9);
    b.gap(15).cr(1, 0, 4, 3.4).h(1.8, 4, 1.6, 3.4).fly('bird', 7, 6, -6, 6);
    b.run(10, 15).spring(7).h(7, 4, 3, 0).bl(1, 8, 4, 2, false).prize(3, 8);
    b.run(14, 8).bl(4, 5, 7, 1, false).bat(7, 3.2).e('mushroom', 10).h(2, 5);
    b.gap(5, 4);
    b.run(4, 10).gap(5, 4).run(4, 12).gap(5, 4);
    b.run(18, 15).pl(1, 4, 3).bl(5, 7, 9, 2).bat(7, 4.4).bat(11, 4.4).e('hedgehog', 9);
    b.gap(6, 5);
    b.home(24).e('slime', 5).h(2, 5);
  });

  /* 13. A crystal cave: spikes, crumbling ledges and an underground lake. */
  registerLevel('crystal-deep', { name: 'CRYSTAL DEEP', biome: 'crystal' }, (b) => {
    b.ceiling(6).start(14, 17).h(8, 4);
    b.ceiling(8).run(16, 17).spikes(5, 2).spikes(11, 2).h(4.5, 3, 3.4).h(10.5, 3, 3.4);
    b.ceiling(5).run(6, 14).h(1, 4);
    b.gap(17).cr(1, 0, 4, 4).h(1.8, 4, 1.6, 4).bat(8);
    b.run(10, 14).e('slime', 5).h(2, 5);
    b.ceiling(7).run(14, 17).bat(5).bat(9).e('hedgehog', 10).pl(4, 4, 4);
    b.ceiling(9).pool(22, 7, 17).jelly(6, -3.6, 1.8).jelly(12, -3.6, 1.8, 2.6).jelly(17, -3.6, 1.8, 2.2).h(2, 9, -3.4, 2.1).prize(20.5, -7);
    b.ceiling(8).run(12, 17).flag(6).heart(9);
    b.ceiling(3).run(9, 16).spring(6).h(6, 4, 3, 0);
    b.run(9, 9).e('frog', 5).h(2, 5);
    b.gap(12).mv(0.5, 0, 8, 0, 5).bat(6).h(3, 5, 2, 1.4);
    b.run(10, 10).spikes(5, 1).h(4.5, 3, 3.2);
    b.gap(4, 3).run(4, 12).gap(4, 3).run(4, 14);
    b.ceiling(6).run(18, 17).e('hedgehog', 5).spikes(9, 2).e('hedgehog', 14).pl(3, 4, 4).pl(11, 4, 4);
    b.gap(14).cr(1, 0, 3, 4.6).bat(7).h(1.8, 3, 1.6, 4.6);
    b.run(8, 16).h(2, 4);
    b.home(22).h(2, 5);
  });

  /* 14. A long downhill dash through the harvest. */
  registerLevel('harvest-dash', { name: 'HARVEST DASH', biome: 'dusk' }, (b) => {
    b.start(12, 9).h(7, 4);
    b.run(8, 11).h(1, 5).run(12, 13).e('slime', 6).h(2, 5);
    b.gap(4, 4);
    b.run(12, 14).e('mushroom', 5).e('slime', 9);
    b.gap(5, 4);
    b.run(10, 15).fly('bird', 5, 6).h(2, 5);
    b.gap(12).mv(0.5, 0, 8, 0, 4.4).h(3, 5, 2, 1.4);
    b.run(14, 16).e('hedgehog', 5).spring(9).h(9, 4, 3, 0).e('slime', 12);
    b.run(6, 10).h(1, 4).gap(5, 4).run(5, 10).h(1, 3).gap(5, 4);
    b.run(14, 13).e('hedgehog', 4).e('hedgehog', 10).pl(3, 4, 3).pl(8, 4, 3);
    b.run(12, 17).flag(6).heart(9);
    b.den(20, 13).e('slime', 16);
    b.gap(17).mv(0.5, 0, 4, 0, 4.4).mv(9, 1, 4, 0, 4.4, 0.5).fly('bird', 8, 7, -7, 7).h(2, 5, 2, 3);
    b.run(6, 14).gap(4, 3).run(4, 12).gap(4, 3).run(4, 10).h(0.6, 3);
    b.gap(13).cr(1, 0, 3, 4).h(1.8, 3, 1.6, 4).buzz(7, 4.4, 2, 0.8, 3);
    b.run(12, 11).e('mushroom', 5).e('hedgehog', 9);
    b.gap(5, 4);
    b.run(8, 14).e('slime', 4);
    b.home(24).h(2, 5);
  });

  /* 15. Boss */
  registerLevel('baron-hoot', { name: 'THE OLD OAK', biome: 'dusk', boss: 'BARON HOOT' }, (b) => {
    b.arena('hoot', 27).pl(4, 4, 4).pl(19, 4, 4).heart(13.5, 1);
  });
})(typeof window !== 'undefined' ? window : globalThis);
