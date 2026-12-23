/* Biomes: colours, plants, weather, music and physics quirks in one table.
 * terrain letters: 2 outline, 3/a grass, p/r/h/v earth (see sprites.js).
 * plants: [sprite, chance per column, needs flat ground, grows under water]. */
(function (root) {
  'use strict';
  const PBA = root.PBA;

  PBA.BIOMES = {
    woods: {
      terrain: {}, brambles: ['#19140e', '#2f5a4c', '#23403a'], weather: 'leaf', song: 'woods',
      plants: [['bigtree', 0.07, true], ['tree', 0.13, true], ['bush', 0.12, true], ['flower', 0.16], ['tulip', 0.14], ['toadstool', 0.1], ['tuft', 0.3]],
    },
    // The original's brown brick caves
    mossy: {
      cave: true, terrain: {}, brambles: ['#19140e', '#3a4a35', '#2a332a'], weather: 'dust', song: 'cave', hang: 'stalactite',
      plants: [['bush', 0.05, true], ['toadstool', 0.22], ['caverock', 0.2], ['tuft', 0.3]],
    },
    beach: {
      terrain: { 3: '#7fd44e', a: '#3fa65c', p: '#f3d48a', r: '#fff8dc', h: '#d9a866', v: '#c08a4e' }, brambles: ['#143a4a', '#2f7f9a', '#1f5f7c'], weather: 'none', song: 'beach',
      plants: [['palm', 0.17, true], ['fern', 0.14, true], ['hibiscus', 0.16], ['shell', 0.12], ['starfish', 0.08], ['tuft', 0.25], ['seaweed', 0.3, false, true], ['coral', 0.25, false, true]],
    },
    sunset: {
      terrain: { 3: '#b5c84a', a: '#5f8f4c', p: '#eeb46e', r: '#ffe9c0', h: '#c98850', v: '#a5653e' }, brambles: ['#2a1a3a', '#6a4a7a', '#4a335c'], weather: 'none', song: 'beach',
      plants: [['palm', 0.17, true], ['fern', 0.12, true], ['hibiscus', 0.18], ['shell', 0.12], ['tuft', 0.2], ['seaweed', 0.3, false, true], ['coral', 0.25, false, true]],
    },
    // The original's second world: purple sky, orange trees, pink earth
    dusk: {
      terrain: { 2: '#3a1420', 3: '#f2a03e', a: '#bb3448', h: '#c993c6', p: '#e8bade', r: '#fdf1fb', v: '#a273a6' }, brambles: ['#2a1016', '#7a3428', '#5a241f'], weather: 'ember', song: 'dusk',
      plants: [['bigorange', 0.08, true], ['orange', 0.15, true], ['orangebush', 0.12, true], ['bone', 0.08, true], ['duskflower', 0.16], ['tuftdusk', 0.25]],
    },
    crystal: {
      cave: true, terrain: { 2: '#14122a', 3: '#7f92e6', a: '#4d5cb0', p: '#57528f', r: '#8fdcea', h: '#45417a', v: '#37335f' }, brambles: ['#0e0c20', '#3a3a78', '#292858'], weather: 'spark', song: 'cave', hang: 'crystalhang',
      plants: [['crystal', 0.2, true], ['crystalsmall', 0.25], ['glowshroom', 0.2]],
    },
    snow: {
      slippery: true, terrain: { 2: '#1c2c44', 3: '#f6fcff', a: '#b6dcf0', p: '#82b6da', r: '#dcf3fc', h: '#6397c1', v: '#4d7daa' }, brambles: ['#16263c', '#4f7ea6', '#38608a'], weather: 'snow', song: 'snow',
      plants: [['bigpine', 0.1, true], ['pine', 0.18, true], ['snowbush', 0.12, true], ['iceshard', 0.12], ['snowtuft', 0.2]],
    },
    icecave: {
      cave: true, slippery: true, terrain: { 2: '#12203a', 3: '#cdf3fc', a: '#7fc6e6', p: '#4f7fb5', r: '#a8e2f5', h: '#3f6a9e', v: '#335a8a' }, brambles: ['#0f1c30', '#3b6a94', '#2a4e74'], weather: 'spark', song: 'cave', hang: 'iciclehang',
      plants: [['iceshard', 0.3], ['snowbush', 0.08, true], ['snowtuft', 0.2]],
    },
    aurora: {
      slippery: true, terrain: { 2: '#11162e', 3: '#e6efff', a: '#94acdf', p: '#5a6cae', r: '#b2c3f0', h: '#475892', v: '#39487a' }, brambles: ['#0c1024', '#3a4a86', '#2a3566'], weather: 'snow', song: 'snow',
      plants: [['bigpine', 0.1, true], ['pine', 0.18, true], ['snowbush', 0.12, true], ['iceshard', 0.14], ['snowtuft', 0.2]],
    },
  };

  PBA.WORLDS = [
    { name: 'WHISPERING WOODS', biome: 'woods' },
    { name: 'COCONUT COAST', biome: 'beach' },
    { name: 'AMBER DUSK', biome: 'dusk' },
    { name: 'FROSTY PEAKS', biome: 'snow' },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
