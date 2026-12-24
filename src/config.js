/* Pixel Bear Adventure - shared constants, palette and gameplay tuning.
 * Every file is a classic script hanging off one PBA namespace, so index.html
 * runs by double-click (file://) with no server, bundler or dependencies. */
(function (root) {
  'use strict';
  const PBA = (root.PBA = root.PBA || {});

  PBA.VIEW_W = 384;
  PBA.VIEW_H = 216;
  PBA.TILE = 16;
  PBA.STEP = 1 / 120; // fixed simulation step, independent of display rate

  // Single-letter colours used by the text sprites. The first group was sampled
  // from the original 2016 artwork; the second group extends it in the same key.
  PBA.PAL = {
    f: '#0b0704', // sprite outline
    k: '#3b230d', // bear shadow
    j: '#5b360d', // bear mid
    o: '#7d5219', // bear light (muzzle, belly)
    l: '#babaaf', // polar shadow
    m: '#dce1d5', // polar mid
    r: '#fffff8', // white
    2: '#19140e', // terrain outline
    3: '#43a846', // leaf light
    a: '#3a7f47', // leaf mid
    7: '#2d4a44', // leaf dark
    0: '#429ad9', // sky / water
    1: '#7ed5d2', // water light
    p: '#eda434', // earth
    h: '#ba723c', // earth shadow
    v: '#93492c', // earth dark
    t: '#9fb33c', // stem

    Y: '#ffd23f',
    H: '#fff3a8',
    O: '#e08a1e',
    G: '#f2b632',
    D: '#a85f1c',
    R: '#d8402f',
    Q: '#9c2a26',
    P: '#f4899b',
    C: '#f4e3bd',
    c: '#d3b483',
    w: '#7fb6d6',
    W: '#dff4fb',
    M: '#7a2b1d',
    A: '#f3852b',
    B: '#c9571c',
    E: '#ffb85a',
  };

  PBA.TUNING = {
    runSpeed: 106,
    groundAccel: 1050,
    groundDecel: 1350,
    airAccel: 820,
    airDecel: 520,
    gravityUp: 950,
    gravityDown: 1150,
    apexSpeed: 42, // below this |vy| a held jump floats a little
    apexGravity: 0.55,
    maxFall: 310,
    jumpSpeed: 330,
    doubleJumpSpeed: 285,
    jumpCut: 0.45, // vy multiplier when the button is released early
    coyote: 0.1,
    jumpBuffer: 0.12,
    stompBounce: 235,
    stompBounceHeld: 320,
    springSpeed: 440,
    iceAccel: 380, // slippery ground: slow to start...
    iceDecel: 190, // ...and slower to stop
    swimSpeed: 78,
    swimAccel: 420,
    swimGravity: 330,
    swimSink: 62,
    swimStroke: 150,
    blastSpeed: 390, // out of a barrel
    sandSpeed: 46, // wading through quicksand
    sandSink: 30,
    sandHop: 215,
    beltSpeed: 52,
    crumbleTime: 0.5,
    hearts: 3,
    invulnerable: 1.2,
    hurtLock: 0.24,
  };
})(typeof window !== 'undefined' ? window : globalThis);
