/* Biomes: colours, plants, weather, music and physics quirks in one table.
 * terrain letters: 2 outline, 3/a grass, p/r/h/v earth (see sprites.js).
 * rock: the wall drawn behind underground areas (face, mortar, glint).
 * plants: [sprite, chance per column, needs flat ground, grows under water].
 * trap: colours of turning fire bars (core, glow, edge). */
(function (root) {
  'use strict';
  const PBA = root.PBA;

  const woodsPlants = [['bigtree', 0.07, true], ['tree', 0.13, true], ['bush', 0.12, true], ['flower', 0.16], ['tulip', 0.14], ['toadstool', 0.1], ['tuft', 0.3]];
  const FIRE = ['#fff3a8', '#f3852b', '#9c2a26'], THORN = ['#f4899b', '#8a63bd', '#3b1f4a'], ICE = ['#fffff8', '#a9d6ee', '#335a8a'], PLASMA = ['#fffff8', '#7dff9a', '#1c7a4a'];
  PBA.BIOMES = {
    /* ---------------------------- 1. The woods --------------------------- */
    woods: {
      terrain: {}, rock: ['#5f5140', '#4b3f33', '#6f5f4a'], brambles: ['#19140e', '#2f5a4c', '#23403a'], weather: 'leaf', song: 'woods', trap: THORN, plants: woodsPlants,
    },
    mossy: { // the original's brown brick caves
      cave: true, terrain: {}, rock: ['#5f5140', '#4b3f33', '#6f5f4a'], brambles: ['#19140e', '#3a4a35', '#2a332a'], weather: 'dust', song: 'cave', hang: 'stalactite', trap: THORN,
      plants: [['toadstool', 0.2], ['caverock', 0.16], ['tuft', 0.3]],
    },
    /* ---------------------------- 2. The coast --------------------------- */
    beach: {
      terrain: { 3: '#7fd44e', a: '#3fa65c', p: '#f3d48a', r: '#fff8dc', h: '#d9a866', v: '#c08a4e' }, rock: ['#7d6a52', '#665641', '#947f63'], brambles: ['#143a4a', '#2f7f9a', '#1f5f7c'], weather: 'none', song: 'beach', trap: FIRE,
      plants: [['palm', 0.17, true], ['fern', 0.14, true], ['hibiscus', 0.16], ['shell', 0.12], ['starfish', 0.08], ['tuft', 0.25], ['seaweed', 0.3, false, true], ['coral', 0.25, false, true]],
    },
    tidecave: {
      cave: true, terrain: { 3: '#4fc3a8', a: '#2f8a84', p: '#7c95a8', r: '#c7dbe2', h: '#5f778c', v: '#4b6076' }, rock: ['#2f4c5e', '#263e4f', '#3b5d70'], brambles: ['#0f2430', '#2f6f7a', '#1f4c58'], weather: 'spark', song: 'cave', hang: 'stalactite', trap: ICE,
      plants: [['shell', 0.16], ['starfish', 0.12], ['seaweed', 0.4, false, true], ['coral', 0.35, false, true]],
    },
    sunset: {
      terrain: { 3: '#b5c84a', a: '#5f8f4c', p: '#eeb46e', r: '#ffe9c0', h: '#c98850', v: '#a5653e' }, rock: ['#6a4a5c', '#573c4d', '#7d5a6b'], brambles: ['#2a1a3a', '#6a4a7a', '#4a335c'], weather: 'none', song: 'beach', trap: FIRE,
      plants: [['palm', 0.17, true], ['fern', 0.12, true], ['hibiscus', 0.18], ['shell', 0.12], ['tuft', 0.2], ['seaweed', 0.3, false, true], ['coral', 0.25, false, true]],
    },
    /* ---------------------------- 3. The dusk ---------------------------- */
    dusk: { // the original's second world: purple sky, orange trees, pink earth
      terrain: { 2: '#3a1420', 3: '#f2a03e', a: '#bb3448', h: '#c993c6', p: '#e8bade', r: '#fdf1fb', v: '#a273a6' }, rock: ['#5a3558', '#4a2b49', '#6b4268'], brambles: ['#2a1016', '#7a3428', '#5a241f'], weather: 'ember', song: 'dusk', trap: THORN,
      plants: [['bigorange', 0.08, true], ['orange', 0.15, true], ['orangebush', 0.12, true], ['bone', 0.08, true], ['duskflower', 0.16], ['tuftdusk', 0.25]],
    },
    crystal: {
      cave: true, terrain: { 2: '#14122a', 3: '#7f92e6', a: '#4d5cb0', p: '#57528f', r: '#8fdcea', h: '#45417a', v: '#37335f' }, rock: ['#2d2a54', '#232046', '#38356a'], brambles: ['#0e0c20', '#3a3a78', '#292858'], weather: 'spark', song: 'cave', hang: 'crystalhang', trap: THORN,
      plants: [['crystal', 0.2, true], ['crystalsmall', 0.25], ['glowshroom', 0.2]],
    },
    /* ---------------------------- 4. The peaks --------------------------- */
    snow: {
      slippery: true, terrain: { 2: '#1c2c44', 3: '#f6fcff', a: '#b6dcf0', p: '#82b6da', r: '#dcf3fc', h: '#6397c1', v: '#4d7daa' }, rock: ['#3b6a90', '#2f587c', '#4a7ca3'], brambles: ['#16263c', '#4f7ea6', '#38608a'], weather: 'snow', song: 'snow', trap: ICE,
      plants: [['bigpine', 0.1, true], ['pine', 0.18, true], ['snowbush', 0.12, true], ['iceshard', 0.12], ['snowtuft', 0.2]],
    },
    icecave: {
      cave: true, slippery: true, terrain: { 2: '#12203a', 3: '#cdf3fc', a: '#7fc6e6', p: '#4f7fb5', r: '#a8e2f5', h: '#3f6a9e', v: '#335a8a' }, rock: ['#2f587c', '#274a6b', '#3b6a90'], brambles: ['#0f1c30', '#3b6a94', '#2a4e74'], weather: 'spark', song: 'cave', hang: 'iciclehang', trap: ICE,
      plants: [['iceshard', 0.3], ['snowtuft', 0.2]],
    },
    aurora: {
      slippery: true, terrain: { 2: '#11162e', 3: '#e6efff', a: '#94acdf', p: '#5a6cae', r: '#b2c3f0', h: '#475892', v: '#39487a' }, rock: ['#2f3c78', '#273266', '#3a4a8c'], brambles: ['#0c1024', '#3a4a86', '#2a3566'], weather: 'snow', song: 'snow', trap: ICE,
      plants: [['bigpine', 0.1, true], ['pine', 0.18, true], ['snowbush', 0.12, true], ['iceshard', 0.14], ['snowtuft', 0.2]],
    },
    /* ---------------------------- 5. The desert -------------------------- */
    desert: {
      terrain: { 2: '#3a1f12', 3: '#ffe49a', a: '#e8b25a', p: '#e0954a', r: '#ffd694', h: '#c1713a', v: '#9c5430' }, rock: ['#8a5a3c', '#734930', '#a06d4a'], brambles: ['#2a140c', '#8a4a2c', '#5f301f'], weather: 'sand', song: 'desert', trap: FIRE,
      plants: [['cactus', 0.16, true], ['smallcactus', 0.14], ['skull', 0.08], ['drybush', 0.16], ['sandtuft', 0.2]],
    },
    pyramid: {
      cave: true, blocks: true, terrain: { 2: '#2a170c', 3: '#ffd23f', a: '#c98a2c', p: '#c79a5e', r: '#efd09a', h: '#a3763f', v: '#7d562c' }, rock: ['#6b4a2c', '#553a22', '#80593a'], brambles: ['#1c0f08', '#6a3f20', '#472a16'], weather: 'dust', song: 'desert', trap: FIRE, glyphs: true,
      plants: [['urn', 0.12], ['torch', 0.12], ['skull', 0.06]],
    },
    /* ---------------------------- 6. The castle -------------------------- */
    grave: {
      terrain: { 2: '#0f0e1c', 3: '#7fae6a', a: '#3f6a56', p: '#5f5474', r: '#9a8fb0', h: '#4b415f', v: '#39314b' }, rock: ['#352c4a', '#2a233c', '#42375a'], brambles: ['#0a0914', '#4a2f5c', '#2f1f40'], weather: 'fog', song: 'castle', trap: FIRE,
      plants: [['deadtree', 0.16, true], ['tomb', 0.16], ['cross', 0.12], ['pumpkin', 0.1], ['gravetuft', 0.22]],
    },
    castle: {
      cave: true, blocks: true, terrain: { 2: '#0d0c18', 3: '#b0455a', a: '#742b45', p: '#6d6a86', r: '#a6a4bd', h: '#565370', v: '#413f58' }, rock: ['#2f2b44', '#252238', '#3c3755'], brambles: ['#080712', '#4a1f3a', '#2f1428'], weather: 'dust', song: 'castle', trap: FIRE, windows: true,
      plants: [['candle', 0.16], ['skull', 0.06], ['torch', 0.1]],
    },
    /* ---------------------------- 7. Outer space ------------------------- */
    space: {
      gravity: 0.5, terrain: { 2: '#14122a', 3: '#d9d6ea', a: '#9b97b8', p: '#787494', r: '#b5b1cd', h: '#625e7e', v: '#4d4a66' }, rock: ['#3b3855', '#2f2d46', '#4a4768'], brambles: ['#0a0818', '#5a2f8a', '#371f5c'], weather: 'star', song: 'space', trap: PLASMA,
      plants: [['moonrock', 0.16], ['crater', 0.16], ['spaceflower', 0.14], ['antenna', 0.07, true]],
    },
    station: {
      cave: true, blocks: true, gravity: 0.5, terrain: { 2: '#10182a', 3: '#7dff9a', a: '#2f9a78', p: '#7f93ad', r: '#c5d5e6', h: '#637690', v: '#4a5b73' }, rock: ['#26334a', '#1c273a', '#33445f'], brambles: ['#080d18', '#1c7a4a', '#125034'], weather: 'spark', song: 'space', trap: PLASMA, panels: true,
      plants: [['lamp', 0.12], ['antenna', 0.05, true]],
    },
  };

  PBA.WORLDS = [
    { name: 'WHISPERING WOODS', biome: 'woods' },
    { name: 'COCONUT COAST', biome: 'beach' },
    { name: 'AMBER DUSK', biome: 'dusk' },
    { name: 'FROSTY PEAKS', biome: 'snow' },
    { name: 'SCORCHING SANDS', biome: 'desert' },
    { name: 'CREEPY CASTLE', biome: 'castle' },
    { name: 'OUTER SPACE', biome: 'space' },
  ];
  PBA.PER_WORLD = 10; // nine levels and a boss
})(typeof window !== 'undefined' ? window : globalThis);
