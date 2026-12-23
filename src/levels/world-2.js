/* World 2, levels 6-10: sand, coconuts and plenty of swimming. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 6. Beach walk with crabs, then the first real swim. */
  registerLevel('sandy-paws', { name: 'SANDY PAWS', biome: 'beach' }, (b) => {
    b.start(15, 17).h(8, 4);
    b.run(18, 17).e('crab', 10).h(3, 4);
    b.run(8, 15).h(2, 4);
    b.run(6, 17).sign(3, 'swim');
    b.pool(18, 5).h(3, 4, -2.5, 1.5).h(10, 4, -3.6, 1.5); // honey leads you under
    b.run(14, 17).e('crab', 7).pl(4, 3, 4).pl(9, 6, 3);
    b.gap(4, 4);
    b.run(12, 16).e('crab', 6).h(2, 5);
    b.pool(22, 7, 17).fly('fish', 11, -3.5, -7, 7).bl(9, -4, 3, 1, false).h(3, 4, -2, 1.4).h(14, 4, -4.4, 1.4).prize(10.5, -7);
    b.run(12, 17).flag(6).h(8, 3);
    b.run(6, 14).h(1, 4);
    b.gap(5, 4);
    b.run(5, 14).gap(5, 4).run(5, 12).h(1, 3);
    b.run(16, 17).e('crab', 5).e('crab', 11).bl(6, 4, 4).heart(8, 5);
    b.pool(16, 5).fly('fish', 5, -2.4, -3, 9).h(3, 6, -2, 1.8);
    b.run(6, 16).h(1, 4);
    b.gap(12).mv(0.5, 0, 8, 0, 5).h(3, 5, 2, 1.4).fly('bird', 6, 6, -5, 5);
    b.run(12, 16).e('crab', 6);
    b.home(24).h(2, 5);
  });

  /* 7. Monkeys in the palms. */
  registerLevel('monkey-business', { name: 'MONKEY BUSINESS', biome: 'beach' }, (b) => {
    b.start(14, 17).h(8, 4);
    b.run(18, 17).e('monkey', 13).h(4, 4);
    b.run(7, 14).h(1, 5);
    b.run(18, 17).pl(3, 3, 3).pl(7, 6, 4).e('monkey', 15).h(10, 3);
    b.gap(4, 4);
    b.run(5, 15).gap(4, 3).run(8, 13).e('monkey', 6);
    b.gap(5, 4);
    b.run(14, 16).e('crab', 7).spring(11).h(11, 3, 3, 0).bl(4, 8, 6, 2).prize(6, 8);
    b.run(10, 11).h(2, 5);
    b.pool(16, 6, 17).fly('fish', 8, -3.2, -5, 5).h(3, 6, -2.6, 1.8);
    b.run(12, 17).flag(6);
    b.run(16, 17).bl(6, 3, 4).e('monkey', 8, 10).e('crab', 13);
    b.gap(14).mv(0.5, 0, 4, 0, 4.4).mv(8, 1, 3, 0, 4.4, 0.5).h(2, 4, 2, 3);
    b.run(10, 15).e('monkey', 7).heart(9);
    b.gap(4, 3).run(4, 12).gap(4, 3).run(4, 10).gap(5, 4);
    b.run(12, 13).e('monkey', 9).e('crab', 4).pl(3, 4, 5);
    b.gap(6, 5);
    b.home(24).e('crab', 5).h(2, 5);
  });

  /* 8. A deep lagoon: mostly swimming, with fish that leap. */
  registerLevel('leaping-lagoon', { name: 'LEAPING LAGOON', biome: 'beach' }, (b) => {
    b.start(14, 17).h(8, 4);
    b.pool(10, 4).leap(5, 4).h(2, 5, -1.6, 1.6);
    b.run(6, 16).h(1, 4);
    b.pool(26, 7, 17).fly('fish', 7, -2.4, -5, 5).jelly(13, -4, 2).fly('fish', 20, -4.6, -5, 5).h(3, 5, -3.6, 1.6).h(16, 5, -2.2, 1.7).bl(12, -6, 3, 1, false);
    b.run(6, 17).h(1, 4);
    b.pool(8, 4).leap(2.5, 5).leap(5.5, 5, 2.9).pl(2, 2, 4);
    b.run(8, 15).e('crab', 4).h(2, 4);
    // Under the wall: the only way on is through the water.
    b.pool(24, 8, 16).bl(8, 6, 8, 9, false).jelly(4.5, -4, 2).jelly(12, -5.6, 1.1, 2.6).jelly(19.5, -4, 2, 2.6).h(2, 4, -2, 1.5).h(9, 5, -5.8, 1.5).h(17, 4, -2.6, 1.4).prize(6.5, -8);
    b.run(12, 16).flag(5).heart(9);
    b.moat(5, 4).leap(2.5, 5);
    b.run(5, 15).moat(5, 4).leap(2.5, 5, 2.7).run(6, 14).h(1, 4);
    b.pool(20, 7, 17).leap(4, 5).leap(15, 5, 2.8).jelly(10, -3.4, 1.8).h(2, 5, -4.4, 1.5).h(11, 5, -4.4, 1.5);
    b.run(12, 16).e('crab', 6).pl(4, 3, 4);
    b.moat(12).mv(0.5, 0, 8, 0, 5).leap(4, 5).leap(9, 5, 2.9).h(3, 5, 2, 1.4);
    b.home(24).h(2, 5);
  });

  /* 9. Everything from the coast at sunset, faster. */
  registerLevel('sunset-reef', { name: 'SUNSET REEF', biome: 'sunset' }, (b) => {
    b.start(13, 17).h(8, 4);
    b.gap(14).cr(1, 0, 4, 3.3).h(1.8, 4, 1.6, 3.3);
    b.run(12, 16).e('crab', 6).spikes(9, 1).h(8, 3, 3.2);
    b.run(6, 13).h(1, 4);
    b.moat(5, 4).leap(2.5, 7);
    b.run(12, 14).e('monkey', 9).h(2, 4);
    b.pool(20, 7, 17).fly('fish', 6, -2, -4, 10).jelly(10, -4.4, 1.6).h(3, 7, -3.4, 2.1);
    b.run(9, 15).spring(6).h(6, 4, 3, 0);
    b.run(10, 8).fly('bird', 5, 5, -5, 5).h(2, 5);
    b.gap(5, 4);
    b.run(5, 10).gap(5, 4).run(5, 12).h(1, 3);
    b.run(12, 17).flag(6).heart(9);
    b.moat(13).mv(0.5, 0, 3.6, 0, 4.2).mv(8, 1, 2, 0, 4.2, 0.5).leap(6.6, 6).h(2, 4, 2, 2.8);
    b.run(14, 16).e('crab', 5).e('monkey', 11).pl(3, 4, 4).pl(8, 7, 3);
    b.pool(24, 8, 17).bl(9, 5, 5, 9, false).jelly(5, -4, 2).jelly(18, -4, 2, 2.5).fly('fish', 12, -6, -3, 4).h(2, 4, -3, 1.5).h(10, 3, -5.4, 1.5).h(16, 5, -2.4, 1.4).prize(21, -8);
    b.run(6, 16);
    b.gap(17).cr(1, 0, 4, 4, 1).h(1.8, 4, 2, 4).fly('bird', 9, 9, -6, 6);
    b.run(10, 12).e('crab', 5).h(2, 5);
    b.gap(6, 5);
    b.home(24).e('crab', 5).h(2, 5);
  });

  /* 10. Boss */
  registerLevel('captain-pinch', { name: "CAPTAIN'S COVE", biome: 'beach', boss: 'CAPTAIN PINCH' }, (b) => {
    b.arena('pinch', 27).pl(4, 4, 4).pl(19, 4, 4).heart(13.5, 1);
  });
})(typeof window !== 'undefined' ? window : globalThis);
