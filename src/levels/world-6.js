/* World 6: Creepy Castle. Ghosts stop when you look at them. Mostly. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 6-1. Over the graves, or under them. */
  registerLevel('graveyard-shift', { name: 'GRAVEYARD SHIFT', biome: 'grave', h: 40, sky: 'rain' }, (b) => {
    b.start(11, 17).sign(8, 'ghost').run(12, 17).ghost(9, 3).spikes(4, 1).e('skeleton', 9.4).run(6, 14).spikes(4, 1).gap(6).run(4, 14).spikes(0, 1).gap(6).ghost(5, 4).run(9, 16).e('skeleton', 6).letter(2, 4.6);
    b.pz('bowl');
    b.run(11, 17).flag(3.4);
    b.fork((t) => {
      t.run(9, 17).e('skeleton', 6).spikes(3, 1).gap(6).run(3, 15).spikes(2, 1).gap(6).ghost(3, 4).run(3, 14).spikes(0, 1).gap(6).run(3, 13).letter(1.4, 4.4).gap(6).run(9, 16).e('skeleton', 6).spikes(2, 1);
    }, (t) => {
      t.run(8, 31).spider(5, 10, 9, 2.2).run(7, 31).spikes(1, 2).ghost(6, 5).trench(8, 3).cr(1, 0.6).cr(5, 0.6).spider(3.9, 10.4, 9, 2).run(9, 30).e('skeleton', 6).spikes(2, 1).letter(4, 4.6).trench(6, 3).run(6, 31).spider(3, 10, 9.4, 1.8);
    });
    b.run(9, 17).flag(3);
    b.pz('chain');
    b.gap(24).cr(1.4, 0.6, 2, 4.6, 1).cr(10.8, 2.8).ghost(12, 6, 14).cr(15.4, 2).cr(20, 0.8).bar(18, 1, 2, 1.8).letter(11.6, 5.8);
    b.run(7, 16).e('skeleton', 4).spikes(1, 1).gap(6).run(4, 14).spikes(3, 1).gap(6).run(4, 12).spikes(3, 1).ghost(2, 5, 13).letter(1.4, 4.4).gap(7).run(9, 15).spikes(2, 1).e('skeleton', 6).gap(6);
    b.run(4, 17).pz('pair');
    b.home(17).ghost(6, 6);
  });

  /* 6-2. Long corridors. Keep glancing back. */
  registerLevel('haunted-halls', { name: 'HAUNTED HALLS', biome: 'castle', w: 40, h: 'tall' }, (b) => {
    b.tower({ back: true });
    b.spikes(10, 1).ghost(18, 3, 20).spikes(20, 2).e('skeleton', 28).via(20, 2.4, 2);
    b.storey(8, 'R').spikes(24, 1).ghost(26, 3, 20).ghost(8, 3, 14).spikes(18, 2).spikes(11, 1).letter(18, 4).via(2, 0, 1);
    b.storey(9, 'L').flag(3).clear(15, b.row, 5, 2).clear(25, b.row, 5, 2).ghost(4, 5, 24).bar(14.6, 0.4, 4, 2.4).e('skeleton', 25).letter(19, 4.6).via(28, 0, 1);
    b.vault('skeet', 'loft', { from: 'R' });
    b.storey(9, 'R', 6, 'c').spider(24, 6.6, 6, 1.8).spider(19.6, 6.6, 6, 1.8, 0.5).spider(15, 6.6, 6, 1.8).spikes(21.0, 1).spikes(17, 1).ghost(28, 4, 26).letter(12, 4.4).spikes(7, 2).via(2, 0, 1);
    b.storey(9, 'L').flag(3).clear(14, b.row, 18, 2).sw(9.6, 6.4, 5.8, 2.6).sw(17, 6.4, 5.8, 2.6, 0.5).ghost(12, 3, 20).stash(1.8, 5, 0, 3).letter(13.2, 5.4).via(26.4, 0, 1);
    b.vault('gem', 'mirror', { from: 'R' });
    b.storey(9, 'R', 6, 'b').turret(0, 0.2, 1, 1.5).ghost(26, 5, 28).spikes(22, 1).spikes(16, 2).crush(12, 6.8, 6.8, 1.8).spikes(8, 1).via(2, 0, 1);
    b.storey(9, 'L').ghost(3, 5, 26).ghost(24, 5, 18).e('skeleton', 15).spikes(9, 1).spikes(18, 1).letter(9.5, 4.4).goal(27.4);
  });

  /* 6-3. Tick. Tock. */
  registerLevel('clock-tower', { name: 'CLOCK TOWER', biome: 'castle', w: 28, h: 'tall' }, (b) => {
    b.tower({ back: true });
    b.up(4, 12, 4, '.').orb(1, 0, 4, 4).orb(1, 0, 4, 4, 0.33).orb(1, 0, 4, 4, 0.66).bar(1, 0, 2, -2).up(4, 4, 4).e('skeleton', 1.4).up(3, 10, 3, 'b', { period: 2 }).up(3, 15, 3, 'b', { period: 2, phase: 0.5 }).letter(1.5).up(3, 21, 4, '#').spikes(0, 1).up(4, 13, 4, '.').sw(1, 6, 5.4, 2.4).up(3, 4, 4).flag(1.6);
    b.vault('snapshot');
    b.up(3, 10, 3, '#').spikes(0, 1).crush(5, 6.4, 6, 2).up(3, 17, 3).up(3, 22, 3).ghost(-8, 3, 14).up(4, 14, 4, '.').orb(1, 0, 4.2, -3.4).orb(1, 0, 4.2, -3.4, 0.5).bar(1, 0, 3, 2.2).letter(1, 1).up(5, 5, 4, '#').spikes(0, 1).up(3, 11, 2, 'c').up(3, 16, 2, 'c').up(3, 21, 4).flag(2);
    b.up(3, 15, 3, 'b', { period: 1.8 }).up(3, 10, 3, 'b', { period: 1.8, phase: 0.33 }).up(3, 5, 3, 'b', { period: 1.8, phase: 0.66 }).letter(1.5, 4.0).up(3, 11, 4, '#').spikes(3, 1).e('skeleton', 1.4).up(4, 18, 3).bar(-1.6, 1, 3, 1.9).up(4, 21, 3).up(4, 13, 4, '.').sw(1, 6, 5.4, 2.2).up(3, 4, 4).flag(1.6);
    b.vault('relay');
    b.up(4, 12, 4, '.').orb(1.4, 0, 3.6, 2.9).orb(1.4, 0, 3.6, 2.9, 0.5).up(4, 19, 4, '#').spikes(3, 1).letter(1.6, 4.2).ghost(0, 6, 13).up(3, 13, 2, 'c').up(3, 8, 2, 'c').up(3, 3, 3).up(3, 9, 3, 'b', { period: 1.8 }).up(3, 14, 8, '#').goal(5.6).letter(1, 4);
  });

  /* 6-4. Down where they keep the ones who gave up. */
  registerLevel('the-dungeon', { name: 'THE DUNGEON', biome: 'castle', w: 36, h: 'tall' }, (b) => {
    b.tower({ top: 13, x: 5, back: true }); b.block(2, 0, 32, 6);
    b.block(2, 13, 28, 2).at(2, 13, 28).spikes(8, 2).e('skeleton', 14).bar(20, 0.2, 4, 2.4).off('R');
    b.cellarVault('safe', { from: 'L' });
    b.cellar(9, 'L').spikes(22, 1).crush(18, 6.8, 6.8, 1.8).crush(14, 6.8, 6.8, 1.8, 0.5).spikes(16, 1).ghost(26, 4, 22).spikes(7, 2).letter(8, 4).off('L');
    b.cellar(9, 'R').flag(3).clear(10, b.row, 14, 2).bk(9, 0, 2, { period: 2 }).bk(13, 0.6, 2, { period: 2, phase: 0.5 }).bk(17, 0, 2, { period: 2 }).spider(15.6, 6.2, 4.6, 2).via(24, 0, 1).off('R');
    b.cellarVault('strike', { from: 'L' });
    b.cellar(10, 'L').bar(22, 0.2, 5, 2.4).bar(12, 0.2, 5, -2.4).spikes(17, 2).e('skeleton', 6).letter(17.6, 4.6).off('L');
    b.cellar(9, 'R').flag(3).turret(27.8, 0.3, -1, 1.4).turret(27.8, 2, -1, 1.4, 0.5).spikes(8, 1).spikes(13, 1).spikes(18, 1).ghost(2, 5, 24).letter(18.4, 4).off('R');
    b.cellar(9, 'L').fill(12, b.row, 12, 1, 5).pl(17.4, 3, 2).cr(13, 3.4).cr(8.4, 3).spider(16, 6.8, 3.4, 1.8).letter(13.8, 5.4).off('L');
    b.bottom(9).crush(8, 6.8, 6.8, 1.7).crush(12, 6.8, 6.8, 1.7, 0.5).spikes(10, 1).e('skeleton', 17).ghost(3, 5, 26).spikes(21, 2).letter(15, 4).goal(28);
  });

  /* 6-5. A free ride. In a coffin. */
  registerLevel('coffin-coaster', { name: 'COFFIN COASTER', biome: 'grave', h: 40, sky: 'storm' }, (b) => {
    const ride = (pts, v) => { b.rail(pts, v); pts.slice(1, -1).forEach(([x, u]) => b.via(x + 1, u, 1)); return b; };
    b.start(11, 14);
    b.pz('behind');
    b.gap(92); ride([[0.4, 0], [8, 0], [16, -8], [24, -8], [30, 2], [44, 2], [50, -6], [56, 0], [62, -6], [76, -6], [88.6, 0]], 106);
    b.ghost(20, -3, 14).bl(20, -7, 1, 1).bar(27.6, -3, 2, 1.7).bl(34, 3, 1, 2).spikes(38, 1, 3).spikes(42, 1, 3).letter(38.4, 6.2).buzz(47.4, 0.6, 0, 1.8, 1.5).crush(56.5, 7, 6.6, 1.7).spider(66, 4, 9, 1.7).spider(71, 4, 9, 1.7, 0.5).letter(68.5, -2).bl(82, -2, 1, 1);
    b.run(12, 15).flag(4).e('skeleton', 8);
    b.pz('herd');
    b.gap(98); ride([[0.4, 0], [6, 0], [12, 6], [18, 0], [24, 6], [38, 6], [48, -9], [62, -9], [70, 3], [84, 3], [94.6, -2]], 116);
    b.bar(9.6, 4.6, 2, -1.6).bar(21, 4.6, 2, 1.6).bl(29, 7, 1, 2).bl(33, 7, 1, 1).bl(36.6, 7, 1, 2).letter(33.4, 9.6).ghost(42, 0, 14).spikes(53, 2, -8).spikes(57, 2, -8).spikes(61, 1, -8).letter(55.8, -5.4).buzz(66, -1.4, 0, 2, 1.4).crush(75, 10, 6.6, 1.6).crush(80, 10, 6.6, 1.6, 0.5).bl(89, 1.4, 1, 1);
    b.run(10, 17).flag(3).spikes(8, 1).gap(6).run(4, 15).ghost(2, 5).spikes(3, 1).gap(6).run(4, 14).letter(2.4, 4.4).gap(7);
    b.run(4, 17).pz('ram');
    b.home(17).e('skeleton', 5);
  });

  /* 6-6. The gunners never sleep. */
  registerLevel('cannon-keep', { name: 'CANNON KEEP', biome: 'grave', h: 34 }, (b) => {
    b.start(11, 18);
    b.pz('sniper');
    b.gap(32).barrel(2.4, 1.6, 90, 6, { ax: 4, period: 2.4 }).barrel(6.4, 9, 0, 6, { aims: [180, 90, 0, -90], beat: 0.34 }).barrel(15, 9, -90, 7, { aims: [0, -90, 180, 90], beat: 0.34 }).letter(15, 5).barrel(15, 0.4, 45, 5, { ax: 3, period: 2.2 }).barrel(24, 6.4, 0, 9, { ay: 4, period: 2.2 });
    b.run(8, 16).flag(2).turret(7.8, 1, -1, 1.6).e('skeleton', 5);
    b.pz('mail');
    b.sky((t) => {
      t.run(4, 7).gap(18).barrel(2.5, 1.6, 0, 5, { auto: true }).barrel(9.4, 1.6, 0, 5, { aims: [90, 0, -90], beat: 0.4 }).buzz(12.6, 1.6, 0, 1.6, 1.6).letter(6.4, 1.6).run(5, 6).ghost(4, 5, 8).spikes(3, 1).gap(6).run(5, 7);
    }, (t) => {
      t.run(7, 16).e('skeleton', 4).trench(6, 3).run(8, 16).turret(7.8, 0.5, -1, 1.3).spikes(2, 1).spikes(5, 1).run(9, 15).crush(3, 6.8, 6.8, 1.8).e('skeleton', 6.6).letter(3, 4).trench(6, 3).run(4, 15);
    }, { high: 7 });
    b.run(9, 17).flag(3).pl(5, 3, 2).stash(8.5, 6, 0, 3).gap(5).run(6, 15).spikes(1, 1).stash(4, 5, 1, 3).gap(5).run(9, 17).e('skeleton', 7).clear(b.o + 2, 17, 3, 3).stash(3.5, -3, 2);
    b.pz('trio');
    b.gap(46).barrel(2, 2, 45, 5, { aims: [90, 45, 0, 45], beat: 0.32 }).barrel(7.6, 7.4, -45, 7, { auto: true }).barrel(13.6, 1.2, 90, 8, { ax: 4, period: 2.2 }).letter(17, 5).barrel(17.6, 10.4, 0, 6, { aims: [0, 90, 180, -90], beat: 0.32 }).barrel(26, 10.4, -90, 8, { auto: true }).barrel(26, 1, 0, 6, { aims: [90, 0], beat: 0.5 }).crush(30, 6, 7, 1.6).barrel(34.4, 1, 45, 6, { ay: 4, period: 2 }).barrel(40.4, 7.4, -45, 9, { auto: true });
    b.run(11, 16).spikes(4, 1).e('skeleton', 8).gap(6).run(4, 14).letter(2, 4.4).spikes(3, 1).gap(7);
    b.home(17).ghost(5, 6);
  });

  /* 6-7. The quiet section. */
  registerLevel('library-of-boos', { name: 'LIBRARY OF BOOS', biome: 'castle', w: 46, h: 'tall' }, (b) => {
    b.tower({ back: true });
    const shelf = (x, h, w = 2) => b.block(b.o + x, b.row - h, w, h); // bookcases to climb
    shelf(9, 3); shelf(15, 4); b.spikes(11, 4).ghost(20, 4, 22).spikes(24, 2); shelf(29, 3, 3); b.e('skeleton', 20).spider(26.6, 6.8, 5, 2).e('skeleton', 35).via(30, 3, 1);
    b.storey(9, 'R'); shelf(26, 3); shelf(20, 4); b.spikes(22, 4).spider(24, 6.8, 4, 1.8).ghost(30, 4, 26); shelf(12, 3, 3); b.e('skeleton', 9.4).spider(18, 6.8, 3, 1.9).spikes(15, 5).letter(17.4, 5.4).spikes(6, 1).via(2, 0, 1);
    b.storey(9, 'L').flag(3).ghost(22, 4, 24).spikes(8, 3); shelf(11, 3); b.spikes(13, 6).cr(15, 3.6); shelf(19, 4); b.e('skeleton', 25).spider(16.5, 6.8, 2, 1.8).spider(32, 6.8, 5.4, 2.1).spikes(22, 1).spikes(29, 1).letter(29.4, 4.2).via(34, 0, 1);
    b.vault('airlock', 'haul', { from: 'R' });
    // A reading room with two doors.
    b.storey(9, 'R').ghost(4, 4, 26).e('skeleton', 28).spikes(24, 2); b.block(20, b.row - 7, 2, 7); b.portal(20.6, 0, 14.6, b.row, 1).at(2, b.row, 36).via(12.4, 0, 1).bar(8, 0.3, 3, 2).spider(29, 6.8, 5.4, 1.9).letter(8, 4.4).via(2, 0, 1);
    b.storey(9, 'L').flag(3).ghost(30, 4, 30).ghost(5, 6, 20).clear(14, b.row, 8, 2).clear(27, b.row, 8, 2).bk(8.6, 0, 2, { period: 1.9 }).bk(21.6, 0, 2, { period: 1.9, phase: 0.4 }).spider(17, 6.8, 5.6, 1.7).spikes(15, 1).e('skeleton', 17.4).stash(2.4, 4, 0, 3).stash(17, 4, 1, 3).letter(22.6, 4.2).via(34, 0, 1);
    b.vault('gems', 'targets', { from: 'R' });
    b.storey(9, 'R', 6, 'c').ghost(33, 4, 30).spikes(29, 1); shelf(22, 4); b.e('skeleton', 32).spider(19.6, 6.8, 5.2, 1.8).e('skeleton', 8.4).spikes(24, 4).crush(17, 6.8, 6.8, 1.7); shelf(11, 3); b.spikes(13, 2).ghost(4, 5, 16).letter(12, 5.4).goal(4);
  });

  /* 6-8. Something is bubbling up the drains. */
  registerLevel('acid-cellar', { name: 'ACID CELLAR', biome: 'castle', w: 26, h: 'tall' }, (b) => {
    b.tower({ back: true }).rising('acid', 34);
    b.up(3, 7, 4, '#').spikes(3, 1).up(3, 13, 3).up(4, 18, 4).e('skeleton', 2.6).up(3, 12, 2, 'c').up(3, 7, 2, 'c').up(3, 2, 3).letter(1.5).up(3, 8, 4, '#').spikes(0, 1).spider(-2.4, 6, 5, 1.9).up(3, 15, 3).up(3, 20, 3, '#').spikes(2, 1).up(3, 14, 3, 'b', { period: 2 }).up(3, 8, 3).flag(1.4);
    b.vault('tag');
    b.up(3, 2, 3).spring(1.5).up(6, 8, 3).letter(1.6).up(3, 14, 3, '#').spikes(0, 1).ghost(-6, 3, 12).up(3, 20, 3).crush(-3, 6.4, 6, 1.8).up(3, 14, 2, 'c').up(3, 9, 2, 'c').up(3, 3, 3).up(4, 10, 4, '.').orb(1, 0, 3.6, 3).orb(1, 0, 3.6, 3, 0.5).up(4, 18, 4).flag(2);
    b.up(3, 12, 3, 'b', { period: 1.8 }).up(3, 7, 3, 'b', { period: 1.8, phase: 0.5 }).up(3, 2, 3).letter(1.5).up(3, 8, 4, '#').spikes(0, 1).up(4, 15, 3).spider(-2, 5.4, 5, 1.8).up(3, 20, 3, '#').spikes(0, 1).up(3, 14, 2, 'c').up(3, 8, 3).bar(3.6, 1, 2, 1.7).up(4, 14, 3).letter(1.5).up(3, 20, 3).flag(1.5);
    b.vault('heavy');
    b.up(4, 13, 4, '.').sw(1, 5, 4.8, 2.2).up(3, 4, 4, '#').spikes(0, 1).up(3, 10, 2, 'c').up(3, 15, 2, 'c').up(3, 20, 3, '#').spikes(2, 1).letter(1, 4).up(3, 14, 3, 'b', { period: 1.7 }).up(3, 4, 8, '#').goal(2);
  });

  /* 6-9. Everything at once, and a long way to fall. */
  registerLevel('black-spire', { name: 'THE BLACK SPIRE', biome: 'grave', w: 28, h: 'tall', sky: 'storm' }, (b) => {
    b.tower();
    b.e('skeleton', 13).up(4, 6, 4, '#').spikes(0, 1).up(4, 13, 3, 'b', { period: 2 }).up(4, 19, 4).ghost(-6, 4, 13).up(4, 13, 2, 'c').up(4, 7, 3, '#').spikes(0, 1).letter(1.8, 4).up(4, 2, 3).spring(1.4).up(7, 9, 3).crush(5, 6, 6, 1.7).up(3, 16, 3, '#').spikes(0, 1).up(4, 21, 4).flag(2);
    b.vault('gallery');
    b.up(4, 13, 4, '.').orb(1.6, 0, 4, 3.2).orb(1.6, 0, 4, 3.2, 0.5).bar(1.6, 0, 3, -2).up(4, 5, 3).e('skeleton', 1.5).up(4, 11, 2, 'c').ghost(5, 3, 13).up(4, 16, 2, 'c').up(4, 21, 3, '#').spikes(2, 1).letter(1, 4).up(4, 14, 3, 'b', { period: 1.8 }).up(4, 8, 3, 'b', { period: 1.8, phase: 0.5 }).up(4, 2, 4).flag(2);
    b.vault('airlock').up(4, 2, 4);
    b.barrel(6, 2, 45, 5, { aims: [90, 45, 0, 45], beat: 0.36 }).barrel(12, 7.4, 90, 8, { ax: 3, period: 2.4 }).barrel(14, 15, 135, 10, { aims: [0, 45, 90, 135], beat: 0.36 }).up(21, 3, 5, '#').letter(2, 4.2).up(4, 11, 3).ghost(6, 4, 14).up(4, 17, 3, '#').spikes(0, 1).up(4, 21, 3).flag(1.6);
    b.up(4, 14, 4, '.').sw(1, 6, 5.6, 2.2).bar(5, 2, 2, 1.6).up(3, 5, 4, '#').spikes(0, 1).letter(3, 4).up(4, 11, 2, 'c').spider(3.4, 5.4, 5, 1.7).up(4, 16, 2, 'c').up(4, 21, 3).up(4, 15, 3, 'b', { period: 1.7 }).up(4, 9, 3, 'b', { period: 1.7, phase: 0.5 }).letter(1.5).up(4, 2, 5, '#').spikes(4, 1).up(4, 9, 8, '#').goal(5.6);
  });

  /* 6-10. Boss */
  registerLevel('throne-of-bones', { name: 'THRONE OF BONES', biome: 'castle', boss: 'COUNT BOO-RIS' }, (b) => {
    b.arena('count', 27).crate(9).crate(18).pl(3, 4, 4).pl(20, 4, 4);
  });
})(typeof window !== 'undefined' ? window : globalThis);
