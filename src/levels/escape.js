/* The opening: Pixel Bear breaks out of the aliens' laboratory with a power
 * they never meant to give him. Played once before the map, or any time from
 * the title. Normal gravity; double jump = 5 rows up, 7 columns across. */
(function (root) {
  'use strict';
  const { registerLevel, TILE: T } = root.PBA;

  registerLevel('the-escape', { name: 'THE ESCAPE', biome: 'station', gravity: 1, force: true, intro: true, extra: true, test: true }, (b) => {
    b.ceiling(3);
    // The laboratory: two bears in tanks, two scientists.
    b.start(29, 17).sign(7.6, 'move').sign(11.4, 'force').sign(22.6, 'jump').sign(27, 'double').e('alien', 14).e('alien', 18);
    b.level.spawn = { x: 6 * T, y: 17 * T };
    b.level.lab = { tank: 6 * T, pep: 21 * T, screen: 13.5 * T, y: 17 * T };
    // A wall one crate too high.
    b.run(12, 17).crate(3).sign(6, 'crate');
    b.run(11, 11).flag(3).sign(7, 'charge');
    // Guards with guns: send the shots back, or throw one at the other.
    b.run(17, 11).sign(2, 'shots').e('guard', 13);
    b.run(9, 14).e('guard', 6).e('alien', 3);
    // Something has to stay on the plate.
    b.run(17, 17).crate(3).plate(8, 1).sign(5, 'plate').run(4, 17).bl(0, 14, 4, 10).door(2, 4, 1);
    b.run(10, 17).flag(3).crate(6).crate(8);
    // Too wide to jump: throw yourself a stepping stone.
    b.trench(13, 3).run(8, 17).e('guard', 6);
    // Their traps are your hammers.
    b.run(22, 17).sign(1, 'grab').crush(6, 8, 8, 2.6).crush(12, 8, 8, 2.6, 0.5).e('alien', 16).e('guard', 19);
    b.run(9, 17).flag(3);
    // The hangar: turn the gun round, then hold two plates down at once.
    b.run(24, 17).crate(3).turret(12, 0, -1, 1.1).bl(15, 4, 4, 1).e('guard', 17, 4).crate(20).e('alien', 18).fly('ufo', 9, 9, -6, 8);
    b.run(12, 17).plate(4, 2).plate(8, 2).sign(1, 'two').run(4, 17).bl(0, 14, 4, 10).door(2, 4, 2, 2);
    b.run(14, 17).goal(9);
  });
})(typeof window !== 'undefined' ? window : globalThis);
