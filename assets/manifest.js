/* Drop original artwork into assets/original/ and list it here to replace the
 * built-in sprite of the same name. Sheets are one horizontal row of equal cells.
 *
 *   bear: {
 *     src: 'assets/original/bear.png',
 *     fw: 20, fh: 20,          // cell size
 *     ax: 10, ay: 20,          // anchor: centre of the feet
 *     anims: { idle: { frames: [0, 1], fps: 3 }, run: { frames: [2, 3, 4, 5], fps: 12 } },
 *   },
 *
 * Names: bear, peppermint, slime, mushroom, bee, honey, pot, heart, heartEmpty,
 * flag, sign, goal, platform, bubble, butterfly, tree, treeTrunk, bigtree,
 * bigtreeTrunk, bush, flower, tulip, toadstool, tuft, caverock, fence. */
window.PBA.ASSET_OVERRIDES = {};
