/* World 4: Frosty Peaks. Everything underfoot is slippery except wood. */
(function (root) {
  'use strict';
  const { registerLevel } = root.PBA;

  /* 4-1. Ice above, ice below, and spikes where you will slide to. */
  registerLevel('slippery-slopes', { name: 'SLIPPERY SLOPES', biome: 'snow', h: 40 }, (b) => {
    b.start(14, 17).sign(10, 'ice').run(11, 15).spikes(9, 1).run(12, 17).e('penguin', 8).letter(1.4, 5);
    b.pz('sniper');
    b.gap(4).run(6, 16).spikes(5, 1).gap(5).run(6, 14).spikes(4, 1).gap(5).run(10, 16).e('penguin', 6);
    b.run(12, 17).flag(4);
    b.fork((t) => {
      t.run(10, 17).e('penguin', 6).gap(5).run(4, 15).spikes(3, 1).gap(5).run(4, 14).spikes(3, 1).gap(5).run(4, 13).letter(1.4, 4.6).gap(6).run(9, 16).spikes(4, 1).e('snowman', 7);
    }, (t) => {
      t.run(12, 31).spikes(4, 2).spikes(9, 2).loose(6.8, 10.4, 10.4).trench(5).run(9, 29).e('penguin', 6).loose(2, 8.4, 8.4).trench(9, 3).mv(0, 0, 6, 0, 3).letter(4.6, 4.6).run(8, 30).spikes(2, 1).spikes(6, 2);
    });
    b.run(11, 17).flag(3).spikes(9, 1);
    b.pz('stone');
    b.gap(12).mv(0.5, 0, 8, 0, 3.8).buzz(6, 2.6, 0, 1.4, 2);
    b.run(9, 16).e('penguin', 6).spikes(1, 1).run(7, 13).spikes(5, 1).letter(3, 4.4).gap(6).run(3, 12).gap(6).run(3, 11).spikes(2, 1).gap(6);
    b.run(13, 16).e('penguin', 5).spikes(7, 2).e('snowman', 11).letter(8, 4.6).gap(6);
    b.run(4, 17).pz('mail');
    b.home(18);
  });

  /* 4-2. A snowball that started small. */
  registerLevel('snowball-pass', { name: 'SNOWBALL PASS', biome: 'snow' }, (b) => {
    b.start(14, 10).chase('snowroll', 96, -8, 276, 29);
    b.run(9, 12).run(9, 14).spikes(4, 1).run(9, 17).gap(5).run(9, 16).spikes(4, 2).letter(5, 3.8).run(8, 14).e('slime', 5);
    b.gap(6).run(8, 15).spikes(4, 1).gap(5).pl(1, 0, 3).run(8, 15).e('penguin', 6).run(7, 12).letter(3, 3).gap(7).run(9, 16).spikes(5, 1);
    b.run(9, 17).flag(3).crate(5.2).spikes(7, 1);
    b.gap(5).run(5, 15).gap(5).run(5, 13).spikes(2, 1).gap(6).run(5, 14).gap(9).pl(3.0, 0.0, 3).run(7, 13).letter(3, 4).spikes(3, 1).run(7, 16).spikes(4, 1);
    b.gap(6).run(10, 15).flag(3).crate(5.2).e('slime', 8);
    b.gap(6).run(4, 13).gap(5).run(4, 11).gap(6).run(4, 13).spikes(1, 1).letter(1.5, 3.8).gap(6).run(9, 16).spikes(3, 1).spikes(7, 1).run(8, 14).gap(5).pl(1, 1, 3).run(8, 13).spikes(4, 2).letter(5, 4);
    b.run(8, 16).gap(6).run(9, 15).spikes(4, 1).gap(5).run(9, 17);
    b.pz('safe', 'bowl');
    b.home(20);
  });

  /* 4-3. Sinking through a frozen lake. */
  registerLevel('frozen-grotto', { name: 'FROZEN GROTTO', biome: 'icecave', w: 34, h: 'tall' }, (b) => {
    b.tower({ top: 13, x: 5, back: true }); b.block(2, 0, 30, 6);
    b.block(2, 16, 25, 2).at(7, 16, 20).spikes(3, 3).e('penguin', 9).spikes(12, 3).loose(15, 9.8, 9.8).via(10, 0, 1).via(18, 0, 1).via(22, -1, 2);
    b.at(30, 24, 2); b.fill(2, 24, 30, 24, 4).block(6, 24, 20, 2).block(8, 31, 24, 2);
    b.at(8, 31, 24).spikes(10, 3).spikes(16, 3).jelly(20, 2.4, 1.6, 2).jelly(14, 2.4, 1.6, 2.2).fly('fish', 8, 2, -4, 4).via(21, 2).letter(11.4, 4.4).via(-3, 0, 2);
    b.block(2, 38, 24, 2).at(2, 38, 24).flag(2.6).crush(8, 4.8, 4.8, 2.2).crush(13, 4.8, 4.8, 2.2, 0.5).crush(18, 4.8, 4.8, 2.2).letter(15.6, 1.2).via(26.6, 0, 2);
    b.at(2, 48, 30).block(2, 48, 30, 2).jelly(22, 4, 3, 2.4).jelly(16, 4, 3, 2).spikes(12, 12).via(13, 4).letter(6, 5.4);
    // Under a wall into an air pocket, over a dam and down a dry shaft.
    b.block(11, 40, 2, 5).clear(6, 40, 5, 4).block(5, 43, 1, 5).clear(5, 40, 1, 3).clear(2, 40, 3, 10).via(9.5, 1.4).via(6.5, 3.6).via(3.5, 5.4).via(1.5, 2);
    // Out of the water into an ice hall.
    b.block(6, 50, 26, 3).block(2, 53, 4, 2).clear(2, 50, 4, 3).clear(6, 50, 0, 0);
    b.block(2, 53, 1, 2).clear(3, 53, 3, 2).at(2, 60, 8).via(2.4, 0, 2).down(1, 2, 8, '#').flag(5).down(4, 13, 5, '#').spikes(0, 1).e('penguin', 3).down(3, 21, 4, '#').spikes(3, 1).letter(1.4, 4.2).down(4, 27, 5, '#').spikes(0, 1).down(4, 19, 4, '#').spikes(0, 1).down(4, 10, 4, '#').spikes(0, 1).loose(3, 6, 6).letter(2.6, 1.6);
    b.bottom(5).spikes(10, 3).e('penguin', 17).spikes(21, 2).via(15, 0, 1).goal(27);
    b.wedge(62, 'trio', { from: 'R', step: true }).wedge(14, 'heavy', { from: 'R' });
  });

  /* 4-4. A tower full of icicles that let go. */
  registerLevel('icicle-tower', { name: 'ICICLE TOWER', biome: 'icecave', h: 'tall' }, (b) => {
    b.tower({ back: true });
    b.up(3, 9, 5, '#').loose(2.5, 7, 6.8).up(3, 16, 4).up(3, 10, 4, '#').spikes(3, 1).up(3, 4, 4).loose(4, 6, 8).e('penguin', 2).up(3, 10, 3).up(3, 15, 3, '#').spikes(0, 1).letter(1.5).up(4, 19, 3).loose(-2, 6, 9).up(3, 13, 3, 'b', { period: 2.6 }).up(3, 8, 3).flag(1.5);
    b.vault('skeet');
    b.up(3, 3, 3).up(3, 8, 2, 'c').up(3, 12, 6, '#').crush(3, 6.6, 6.5, 2.2).letter(3, 1.2).spikes(5, 1).up(3, 19, 3).up(4, 14, 3).loose(-2, 7, 9).up(3, 9, 3, '#').spikes(2, 1).up(3, 3, 4).e('penguin', 2).up(3, 8, 3, 'b', { period: 2.4 }).up(3, 13, 3, 'b', { period: 2.4, phase: 0.5 }).up(3, 18, 4).flag(2).stash(-6.5, 1, 1, 3);
    b.vault('gem');
    b.up(3, 13, 2, 'c').loose(-1, 6, 8).up(3, 8, 2, 'c').up(3, 3, 3).spring(1.4).up(7, 9, 4, '#').spikes(3, 1).letter(1, 4.4).up(3, 15, 3).loose(1, 7, 6.8).up(3, 19, 3).up(3, 14, 3, '#').spikes(0, 1).up(3, 8, 3).loose(-3, 6, 9).up(3, 3, 3).letter(1).up(3, 8, 3, 'b', { period: 2 }).up(3, 13, 7, '#').goal(4.6).letter(1, 4.4);
  });

  /* 4-5. Into the wind along a ridge. */
  registerLevel('blizzard-ridge', { name: 'BLIZZARD RIDGE', biome: 'snow', sky: 'blizzard' }, (b) => {
    b.start(12, 17).sign(8, 'wind');
    b.run(12, 16).wind(0, -4, 44, 22, -52, 0, 3.6).spikes(3, 1).e('slime', 7).gap(4).run(6, 15).spikes(0, 1).gap(4).run(5, 13).letter(2.5, 4.4).gap(5).run(9, 15).spikes(2, 1).e('snowman', 7);
    b.sky((t) => {
      t.run(5, 6).wind(0, -3, 40, 12, 58, 0, 3).gap(6).run(3, 6).spikes(2, 1).gap(6).run(3, 5).gap(6).buzz(3, 1.6, 0, 1.4, 1.8).run(3, 6).letter(1.5, 4.2).gap(6).run(3, 8);
    }, (t) => {
      t.run(9, 17).e('penguin', 5).trench(5).run(5, 17).spikes(2, 1).wind(-5, -4, 26, 14, -56, 0, 3).trench(6, 3).cr(2, 0).run(7, 15).e('penguin', 4).letter(5.4, 4.6).gap(4);
    });
    b.run(10, 17).flag(4).e('snowman', 8);
    b.pz('strike');
    b.gap(26).wind(0, -3, 26, 18, -60, 0, 2.6).pl(3, 0, 2).pl(8, 1, 2).pl(13, 2, 2).pl(18, 1, 2).pl(23, 0, 2).fly('bird', 12, 7, -8, 8).letter(14, 6);
    b.run(9, 16).flag(3).spikes(7, 1);
    b.pz('relay');
    b.gap(20).wind(1, -6, 4, 14, 0, -160).pl(6, 6, 3).wind(10, -8, 4, 16, 0, -160).buzz(12, 6, 1.6, 0.4, 1.8).pl(15.6, 5, 2).letter(12, 8.6);
    b.run(6, 13).spikes(2, 1).wind(0, -2, 26, 14, -60, 0, 3.2).gap(5).run(4, 13).spikes(3, 1).gap(5).run(4, 12).spikes(3, 1).gap(7);
    b.run(4, 17).pz('herd');
    b.home(17);
  });

  /* 4-6. Clockwork in a glacier. */
  registerLevel('glacier-gears', { name: 'GLACIER GEARS', biome: 'aurora', w: 28, h: 'tall' }, (b) => {
    b.tower();
    b.up(4, 12, 4, '.').orb(2, 0, 4.4, 4.4).orb(2, 0, 4.4, 4.4, 0.33).orb(2, 0, 4.4, 4.4, 0.66).bar(2, 0, 2, -2).up(4, 4, 4).letter(1).up(3, 9, 3, 'b', { period: 2.4 }).up(3, 14, 3, 'b', { period: 2.4, phase: 0.5 }).up(3, 20, 4).spikes(3, 1).flag(1.6);
    b.vault('snapshot');
    b.up(4, 14, 4, '.').sw(1, 5, 5, 2.8).up(2, 6, 4, '#').spikes(0, 1).up(3, 11, 3).buzz(2, 2, 2.4, 0.4, 2).up(3, 17, 2, 'c').up(3, 22, 3).up(4, 15, 4, '.').orb(1.4, 0, 3.6, -3.4).orb(1.4, 0, 3.6, -3.4, 0.5).letter(1.4, 0.4).up(4, 6, 4).flag(2);
    b.up(3, 2, 3).spring(1.4).up(7, 8, 3).up(3, 13, 3, 'b', { period: 2 }).up(3, 18, 3, 'b', { period: 2, phase: 0.33 }).up(3, 13, 3, 'b', { period: 2, phase: 0.66 }).up(3, 18, 4).spikes(3, 1).letter(0.4, 4).up(5, 11, 4, '.').orb(1, 0, 4, 3.6).orb(1, 0, 4, 3.6, 0.5).bar(1, 0, 2, 1.8).up(5, 3, 4).flag(2);
    b.vault('behind');
    b.up(3, 9, 3).bar(3.4, 3, 3, 2).up(3, 15, 3).letter(1.5).up(3, 21, 3, 'b', { period: 2.2 }).up(3, 16, 2, 'c').up(3, 11, 2, 'c').up(3, 5, 3, '#').spikes(0, 1).up(3, 11, 8, '#').goal(5.6).letter(7.4, 3);
  });

  /* 4-7. A sled and a very long hill. */
  registerLevel('sled-run', { name: 'SLED RUN', biome: 'snow', h: 40 }, (b) => {
    b.start(11, 9);
    b.pz('heavy');
    b.gap(84).rail([[0.4, 0], [10, 0], [22, -6], [34, -6], [42, -12], [56, -12], [64, -6], [72, -6], [80.6, -9]], 94);
    for (const [x, u] of [[10, 0], [22, -6], [34, -6], [42, -12], [56, -12], [64, -6], [72, -6]]) b.via(x + 1, u, 1);
    b.bl(8, 1, 1, 1).buzz(15, -1, 0, 1.6, 1.8).spikes(26, 2, -5).spikes(31, 2, -5).letter(28.6, -2.6).crush(37.5, 1, 6.6, 2).bl(46, -11, 1, 1).bl(50, -10, 1, 2).fly('bird', 52, -4, -6, 6).bar(59, -7, 3, 1.8).spikes(67, 3, -5).letter(68.4, -2).bl(76, -6, 1, 2);
    b.run(11, 18).flag(4).e('penguin', 8).pl(6, 3, 2).stash(9.5, 6, 0, 3).gap(5).run(6, 16).spikes(2, 1).gap(5).run(6, 18).stash(3, 6, 1, 3).gap(4);
    b.run(3, 18).pz('gems');
    b.gap(82).rail([[0.4, 0], [8, 0], [16, 6], [26, 6], [33, 0], [40, 7], [50, 7], [58, -4], [70, -4], [78.6, -1]], 102);
    for (const [x, u] of [[8, 0], [16, 6], [26, 6], [33, 0], [40, 7], [50, 7], [58, -4], [70, -4]]) b.via(x + 1, u, 1);
    b.crush(8, 7, 6.8, 1.8).bl(20, 7, 1, 1).bl(24, 8, 1, 2).letter(24.4, 10.4).buzz(30, 6, 0, 1.6, 1.6).buzz(36.5, 6, 0, 1.6, 1.6, 0.5).bar(45, 8.4, 2, 1.5).spikes(49, 2, 8).bar(54, 4, 3, -1.7).spikes(61, 1, -3).spikes(64, 1, -3).spikes(67, 1, -3).letter(65.6, -0.6).bl(74, -1, 1, 2);
    b.run(11, 19).flag(3).spikes(9, 1).gap(5).run(4, 17).spikes(2, 1).gap(6).letter(3, 4.6);
    b.run(4, 19).pz('loft');
    b.home(17);
  });

  /* 4-8. Penguins, floor by floor. */
  registerLevel('penguin-palace', { name: 'PENGUIN PALACE', biome: 'icecave', w: 38, h: 'tall' }, (b) => {
    b.tower({ back: true });
    b.e('penguin', 12).e('penguin', 20).spikes(16, 2);
    b.storey(8, 'R').spikes(20, 1).e('penguin', 15).spikes(10, 1).e('penguin', 6).letter(10.5, 4.2).via(2, 0, 1);
    b.storey(8, 'L').flag(2.6).clear(6, b.row, 4, 2).clear(14, b.row, 5, 2).clear(23, b.row, 3, 2).loose(11.5, 5.8, 5.8).loose(20.6, 5.8, 5.8).e('penguin', 21).via(26.6, 0, 1);
    b.vault('foe', 'weight', { from: 'R' });
    b.storey(9, 'R', 6, 'b').turret(0, 0.2, 1, 1.5).e('penguin', 18).spikes(13, 2).spikes(7, 2).crush(10.5, 6.8, 6.8, 2).letter(5.6, 4.2).via(2.6, 0, 1);
    b.storey(9, 'L').flag(3).belt(5, 18, -52).spikes(9, 1).spikes(14, 1).spikes(19, 1).bat(12, 6).bat(17, 6).letter(24.4, 4.6).via(26, 0, 1);
    b.vault('tag', 'crack', { from: 'R' });
    b.storey(9, 'R', 6, 'c').clear(8, b.row, 14, 2).sw(12, 6, 5.4, 2.6).sw(18.6, 6, 5.4, 2.6, 0.5).letter(15.3, 5.2).e('penguin', 4).via(2, 0, 1);
    b.storey(9, 'L').e('penguin', 8).e('snowman', 13).e('penguin', 18).spikes(11, 1).spikes(16, 1).goal(25.4).letter(23, 4.4);
  });

  /* 4-9. The mountain itself. */
  registerLevel('aurora-peak', { name: 'AURORA PEAK', biome: 'aurora', w: 28, h: 'tall' }, (b) => {
    b.tower();
    b.e('penguin', 14).up(3, 8, 4, '#').spikes(0, 1).up(3, 14, 3).up(3, 20, 4).e('snowman', 3).up(3, 14, 2, 'c').up(3, 8, 4, '#').spikes(0, 1).letter(2.4).up(3, 2, 3).spring(1.4).up(7, 8, 3).fly('bird', 5, 4, -5, 9).up(3, 14, 3, 'b', { period: 2.4 }).up(3, 20, 4, '#').spikes(3, 1).flag(1.6);
    b.vault('airlock').up(3, 20, 4);
    b.wind(-18, -2, 22, 14, -54, 0, 3).up(3, 14, 3).up(3, 8, 3, '#').spikes(2, 1).up(3, 2, 3).up(3, 8, 2, 'c').up(3, 13, 3).letter(1.5).up(3, 19, 4).e('penguin', 2).up(4, 11, 4, '.').orb(2, 0, 4, 3.8).orb(2, 0, 4, 3.8, 0.5).bar(2, 0, 2, -1.8).up(5, 3, 4).flag(2);
    b.vault('targets');
    b.up(3, 9, 3).loose(1.4, 7, 6.8).up(3, 15, 3, '#').spikes(0, 1).up(3, 21, 3).spring(1.6).up(7, 14, 4, '#').spikes(0, 1).letter(2, 4.4).up(3, 8, 2, 'c').up(3, 3, 3).e('snowman', 0.8).up(3, 9, 3, 'b', { period: 2 }).up(3, 14, 3, 'b', { period: 2, phase: 0.5 }).up(3, 20, 4).flag(2);
    b.up(3, 14, 4, '.').sw(1, 5, 5, 2.6).up(3, 5, 4, '#').spikes(0, 1).letter(3, 4.2).up(3, 11, 2, 'c').buzz(1, 2, 2.4, 0.6, 1.8).up(3, 16, 2, 'c').up(3, 21, 3).up(3, 15, 3, '#').spikes(2, 1).up(3, 9, 3).letter(1.5).up(3, 14, 8, '#').goal(5.6);
  });

  /* 4-10. Boss. Peppermint is right there in the ice... for a moment. */
  registerLevel('grumble-yeti', { name: 'THE SUMMIT', biome: 'aurora', boss: 'GRUMBLE THE YETI' }, (b) => {
    b.arena('yeti', 27).crate(9).crate(18).pl(3, 4, 4).pl(20, 4, 4);
    b.level.peppermint = { x: 13.5 * 16, y: 10.4 * 16, fate: 'ufo' };
  });
})(typeof window !== 'undefined' ? window : globalThis);
