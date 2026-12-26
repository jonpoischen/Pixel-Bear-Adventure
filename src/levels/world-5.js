/* World 5: Scorching Sands. Dunes outside, traps inside. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 5-1. Quicksand: keep hopping, or sink. */
  registerLevel('dune-dash', { name: 'DUNE DASH', biome: 'desert', h: 40 }, (b) => {
    b.start(11, 17).sign(8, 'sand').quick(6, 4).run(5, 16).spikes(3, 1).quick(9, 4).fly('vulture', 5, 7, -5, 6).run(9, 15).e('scorpion', 5).letter(4, 4.6);
    b.pz('ram');
    b.gap(5).run(4, 13).spikes(3, 1).gap(5).run(4, 12).spikes(0, 1).gap(6).run(12, 17).flag(4);
    b.fork((t) => {
      t.run(7, 17).e('scorpion', 4).quick(8).bar(4, 2.4, 3, 2.4).run(4, 15).spikes(3, 1).gap(6).run(4, 14).spikes(0, 1).gap(6).run(9, 16).fly('vulture', 4, 7, -6, 5).e('scorpion', 5).letter(5, 4.6);
    }, (t) => {
      t.run(7, 31).spikes(4, 2).quick(8).loose(3, 10.4, 10.4).loose(6, 10.4, 10.4).run(7, 29).e('mummy', 4).quick(7).crush(3.5, 8.4, 8.4, 2.2).run(10, 31).spikes(2, 2).spikes(6, 2).letter(5, 4.6).e('scorpion', 8.6);
    });
    b.run(9, 17).flag(3).spikes(7, 1);
    b.pz('chain');
    b.quick(16).pl(4, 2, 2).pl(10, 3, 2).fly('vulture', 8, 8, -7, 7).bar(8, 1.6, 3, 2);
    b.run(5, 15).spikes(2, 1).gap(12).mv(0.5, 0, 8, 0, 3.6).fly('vulture', 6, 7).run(6, 14).e('scorpion', 3).letter(4.4, 4.4).gap(6).run(3, 12).spikes(2, 1);
    b.run(4, 17).pz('pair');
    b.run(9, 17).quick(12).crush(6, 7, 6.6, 2.4).run(9, 16).e('scorpion', 5).letter(1, 4.4).gap(6);
    b.home(17);
  });

  /* 5-2. Hop from rock to rock while the sky takes a bite. */
  registerLevel('vulture-valley', { name: 'VULTURE VALLEY', biome: 'desert' }, (b) => {
    b.start(11, 16).gap(5).run(3, 14).gap(6).run(3, 13).fly('vulture', 2, 7, -8, 8).gap(6).run(3, 12).spikes(2, 1).gap(6).run(3, 14).letter(1.5, 4.6).gap(6).run(8, 16).e('scorpion', 4);
    b.pz('targets');
    b.sky((t) => {
      t.run(5, 6).gap(7).run(3, 6).spikes(2, 1).gap(7).buzz(3.5, 1.6, 0, 1.6, 1.7).run(3, 5).fly('vulture', 2, 4, -8, 8).letter(1.5, 4).gap(6).cr(2, 0).gap(4).run(5, 8);
    }, (t) => {
      t.run(8, 17).e('scorpion', 5).quick(9).run(5, 16).spikes(2, 1).trench(9, 3).cr(1.4, 0).cr(5.6, 0).run(8, 16).e('mummy', 3).e('scorpion', 6).letter(4, 4.6);
    });
    b.run(9, 17).flag(3); b.gap(4).run(12, 17).e('scorpion', 8);
    b.pz('dash');
    b.gap(26).cr(1.4, 1, 2, 4.4, 1).fly('vulture', 9, 8, -7, 7).cr(11, 3.4).cr(15.4, 2).fly('vulture', 18, 9, -7, 7).cr(19.4, 1).cr(23, 0).letter(11.8, 6.4);
    b.run(9, 16).flag(3).spikes(6, 2);
    b.pz('gallery');
    b.gap(6).run(3, 14).spikes(0, 1).gap(6).run(3, 12).spikes(0, 1).gap(6).run(3, 10).letter(2, 4.4).fly('vulture', 2, 7, -9, 9).gap(13).mv(1, 0, 8.6, -4, 3.4).buzz(7, 3, 1, 1.4, 2).run(8, 15).e('scorpion', 4).spikes(6, 1).gap(6);
    b.home(17).e('scorpion', 5);
  });

  /* 5-3. Up one face of the great pyramid, through it, up the other. */
  registerLevel('pyramid-steps', { name: 'PYRAMID STEPS', biome: 'desert', w: 64, h: 'tall' }, (b) => {
    b.tower({ x: 3 }); const y0 = b.row, H = 5;
    for (let k = 0; k < 8; k++) b.block(6 + k * 3, y0 - (k + 1) * H, 52 - k * 6, H);
    const left = (k) => b.at(6 + (k - 1) * 3, y0 - k * H, k === 8 ? 10 : 3), right = (k) => b.at(58 - k * 3, y0 - k * H, 3);
    left(1).e('scorpion', 1.5).via(1, 0, 1); left(2).fly('vulture', 0, 8, -5, 6).via(1.6, 0, 1); left(3).spikes(2, 1).via(1, 0, 1); left(4).via(1, 0, 1).letter(0, 4);
    // The way in: a trapped passage under the fifth step.
    const r = y0 - 4 * H; b.at(15, r, 34).clear(18, r - 4, 28, 4).wall(18, r - 5, 28, 6).flag(4.6);
    b.spikes(8, 2).crush(12, 4, 3.8, 2).spikes(14, 1).crush(17.0, 4, 3.8, 2, 0.5).spikes(19, 2).turret(30.4, 0.6, -1, 1.7).e('mummy', 24).letter(20, 3).via(29, 0, 1).via(32, 0, 1);
    right(5).via(1, 0, 1); right(6).fly('vulture', 2, 7, -5, 7).via(1.4, 0, 1).letter(2.4, 3.6); right(7).spikes(0, 1).via(2, 0, 1); b.at(27, y0 - 8 * H, 10).via(8.6, 0, 1).flag(5).e('scorpion', 7);
    // The capstone floats above the peak.
    b.up(4, 34, 3, 'b', { period: 2.4 }).up(3, 40, 3, 'b', { period: 2.4, phase: 0.5 }).up(3, 46, 4, '#').spikes(3, 1).fly('vulture', 0, 7, -8, 8).up(3, 40, 2, 'c').up(4, 32, 5, '.').orb(2, 0, 4, 3.8).orb(2, 0, 4, 3.8, 0.5).bar(2, 0, 2, -2).letter(2, 0.4);
    b.vault('strike', 'airlock', 'safe', { from: 'L' });
    b.up(4, 22, 4, '#').spikes(0, 1).up(3, 16, 2, 'c').up(3, 10, 4).flag(2).up(3, 16, 3, '#').spikes(0, 1).up(3, 22, 2, 'c').fly('vulture', 1, 7, -9, 9).up(3, 28, 8, '#').goal(5.4).letter(1, 4);
  });

  /* 5-4. Every tile in here was put there to hurt you. */
  registerLevel('tomb-of-traps', { name: 'TOMB OF TRAPS', biome: 'pyramid', h: 40 }, (b) => {
    b.ceiling(8).start(10, 17).run(8, 17).crush(4, 9, 9, 2).spikes(6, 1).run(9, 15).e('mummy', 4).spikes(7, 1).letter(1.4, 4.4).trench(9, 3).cr(1, 0).cr(5.4, 0).loose(4.4, 7, 9).run(9, 16).crush(3, 8, 8, 1.8).crush(6.4, 8, 8, 1.8, 0.5);
    b.pz('snapshot');
    b.run(9, 17).flag(3);
    b.fork((t) => {
      t.run(8, 17).turret(7.6, 3.4, -1, 1.4).e('mummy', 5).run(6, 14).spikes(1, 1).spikes(4, 1).gap(6).bar(3, 0, 3, 2).run(4, 14).spikes(3, 1).gap(6).crush(3, 5.4, 9, 2).run(10, 16).e('mummy', 4).spikes(7, 1).letter(2, 4.4);
    }, (t) => {
      t.run(6, 31).trench(10, 3).bk(1, 0.6, 2, { period: 2.2 }).bk(5, 1.2, 2, { period: 2.2, phase: 0.5 }).run(9, 30).e('mummy', 3).crush(6, 9.4, 9.4, 1.9).spikes(3, 1).quick(7).loose(2, 9, 9).loose(5, 9, 9).run(9, 30).spikes(2, 1).bar(5.4, 0, 4, 2.4).letter(5.4, 5.2);
    });
    b.run(9, 17).flag(3);
    b.pz('heavy');
    b.trench(20, 4).rail([[0.4, 0], [6, 0], [12, 3], [17, 0]], 66).crush(6, 9, 5.4, 1.6).via(7, 0, 1).via(13, 3, 1).loose(12.4, 9, 12).loose(15, 9, 12).letter(10.6, 4.8);
    b.run(6, 16).spikes(4, 1).run(10, 13).e('mummy', 5).crush(8, 5, 5, 1.8).spikes(2, 1).trench(12, 4).bk(1.6, 0, 2, { period: 2 }).bk(5.4, 0, 2, { period: 2, phase: 0.33 }).bk(9, 0, 2, { period: 2, phase: 0.66 }).letter(6.4, 3.4);
    b.run(4, 17).pz('mirror');
    b.ceiling(0).home(17, 11).e('mummy', 6);
  });

  /* 5-5. Hold on to your fringe. */
  registerLevel('magic-carpet', { name: 'MAGIC CARPET', biome: 'desert', h: 40, sky: 'sandstorm' }, (b) => {
    const ride = (pts, v) => { b.rail(pts, v); pts.slice(1, -1).forEach(([x, u]) => b.via(x + 1, u, 1)); return b; };
    b.start(11, 20);
    b.pz('haul');
    b.gap(88); ride([[0.4, 0], [10, 0], [20, 7], [32, 7], [40, 0], [52, 0], [60, 8], [76, 8], [84.6, 0]], 90);
    b.bl(27, 8, 1, 1).bl(31, 8, 1, 2).buzz(36, 5, 0, 1.8, 1.8).letter(29.4, 10.6).spikes(45, 2, 1).spikes(50, 2, 1).crush(47.8, 8, 7.4, 2).bar(66, 8, 3, 2.2).bl(72, 9, 1, 2).letter(72.5, 12.4).buzz(80, 5.6, 0, 2, 1.6);
    b.run(12, 19).flag(4).e('scorpion', 8).gap(5).run(6, 17).pl(0, 3, 2).stash(4.5, 6, 0, 3).gap(5).run(9, 19).clear(b.o + 3, 19, 3, 3).stash(4.5, -3, 1);
    b.pz('gems');
    b.gap(94); ride([[0.4, 0], [8, 4], [22, 4], [28, -5], [42, -5], [50, 6], [58, 6], [64, 0], [80, 0], [90.6, 2]], 104);
    b.wind(10, 3, 12, 8, -44, 0).bl(14, 5, 1, 1).bl(19, 5, 1, 2).spikes(33, 2, -4).spikes(38, 2, -4).letter(35.7, -1.6).buzz(47, 4, 0, 2, 1.5).bar(54, 7.6, 2, 1.5).crush(62, 11, 7.8, 1.6).spikes(68, 2, 1).spikes(73, 2, 1).spikes(78, 1, 1).letter(75.6, 3.6).bl(86, 2, 1, 2);
    b.run(10, 19).flag(3).spikes(8, 1).gap(6).run(3, 17).spikes(0, 1).gap(6).run(3, 15).letter(1.6, 4.2).gap(6);
    b.run(4, 19).pz('sniper');
    b.home(17);
  });

  /* 5-6. You know what is coming. */
  registerLevel('boulder-run', { name: 'BOULDER RUN', biome: 'pyramid' }, (b) => {
    b.ceiling(4).start(14, 12).chase('boulder', 99, -8, 282, 28);
    b.run(9, 14).spikes(5, 1).run(9, 16).e('mummy', 6).trench(5).run(9, 15).spikes(3, 1).spikes(7, 1).letter(5, 3.8).run(8, 18).quick(5).run(6, 17);
    b.trench(6, 3).run(4, 15).trench(5, 3).run(4, 14).spikes(1, 1).trench(5, 3).run(9, 13).crush(5, 9, 9).run(8, 16).spikes(3, 2).letter(4, 4).trench(6, 3).run(9, 16).flag(3).crate(5.2).spikes(7, 1);
    b.trench(8, 3).cr(3, 0.6).run(6, 14).spikes(2, 2).run(6, 11).trench(6, 3).run(6, 12).e('mummy', 4).quick(7).run(6, 11).spikes(2, 1).letter(2.5, 4).trench(7, 3).run(8, 15).loose(3, 10, 10).spikes(6, 1).run(8, 17);
    b.trench(6, 3).cr(2, 0.4).run(9, 16).flag(3).crate(5).e('mummy', 7.4);
    b.trench(5, 3).run(3, 14).trench(6, 3).run(3, 12).trench(5, 3).run(3, 10).letter(1.5, 3.2).trench(6, 3).run(3, 13).trench(5, 3).run(9, 16).spikes(2, 2).spikes(6, 2).run(6, 13).quick(8).run(10, 15).crush(3, 11, 11).spikes(6, 2).letter(7, 4);
    b.trench(6, 3).run(6, 14).spikes(2, 1).trench(6, 3).run(12, 17).stash(9.5, 5, 0, 3).trench(6, 3).run(6, 15).stash(3, 5, 1, 3).trench(5, 3).run(9, 17).clear(b.o + 4, 17, 3, 3).stash(5.5, -3, 2);
    b.pz('trio', 'relay');
    b.ceiling(0).home(20);
  });

  /* 5-7. The floor is going to be the ceiling in about a minute. */
  registerLevel('sinking-hall', { name: 'THE SINKING HALL', biome: 'pyramid', w: 26, h: 'tall' }, (b) => {
    b.tower({ back: true }).rising('sand', 31);
    b.up(3, 6, 4).up(3, 12, 4, '#').spikes(3, 1).up(3, 18, 4).e('mummy', 2).up(3, 12, 2, 'c').up(3, 6, 4, '#').spikes(0, 1).letter(2.6).up(3, 2, 3).up(3, 8, 3, 'b', { period: 2.6 }).up(3, 14, 4).turret(9.8, 0.2, -1, 1.7).up(3, 20, 3).crush(-3, 6.4, 6, 2.2).up(3, 14, 3).flag(1.6);
    b.vault('mail');
    b.up(3, 8, 4, '#').spikes(3, 1).up(3, 3, 2, 'c').up(3, 8, 3).loose(-3, 6, 8).up(3, 14, 3, '#').spikes(0, 1).letter(1.6, 4.2).up(3, 20, 3).up(3, 14, 2, 'c').up(3, 9, 2, 'c').up(3, 3, 4).e('mummy', 2.4).up(3, 9, 4, '#').spikes(3, 1).up(3, 15, 4).bar(-1.4, 3, 2, 2).up(3, 20, 3).flag(1.6);
    b.vault('behind');
    b.up(4, 12, 4, '.').orb(1, 0, 4, 4).orb(1, 0, 4, 4, 0.33).orb(1, 0, 4, 4, 0.66).letter(1, 0.4).up(5, 4, 4).up(3, 10, 3, 'b', { period: 2.4 }).up(3, 15, 3, 'b', { period: 2.4, phase: 0.5 }).up(3, 20, 3, '#').spikes(0, 1).up(3, 14, 3).crush(-3.4, 6, 5.8, 2).up(3, 8, 3).letter(1.5).up(3, 3, 3, '#').spikes(2, 1).up(3, 8, 2, 'c').up(3, 13, 2, 'c').up(3, 18, 3).flag(1.5);
    b.up(3, 12, 4, '#').spikes(0, 1).up(3, 6, 2, 'c').up(3, 2, 3).turret(20.8, 2.4, -1, 1.6).up(3, 8, 4, '#').spikes(3, 1).letter(1, 4.2).up(3, 14, 2, 'c').up(3, 19, 3).up(3, 9, 8, '#').goal(2.2);
  });

  /* 5-8. Doors made of light, some of them lying. */
  registerLevel('mirage-maze', { name: 'MIRAGE MAZE', biome: 'pyramid', w: 62, h: 58 }, (b) => {
    const L = b.tower({ back: true, x: 5 }).level; L.exact = true;
    for (const y of [10, 21, 32, 43]) b.block(2, y, 58, 2);
    for (const x of [20, 40]) b.block(x, 0, 2, 58);
    b.block(2, 0, 58, 3);
    const rows = { 1: 55, 2: 43, 3: 32, 4: 21, 5: 10 }, col = { a: 2, b: 22, c: 42 };
    const room = (k, n) => b.at(col[k], rows[n], 18);
    const door = (dx, k, n, tx, hue, up = 0, tu = 0) => b.portal(dx, up, col[k] + tx, rows[n] - tu, hue);
    room('a', 1).lock('tag', 0, 15); door(16.6, 'b', 2, 1.4, 0);
    room('b', 2).clear(26, 43, 10, 1).fill(26, 43, 10, 1, 6).crush(7, 8.8, 9.4, 2.2).crush(11, 8.8, 9.4, 2.2, 0.5).letter(9, 3.6); door(16.6, 'c', 1, 1.4, 1);
    room('c', 1).spikes(5, 9).bk(4, 1.6, 2, { period: 2.2 }).bk(8, 2.8, 2, { period: 2.2, phase: 0.5 }).bk(12, 1.6, 2, { period: 2.2 }).bar(9, 6.6, 2, 2).letter(9, 5.6); door(16.6, 'a', 3, 1.4, 2);
    room('a', 3).flag(3.4).turret(17.8, 0.4, -1, 1.5).turret(17.8, 2, -1, 1.5, 0.5).spikes(7, 1).spikes(11, 1).e('mummy', 9.4).pl(14, 4, 3); door(15.4, 'c', 4, 1.4, 0, 4);
    room('c', 4).spikes(5, 9).cr(3.4, 1.6).cr(7.6, 3).cr(11.6, 1.6).buzz(6.6, 4, 0, 1.6, 1.7).buzz(10.8, 4, 0, 1.6, 1.7, 0.5); door(16.6, 'b', 5, 1.4, 1);
    room('b', 5).crush(5, 6.8, 6.8, 1.8).crush(8.4, 6.8, 6.8, 1.8, 0.33).crush(11.8, 6.8, 6.8, 1.8, 0.66).spikes(6, 1).spikes(10, 1).letter(6.8, 3.4); door(16.6, 'a', 5, 1.4, 2);
    room('a', 5).lock('skeet', 0, 15).flag(4.4); door(16.8, 'b', 3, 1.4, 0);
    room('b', 3).spikes(5, 9).orb(6, 2.6, 2.8, 3.2).orb(6, 2.6, 2.8, 3.2, 0.5).orb(11.6, 2.6, 2.8, -3.2, 0.25).orb(11.6, 2.6, 2.8, -3.2, 0.75).letter(8.8, 5); door(16.6, 'c', 5, 1.4, 1);
    room('c', 5).loose(6, 6.8, 6.8).loose(9, 6.8, 6.8).spikes(7, 1).e('scorpion', 11).goal(15).letter(10, 4);
    for (const [k, n] of [['a', 2], ['a', 4], ['b', 1], ['b', 4], ['c', 2], ['c', 3]]) room(k, n).spikes(2, 14); // dead rooms behind the walls
  });

  /* 5-9. The needle. Nothing to hold on to but heat. */
  registerLevel('sunstone-spire', { name: 'SUNSTONE SPIRE', biome: 'desert', w: 28, h: 'tall', sky: 'sandstorm' }, (b) => {
    b.tower();
    b.e('scorpion', 14).up(4, 6, 4, '#').spikes(3, 1).up(4, 13, 3).fly('vulture', 2, 6, -8, 8).up(4, 19, 3, '#').spikes(2, 1).up(3, 13, 2, 'c').up(4, 7, 3).letter(1.4, 4).up(3, 2, 3).spring(1.4).up(7, 8, 3).up(3, 14, 3, 'b', { period: 2.2 }).up(4, 20, 4).flag(1);
    b.vault('heavy');
    b.up(4, 12, 4, '.').orb(2, 0, 4.4, 3.8).orb(2, 0, 4.4, 3.8, 0.5).bar(2, 0, 3, -2.2).up(5, 3, 4).letter(3, 3.8).up(3, 9, 2, 'c').fly('vulture', 1, 7, -7, 10).up(4, 14, 2, 'c').up(4, 19, 3, '#').spikes(2, 1).up(4, 12, 3, 'b', { period: 2 }).up(3, 7, 3, 'b', { period: 2, phase: 0.5 }).up(4, 2, 4).flag(2);
    b.wind(6, -1, 4, 15, 0, -165).wallspikes(5, 6, 2).wallspikes(10, 10, 2).up(14, 14, 4, '#').spikes(3, 1).letter(1.4, 4.2).up(4, 20, 3).e('scorpion', 1.6).up(4, 13, 4, '.').sw(1, 6, 5.6, 2.6).up(3, 5, 4, '#').spikes(0, 1).fly('vulture', 3, 7, -6, 12).up(4, 11, 2, 'c').up(4, 16, 3).bar(-2, 2.6, 2, 1.8).up(4, 21, 3).flag(1.6);
    b.vault('gallery');
    b.up(4, 15, 3, '#').spikes(0, 1).up(4, 9, 3, 'b', { period: 1.9 }).up(4, 3, 3).letter(1.5, 4).up(3, 9, 2, 'c').up(4, 14, 3, '#').spikes(2, 1).fly('vulture', 0, 7, -9, 9).up(4, 20, 3).up(4, 13, 3, 'b', { period: 1.9 }).up(4, 5, 8, '#').goal(2).letter(7, 3.6);
  });

  /* 5-10. Boss */
  registerLevel('pharaohs-chamber', { name: "PHARAOH'S CHAMBER", biome: 'pyramid', boss: 'TUTAN-GRUMP' }, (b) => {
    b.arena('pharaoh', 27).crate(9).crate(18).pl(3, 4, 3).pl(21, 4, 3);
  });
})(typeof window !== 'undefined' ? window : globalThis);
