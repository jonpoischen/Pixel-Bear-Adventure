/* World 2: Coconut Coast. Sand, water, coconuts and barrels over the sea. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 2-1. Over the sand or through the flooded tunnel. */
  registerLevel('sandy-paws', { name: 'SANDY PAWS', biome: 'beach', h: 40 }, (b) => {
    b.start(11, 17).run(14, 17).e('crab', 6).e('crab', 11).run(7, 15).spikes(3, 2);
    b.pz('herd', { sign: true });
    b.gap(5).run(9, 17).e('crab', 4).letter(7, 4.4).spikes(6, 2);
    b.pool(14, 6).fly('fish', 7, -2.4, -4, 5).leap(4, 4).leap(10, 4, 2.9).sign(-0.5, 'swim');
    b.run(10, 16).flag(4).e('crab', 7).sign(2, 'fork');
    b.fork((t) => {
      t.run(8, 17).e('monkey', 6).gap(5).run(4, 15).spikes(1, 1).gap(5).run(9, 16).e('crab', 5).e('monkey', 7).letter(4.5, 4.4).gap(4).run(6, 14).spikes(2, 2);
    }, (t) => {
      t.run(4, 31).pool(18, 6, 31).jelly(5, -3, 1.8).jelly(11, -3, 1.8, 2.2).fly('fish', 14, -4.4, -4, 3).bl(8, 3, 2, 5).letter(9, -4.6).run(5, 30).e('crab', 3);
      t.pool(12, 6, 31).leap(3, 4).leap(8.5, 4, 2.1);
    }, { low: 30 });
    b.run(11, 17).flag(4).e('crab', 8);
    b.pz('bridge');
    b.gap(5).run(3, 15).gap(5).run(3, 13).spikes(2, 1).gap(6).run(4, 14).letter(2, 4.4);
    b.pz('weight');
    b.moat(15).cr(1.4, 0, 3, 4.4).leap(4.6, 5, 2.2).leap(9, 5, 2.6);
    b.run(9, 16).e('crab', 4).spikes(6, 2).run(5, 13).e('monkey', 3).letter(1.5, 4.4).gap(7);
    b.home(18);
  });

  /* 2-2. Up a palm as tall as a church, past everyone who lives in it. */
  registerLevel('monkey-business', { name: 'MONKEY BUSINESS', biome: 'beach', w: 26, h: 'tall' }, (b) => {
    b.tower(); b.block(12, b.row - 70, 2, 62); // the trunk splits the climb in two
    b.e('crab', 14).up(3, 5, 4).up(3, 9, 3).up(3, 4, 4).e('monkey', 1).up(3, 9, 3).letter(1.5).up(3, 3, 3).up(3, 8, 4).spikes(3, 1).up(3, 3, 4).e('crab', 2);
    b.up(3, 9, 3).up(3, 4, 3, 'c').up(3, 8, 4, '#').spikes(0, 1).flag(2.4);
    b.up(3, 3, 4).e('monkey', 1).up(3, 9, 3).buzz(-2, 2, 2, 0.4).up(3, 4, 3).spring(1.4).up(7, 8, 4).letter(2.5, 4).up(3, 3, 3).wallspikes(-1, 6, 4).up(3, 7, 2, 'c').up(3, 3, 4).e('crab', 2);
    b.up(3, 8, 4).e('monkey', 3).up(3, 3, 3).up(3, 8, 4, '#').spikes(0, 1).flag(2.5);
    // Over the crown and across to the far side.
    b.up(3, 4, 3).up(3, 9, 3).up(3, 5, 3, '.').mv(1, 0, 13, 0, 5).buzz(8, 1.4, 3, 0.6, 2.6).via(10, 1, 2).letter(9.5, 3.6).up(1, 20, 4).e('monkey', 3);
    b.vault('loft', { sign: true });
    b.up(3, 15, 3).up(3, 20, 3, 'c').up(3, 15, 4, '#').spikes(3, 1).up(3, 20, 4).e('crab', 2).letter(3, 4.4).up(3, 15, 3).fly('bird', 2, 4, -10, 6).up(3, 20, 3).up(3, 14, 4, '#').spikes(0, 1);
    b.vault('gem');
    b.up(3, 8, 3).up(3, 13, 8, '#').goal(5.5).letter(1, 4);
  });

  /* 2-3. Skipping across a lagoon where everything jumps. */
  registerLevel('leaping-lagoon', { name: 'LEAPING LAGOON', biome: 'beach' }, (b) => {
    b.start(11, 17);
    b.moat(20).pl(2, 0, 2).pl(7, 1, 2).pl(12, 0, 2).pl(16.5, 1, 2).leap(5.5, 5).leap(10.5, 5, 2.1).leap(15, 5, 2.7).letter(7.8, 4.6);
    b.run(7, 16).e('crab', 4);
    b.pz('gems', { sign: true });
    b.moat(22).cr(1, 0, 5, 4.1).leap(4.1, 5, 1.9).leap(8.2, 5, 2.3).leap(12.3, 5, 1.9).leap(16.4, 5, 2.3).leap(20.4, 5, 2);
    b.run(8, 15).e('monkey', 6).spikes(3, 1);
    b.pz('bowl');
    b.pool(24, 8, 16).bl(8, 6, 8, 9).jelly(4.5, -4, 2).jelly(12, -5.6, 1.1, 2.2).jelly(19.5, -4, 2, 2.6).spikes(9, 6, -3).fly('fish', 12, -6.6, -3, 3).letter(12, -7);
    b.run(10, 16).flag(5);
    b.pz('sniper', { sign: true });
    b.moat(26).orb(6, 1.4, 4, 4.4).orb(6, 1.4, 4, 4.4, 0.5).leap(6, 4, 2.4).pl(12.4, 1, 2).orb(20, 1.4, 4, -4).orb(20, 1.4, 4, -4, 0.5).leap(20, 4, 2.2).letter(20, 6.8);
    b.run(6, 15).spikes(2, 2);
    b.moat(16).mv(0.5, 0, 5, 0, 3.6).mv(12.4, 0, -4, 0, 3.6).leap(3, 6, 2).leap(8, 6, 2.6).leap(13.4, 6, 2.2).buzz(8, 5, 2, 0.6);
    b.run(9, 16).flag(3).e('crab', 6).letter(7, 4.6);
    b.moat(18).bk(1, 0, 2, { period: 2.6 }).bk(5, 1, 2, { period: 2.6, phase: 0.5 }).bk(9, 2, 2, { period: 2.6 }).bk(13, 1, 2, { period: 2.6, phase: 0.5 }).leap(3.8, 5).leap(8, 6, 2.1).leap(12, 6, 2.6).leap(16.4, 5, 2.2);
    b.run(8, 15).e('crab', 5).letter(3, 5).spikes(7, 1).gap(5);
    b.home(17);
  });

  /* 2-4. Barrels bobbing over open water. */
  registerLevel('barrel-bay', { name: 'BARREL BAY', biome: 'sunset', h: 30 }, (b) => {
    b.start(11, 17);
    b.moat(26).barrel(2.5, 1, 45, 5, { ay: 2, period: 2.4 }).barrel(9, 7, -45, 5, { aims: [-45, 0, 45, 0], beat: 0.5 }).barrel(17, 7, 0, 5, { ay: 6, period: 3 }).leap(13, 7, 2.2).leap(21.5, 7, 2.6).letter(13, 7.4);
    b.run(7, 15).e('crab', 4).spikes(5, 1);
    b.pz('dash', { sign: true });
    b.moat(20).barrel(2, 2, 90, 7, { ax: 5, period: 3.2 }).barrel(7, 10.4, 0, 6, { ax: 3, period: 2.6 }).bar(13.4, 10.4, 3, 1.9).barrel(17.5, 10, -90, 5, { aims: [-90, 180], beat: 0.7 }).letter(10.4, 10.6);
    b.run(10, 17).flag(3).e('monkey', 7);
    b.pz('double');
    b.moat(30).barrel(2, 2, 45, 4, { auto: true }).barrel(6.6, 6.6, -45, 4, { auto: true }).barrel(11.2, 2, 45, 4, { auto: true }).barrel(15.8, 6.6, 0, 5, { aims: [90, 0, -90, 0], beat: 0.4 }).fly('bird', 18.5, 9, -4, 4).barrel(23, 6.6, 0, 5, { ay: 5, period: 2.4 }).letter(15.8, 11).via(15.8, 6.6, 1.2);
    b.run(6, 14).spikes(1, 1).spikes(5, 1).gap(4).run(9, 16).flag(2).e('crab', 6);
    b.pz('ram');
    b.gap(34).barrel(2, 3, 0, 6, { ay: -5, period: 2.8 }).buzz(6, 5.5, 0, 2.4, 1.9).barrel(11, 8, -90, 5, { ax: 4, period: 3 }).barrel(13, 1, 45, 6, { ax: 3, period: 3, phase: 0.5 }).letter(19, 8).barrel(22, 7, 0, 6, { aims: [180, 90, 0, -90], beat: 0.45 }).bar(26.5, 7, 2, 1.5).barrel(30.5, 7, -45, 3);
    b.run(8, 15).e('crab', 3).spikes(5, 2).gap(6).run(5, 13).letter(2.5, 4.8).gap(6);
    b.home(17);
  });

  /* 2-5. All under water, all the way down and round. */
  registerLevel('tidal-caves', { name: 'TIDAL CAVES', biome: 'tidecave', w: 40, h: 88 }, (b) => {
    b.tower({ top: 9, x: 5, back: true, floor: 4 }); b.level.exact = true;
    b.block(2, 0, 36, 3).fill(7, 9, 31, 59, 4).fill(3, 11, 4, 57, 4).fill(2, 11, 1, 57, 4);
    // Everything below the start is flooded (tile 4 is water).
    b.block(2, 16, 30, 2).at(2, 16, 30).spikes(10, 3).spikes(18, 3).jelly(8, 3, 2, 2.6).jelly(16, 3.4, 2, 2.2).fly('fish', 24, 2.6, -5, 5).via(6, 4).via(15, 4).letter(24, 1.4).via(33, 1);
    b.block(9, 25, 29, 2).at(9, 25, 29).spikes(6, 2).spikes(16, 2).spikes(4, 3, 6).spikes(12, 3, 6).fly('fish', 10, 3, -4, 4).fly('fish', 20, 3.4, -5, 5).via(23, 3).via(13, 3).via(4, 3).jelly(1, 3, 2, 2.4).via(-4, 1);
    b.at(2, 34, 26).block(2, 34, 26, 2).flag(3).jelly(9, 3.4, 2.4, 2).jelly(13, 3.4, 2.4, 2, 0.5).jelly(17, 3.4, 2.4, 2.2).letter(11, 1.4).spikes(20, 4).via(22, 4).via(29, 1);
    b.block(12, 43, 26, 2).at(12, 43, 26).crush(17, 6.8, 6.6, 2.6).crush(12, 6.8, 6.6, 2.6, 0.33).crush(7, 6.8, 6.6, 2.6, 0.66).letter(14.6, 1.2).spikes(3, 2).via(20, 2).via(5, 3.4).via(-5, 1);
    b.at(2, 52, 32).block(2, 52, 32, 2).flag(4).bar(12, 3.5, 3, 2.6).bar(20, 3.5, 3, -2.2).fly('fish', 27, 3, -4, 4).via(16, 3).letter(24, 5.6).via(34.4, 1);
    b.block(2, 68, 36, 2).clear(2, 68, 5, 2).fill(2, 68, 5, 2, 4).clear(2, 70, 36, 14);
    b.at(2, 68, 36).jelly(28, 6, 4, 2.4).jelly(23, 6, 4, 2.1).jelly(18, 6, 4, 2.6).fly('fish', 14, 9, -6, 6).fly('fish', 12, 4, -6, 6).spikes(8, 14).via(20, 8).letter(11, 11).via(6, 5).via(2.5, 0);
    // Out of the water, into the captain's old store room.
    b.at(2, 84, 36).via(2, 0, 1.4).lock('safe', 4, 20, { sign: true }).goal(29);
  });

  /* 2-6. A cliff in storeys. Crabs own every one of them. */
  registerLevel('crab-cliffs', { name: 'CRAB CLAW CLIFFS', biome: 'beach', w: 36, h: 'tall' }, (b) => {
    b.tower();
    b.e('crab', 12).e('crab', 20).spikes(15, 2).via(16, 0, 2);
    b.storey(8, 'R').e('crab', 8).e('crab', 18).spikes(12, 3).letter(13.5, 4).via(4, 0, 1);
    b.storey(8, 'L').spikes(6, 2).crush(11, 5.9, 5.9, 2.4).spikes(14, 2).crush(19, 5.9, 5.9, 2.4, 0.5).e('monkey', 23).via(20, 0, 1);
    b.vault('airlock', { from: 'R', sign: true });
    b.storey(8, 'R', 6, 'c').flag(20).e('crab', 6).e('crab', 13).spikes(9, 2).via(3, 0, 1).letter(1, 3.6);
    b.storey(9, 'L').turret(25, 0.2, -1, 1.9).turret(25, 1.8, -1, 1.9, 0.5).e('crab', 12).spikes(8, 1).spikes(17, 1).via(21, 0, 1).letter(22, 4);
    b.storey(9, 'R').flag(22).clear(10, b.row, 7, 2).clear(20, b.row, 4, 2).bar(11.5, 0, 3, 2.4).e('monkey', 2).via(3, 0, 1);
    b.vault('mail', { from: 'L' });
    b.storey(8, 'L').e('crab', 5).e('crab', 10).e('crab', 15).spikes(12.0, 1).letter(18, 4.2).loose(8, 5.2, 5.2).loose(14, 5.2, 5.2).via(21, 0, 1);
    b.storey(8, 'R', 6, 'c').spikes(18, 2).spikes(12, 2).spikes(6, 2).crush(16, 9, 9, 2.2).crush(10, 9, 9, 2.2, 0.5).letter(9, 4.6).goal(2.5);
  });

  /* 2-7. Ink, rising. */
  registerLevel('rising-tide', { name: 'RISING TIDE', biome: 'tidecave', h: 'tall' }, (b) => {
    b.tower({ back: true }).rising('ink', 32);
    b.up(3, 10, 4).up(3, 15, 3).up(3, 10, 3).up(3, 5, 3).spikes(0, 1).up(3, 10, 3).letter(1.5).up(3, 16, 4).e('crab', 2).up(3, 11, 2, 'c').up(3, 6, 2, 'c').up(3, 2, 3).spring(1.4);
    b.up(7, 6, 5, '#').spikes(4, 1).up(3, 13, 3).up(3, 18, 4).flag(2);
    b.vault('rune');
    b.up(3, 13, 3).bat(-1, 5).up(3, 8, 2, 'c').up(3, 3, 3).letter(0.6, 1.6).up(3, 8, 3, '#').spikes(2, 1).up(3, 13, 3, '.').mv(-2, 0, 5, 0, 3).up(3, 18, 4).e('crab', 2).up(3, 13, 2, 'c').up(3, 8, 2, 'c').up(3, 3, 3).spring(1.4);
    b.up(7, 7, 4).e('crab', 2).letter(3.4, 4.2).up(3, 13, 3).up(3, 18, 3).flag(1.5);
    b.vault('behind', { sign: true });
    b.up(3, 12, 4, '#').spikes(0, 1).spikes(3, 1).up(3, 7, 2, 'c').up(3, 2, 3).up(3, 8, 3, 'b', { period: 2.4 }).up(3, 13, 3, 'b', { period: 2.4, phase: 0.5 }).up(3, 18, 3).letter(2).spring(0.8);
    b.up(7, 12, 4).bar(-2, 1, 3, 2.4).up(3, 7, 3).up(3, 2, 3).letter(1.5, 4.4).up(3, 8, 3).up(3, 13, 8, '#').goal(5);
  });

  /* 2-8. One raft, no brakes. */
  registerLevel('driftwood-ride', { name: 'DRIFTWOOD RIDE', biome: 'sunset' }, (b) => {
    b.start(11, 17).e('crab', 9);
    b.pz('haul');
    b.moat(68).rail([[0.4, 0], [24, 0], [30, 3], [44, 3], [52, 0], [64.6, 0]], 78);
    b.bl(12, 1, 1, 1).spikes(12, 1, 2).buzz(18, 2, 0, 1.6, 1.8).bl(23, 2, 1, 2).leap(27, 6, 2).letter(18, 4.8);
    for (const x of [8, 16, 24, 32, 40, 48, 56]) b.via(x, x > 28 && x < 46 ? 3 : 0, 1);
    b.bar(37, 5, 3, 2).fly('bird', 42, 9, -6, 5).bl(49, 3, 1, 2).bl(56, 1, 1, 1).spikes(56, 1, 2).leap(60, 5, 1.8).buzz(61, 3, 1, 1, 2).letter(47, 7);
    b.run(11, 16).flag(4).e('monkey', 9);
    b.pz('targets', { sign: true });
    b.moat(76).rail([[0.4, 0], [14, 0], [20, 5], [28, 5], [34, -1], [46, -1], [54, 4], [66, 4], [72.6, 0]], 86);
    for (const [x, u] of [[8, 0], [14, 0], [20, 5], [28, 5], [34, -1], [46, -1], [54, 4], [66, 4]]) b.via(x + 1, u, 1);
    b.crush(9, 7, 6.8, 2).crush(13, 7, 6.8, 2, 0.4).spikes(24, 2, 6).letter(25, 9.4).bl(31.5, 6, 1, 4).leap(37, 4, 1.7).leap(41, 4, 2.1).leap(45, 4, 1.7).bar(51, 6, 3, 1.8).bl(58, 5, 1, 1).bl(63, 6, 1, 2).spikes(63, 1, 7).buzz(69, 5, 0.6, 1.8, 1.7).letter(60.5, 8.6);
    b.run(10, 15).flag(3).spikes(6, 2).e('crab', 9);
    b.pz('stack', { sign: true });
    b.gap(6).run(3, 14).gap(6).letter(3, 4).run(3, 14).spikes(2, 1).gap(7);
    b.home(17);
  });

  /* 2-9. The coast's final exam. */
  registerLevel('sunset-reef', { name: 'SUNSET REEF', biome: 'sunset' }, (b) => {
    b.start(10, 17).gap(16).cr(1, 0, 4, 3.7, 0.4);
    b.run(8, 15).e('crab', 5).spikes(2, 1);
    b.sky((t) => {
      t.run(5, 6).e('monkey', 4).gap(6).sw(3, 9, 8, 2.8).run(4, 6).spikes(0, 1).gap(5).buzz(2.5, 1.6, 0, 1.4, 1.7).run(3, 5).letter(1.5, 4.6).gap(6).run(6, 7).turret(5.4, 0, -1, 1.7).gap(6).run(3, 8);
    }, (t) => {
      t.moat(18).orb(5.4, 1.4, 4, 4).orb(5.4, 1.4, 4, 4, 0.5).leap(5.4, 5, 2).cr(12, 0).leap(16, 6, 1.8).run(6, 16).e('crab', 3).pool(14, 7, 16).bl(5, 3, 4, 7).jelly(3, -3, 2, 2).jelly(11, -3, 2, 1.8).spikes(5, 4, -4).fly('fish', 7, -5.6, -3, 3).letter(7, -5.8);
    });
    b.run(10, 17).flag(4).e('crab', 7);
    b.pz('gallery', { sign: true });
    b.gap(5).run(4, 14).crush(2, 7, 7, 2).gap(5).run(4, 12).crush(2, 7, 7, 2, 0.5).gap(6).run(7, 15).e('monkey', 5).spikes(3, 1).letter(1, 4.4);
    b.pz('safe');
    b.moat(24).barrel(2, 2, 45, 5, { ay: 3, period: 2.2 }).barrel(9, 7, 0, 5, { aims: [0, 90, 180, -90], beat: 0.4 }).leap(12.4, 9, 2).barrel(17, 7, -45, 4, { ay: 4, period: 2.6 }).buzz(20.5, 4, 0.6, 1.6, 2);
    b.run(9, 16).flag(3).e('crab', 7).letter(8, 4.6);
    b.pz('strike', { sign: true });
    b.moat(22).bk(1, 0.6, 2, { period: 2.2 }).bk(5, 1.6, 2, { period: 2.2, phase: 0.5 }).bk(9, 2.6, 2, { period: 2.2 }).bk(13, 1.6, 2, { period: 2.2, phase: 0.5 }).bk(17, 0.6, 2, { period: 2.2 }).leap(4, 6, 1.9).leap(12, 7, 1.9).leap(20, 5, 2.2).fly('bird', 10, 8, -6, 6);
    b.run(5, 15).spikes(2, 1).gap(5).run(4, 13).e('monkey', 3).letter(1, 4.6).gap(7);
    b.home(17).e('crab', 4);
  });

  /* 2-10. Boss */
  registerLevel('captain-pinch', { name: "CAPTAIN'S COVE", biome: 'beach', boss: 'CAPTAIN PINCH' }, (b) => {
    b.arena('pinch', 27).crate(9).crate(18).pl(4, 4, 4).pl(19, 4, 4).heart(13.5, 1);
  });
})(typeof window !== 'undefined' ? window : globalThis);
