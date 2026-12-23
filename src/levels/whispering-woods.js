/* Whispering Woods - the demo level. Units are tiles (16 px).
 * Jump budget: single jump = 3 rows up / 4 columns across,
 *              double jump = 5 rows up / 7 columns across. */
(function (root) {
  'use strict';
  root.PBA.registerLevel('whispering-woods', { name: 'WHISPERING WOODS', w: 522, h: 26 }, (b) => {
    /* ---------- A. Introduction: safe, flat, one idea at a time ---------- */
    b.ground(0, 22, 17).ground(22, 30, 16).ground(30, 38, 15).ground(38, 46, 17);
    b.ground(46, 49, 19); // a "gap" you can climb out of
    b.ground(49, 60, 17).ground(60, 70, 13).ground(70, 80, 17);
    b.plank(25, 13, 4).plank(40, 14, 4);
    b.spawn(5);
    b.hint(9, 'move').hint(19.5, 'jump').hint(56, 'double');
    b.line(12, 16, 4);
    b.arc(20, 24, 14.5, 1.5, 3);
    b.line(25.5, 12, 4);
    b.line(32, 14, 3, 2);
    b.line(40.5, 13, 4);
    b.arc(45, 50, 15.8, 2, 4);
    b.drop(58.2, 14).drop(59, 12).drop(60.4, 11);
    b.line(63, 12, 4);
    b.arc(70.5, 73.5, 13, 0.5, 3);

    /* ---------- B. First encounter: a slime waits right under a ledge ---- */
    b.ground(80, 88, 15).ground(88, 104, 17);
    b.hint(83, 'stomp');
    b.slime(93, [89.5, 99]);
    b.arc(88.5, 92, 14.2, 0.8, 3);
    b.ground(107, 120, 17).slime(114);
    b.arc(103, 108, 15.5, 2, 4);
    b.plank(110, 14, 4).plank(115, 11, 3);
    b.line(110.5, 13, 4).line(115.5, 10, 3);
    b.ground(123, 133, 16);
    b.arc(119.5, 123.5, 15, 1.6, 3);
    b.block(135, 14, 3, 2);
    b.line(135.5, 13, 3);
    b.ground(140, 158, 17).slime(146, [143, 150]).slime(153, [150.5, 157]);
    b.block(147, 13, 4, 2);
    b.line(147.5, 12, 4);

    /* ---------- C. Forest exploration: high road, low road, one secret --- */
    b.ground(158, 176, 17).mushroom(168);
    b.plank(163, 14, 3).plank(167, 11, 3).plank(172, 8, 4);
    b.line(163.5, 13, 3).line(167.5, 10, 3).line(172.5, 7, 4);
    b.ground(176, 184, 15).ground(184, 192, 13).ground(192, 200, 17);
    b.block(179, 7, 5, 2).block(188, 8, 4, 2).block(195, 9, 4, 2); // canopy route
    b.line(179.5, 6, 5).line(188.5, 7, 4).arc(192, 195, 7, 1, 3).line(195.5, 8, 4);
    b.mushroom(188, [185, 191.5], 10);
    b.line(178, 14, 4).line(186, 12, 3, 2);
    // The shaft. Its right-hand wall is only a curtain of earth.
    b.ground(200, 204, 24).plank(200, 21, 2);
    b.ground(204, 228, 17).cave(204, 20, 15, 4);
    b.secret(204, 20, 15, 4);
    b.line(202, 18.5, 3, 0, 1.6).line(203.6, 23, 6, 1.6).pot(216, 24);
    b.mushroom(212).mushroom(223, [218, 227]);
    b.plank(208, 14, 3).plank(213, 11, 4);
    b.line(208.5, 13, 3).line(213.5, 10, 4);
    b.ground(228, 236, 14).ground(236, 246, 11).ground(246, 252, 14).ground(252, 292, 17);
    b.mushroom(242);
    b.line(230, 13, 3, 2).line(238, 10, 4, 1.6);
    b.arc(246, 250, 10.5, 0.6, 3);

    /* ---------- D. The clearing: breathe, heal, checkpoint --------------- */
    b.checkpoint(275);
    b.line(268, 16, 3).line(280, 16, 3);

    /* ---------- E. Platforming challenge --------------------------------- */
    b.mover(293, 17, 5, 0, 5);
    b.line(295, 15.5, 4, 1.4);
    b.ground(301, 314, 17).bee(308, 15.2, 2.5, 0.4, 3.6); // meet the bee over solid ground
    b.arc(313.5, 320.5, 15.5, 3, 5); // first gap that needs the double jump
    b.ground(320, 326, 16);
    b.mover(327.5, 16, 0, -6, 5);
    b.line(329, 13, 3, 0, -1.6);
    b.ground(333, 341, 10);
    b.line(334.5, 9, 4, 1.5);
    b.ground(346, 350, 11).ground(355, 359, 12).bee(343.5, 7.6, 0.6, 1.4, 2.8).bee(352.5, 8.6, 0.6, 1.4, 2.8, 0.5);
    b.line(347, 10, 3).line(356, 11, 3);
    b.ground(362, 372, 15).mushroom(367);
    b.mover(373, 15, 4, 0, 4.4).mover(381, 14, 4, 0, 4.4, 0.5).bee(380, 10.2, 0, 1.2, 2.6);
    b.line(375, 13, 3, 1.5).line(383, 12, 3, 1.3);
    b.ground(389, 401, 16).mushroom(394, [390, 399]);
    b.plank(391, 13, 3).plank(396, 10, 3);
    b.line(391.5, 12, 3).line(396.5, 9, 3).line(399.6, 6.8, 1);
    b.bee(404, 13.6, 1, 0.8, 3); // stomp it for a boost, or clear it with a double jump
    b.arc(400.5, 407, 14.5, 3, 5);
    b.ground(407, 424, 17).slime(420, [416, 423]);
    b.checkpoint(411);

    /* ---------- F. The last climb, the ridge and the leap home ----------- */
    b.block(427, 15, 3, 2).block(433, 13, 3, 2);
    b.line(427.5, 14, 3).line(433.5, 12, 3);
    b.mover(438, 13, 0, -5, 4.6);
    b.line(439.5, 11, 3, 0, -1.4);
    b.ground(443, 452, 8).mushroom(448);
    b.ground(456, 461, 8).bee(454, 5.4, 0.5, 1, 2.6);
    b.plank(461, 8, 8);
    b.ground(469, 477, 8).slime(473);
    b.line(445, 7, 4, 1.6).line(457, 7, 3, 1.5).line(462, 7, 6, 1.2);
    // The big leap: these trace the real fall, so following them lands you home.
    b.drop(478, 5.6).drop(479.2, 4.8).drop(480.4, 5.2).drop(481.5, 6.8).drop(482.4, 9.2).drop(483.2, 12).drop(484, 15);
    b.ground(481, 522, 17);
    b.goal(504);
    b.block(518, 9, 4, 8); // forest wall behind the signpost
    b.line(490, 16, 5, 1.5);

    /* ---------- Dressing -------------------------------------------------- */
    b.deco('tree', [2, 14, 34, 52, 67, 75, 86, 101, 118, 129, 143, 156, 160, 174, 181, 193, 206, 225, 232, 244, 249, 255, 287, 303, 312, 324, 338, 364, 371, 398, 414, 422, 444, 459, 475, 487, 499, 512], 10);
    b.deco('bigtree', [4.6, 17, 54.5, 77.5, 99, 126, 141.8, 162.2, 170, 209.5, 220, 258, 264, 284, 290, 310, 392, 408.6, 484, 509, 515], 12);
    b.deco('bush', [0.8, 24, 31.5, 44, 51, 65, 72, 82, 96, 109, 124, 131, 145, 157, 165, 177, 194, 205, 217, 229, 237, 247, 253.5, 261, 271.5, 288.5, 302, 321, 334, 363, 369, 390, 400, 409.5, 423, 451, 470, 482, 496.5, 507], 7);
    b.deco('flower', [7, 11.5, 28, 36.5, 42, 58.6, 74, 85, 102.5, 112, 128, 142.6, 154.8, 172.8, 179.5, 198, 207.5, 214.5, 226.5, 240, 254.5, 259.5, 266, 267.2, 270, 278, 281.6, 283, 286, 306, 313, 325, 348.4, 365.6, 396.5, 413, 418, 446.5, 471.6, 488, 492.6, 495, 501, 510.5], 7);
    b.deco('tulip', [10.4, 26.2, 50, 71.2, 98, 117, 132, 152, 159, 183, 211, 219, 234.6, 256, 268.6, 273, 279.3, 285, 304.4, 322.5, 340, 357.6, 393.4, 412, 415.6, 458, 483.4, 489.4, 494, 500, 506, 508], 7);
    b.deco('toadstool', [16, 37, 53, 78.4, 100, 119, 130, 157.4, 161, 171.5, 175, 182, 197, 210.4, 222, 227.4, 245, 262.5, 289.5, 311, 366.4, 397.4, 410, 421, 476, 498, 511.4], 7);
    b.deco('tuft', [3, 8, 13, 21, 27, 33, 39, 57, 62, 69, 79, 84, 90, 95, 108, 116, 125, 144, 149, 155.6, 164, 169, 178, 186, 196, 213, 218, 224, 231, 239, 243, 251, 257, 263, 269, 277, 282, 291, 305, 309, 323, 336, 347, 356, 368, 395, 417, 419, 449, 460, 474, 485, 491, 497, 503, 513], 10);
    b.fence(62, 66).fence(270, 274).fence(276, 280).fence(334, 338).fence(346, 350).fence(355, 359).fence(461, 469).fence(505, 509);
    b.deco('caverock', [207, 212, 218], 21);
    for (const [x, y] of [[8, 14], [51, 14.5], [98, 14], [129, 13], [176.5, 12], [225, 14], [262, 14], [269, 15], [279, 14.5], [285, 13.8], [365, 12.5], [415, 14], [488, 14], [500, 14.5], [508, 14]]) b.air('butterfly', x, y);
  });
})(typeof window !== 'undefined' ? window : globalThis);
