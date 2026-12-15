// scenes.js — six hand-painted plates and their planted differences.
// Each scene draws itself twice: draw(g, false) is the original, draw(g, true)
// is the twin. The twin differs only where a difference in the scene's list
// says it does, and every difference carries the click target {x, y, r} that
// matches the pixels that change. Seeded decoration is identical on both
// sides, so the hunt is always fair.

import {
  PANEL_W, PANEL_H, skyGradient, circle, ellipse, rect, roundRect, poly, line,
  sunDisc, moonCrescent, cloudPuff, starField, birdMark, hillBand, pineTree,
  roundTree, windowGlow, gabledHouse, shade, lantern, lanternString, sailBoat,
  waveLines, person, cat, marketStall, crateOfFruit, signBoard, stoneLantern,
  toriiGate, flowerPatch, grassTufts, bunting, paperGrain,
} from "./art.js";
import { mulberry32 } from "./rng.js";

function diff(id, x, y, r, kind, label) {
  return { id, x, y, r, kind, label };
}

/* ------------------------------------------------------------------ harbor */

function barrel(g, x, y) {
  roundRect(g, x - 17, y - 42, 34, 42, 7, "#9a6a44");
  line(g, x - 17, y - 30, x + 17, y - 30, "#6b4a35", 3.4);
  line(g, x - 17, y - 12, x + 17, y - 12, "#6b4a35", 3.4);
  ellipse(g, x, y - 42, 17, 5.5, "#b5855a");
}

function lighthouse(g, x, baseY, lampLit) {
  poly(g, [[x - 30, baseY], [x + 30, baseY], [x + 19, baseY - 150], [x - 19, baseY - 150]], "#f6e8cf");
  poly(g, [[x - 27, baseY - 38], [x + 27, baseY - 38], [x + 24, baseY - 78], [x - 24, baseY - 78]], "#d64545");
  poly(g, [[x - 22, baseY - 112], [x + 22, baseY - 112], [x + 19, baseY - 150], [x - 19, baseY - 150]], "#d64545");
  rect(g, x - 24, baseY - 160, 48, 10, "#43264a");
  roundRect(g, x - 15, baseY - 188, 30, 30, 4, lampLit ? "#ffd98a" : "#3c4a63");
  if (lampLit) {
    const grad = g.createRadialGradient(x, baseY - 173, 6, x, baseY - 173, 95);
    grad.addColorStop(0, "rgba(255,214,130,0.75)");
    grad.addColorStop(1, "rgba(255,214,130,0)");
    g.fillStyle = grad;
    g.fillRect(x - 95, baseY - 268, 190, 190);
    poly(g, [[x - 12, baseY - 173], [x - 190, baseY - 205], [x - 190, baseY - 128]], "rgba(255,220,150,0.20)");
  }
  poly(g, [[x - 22, baseY - 188], [x + 22, baseY - 188], [x, baseY - 216]], "#7a2e4d");
  circle(g, x, baseY - 220, 5, "#c9973f");
  roundRect(g, x - 9, baseY - 34, 18, 34, 8, "#43264a");
}

function drawHarbor(g, twin) {
  skyGradient(g, [[0, "#7fb2d9"], [0.38, "#f2c98a"], [0.62, "#f7ddae"], [1, "#f7ddae"]]);
  sunDisc(g, 452, 148, 40, "#ffb84d", "rgba(255,190,90,0.55)");
  cloudPuff(g, 120, 74, 0.9, "rgba(255,244,220,0.92)");
  if (!twin) cloudPuff(g, 300, 82, 0.62, "rgba(255,244,220,0.9)");
  cloudPuff(g, 520, 56, 0.7, "rgba(255,240,214,0.85)");
  birdMark(g, 196, 128, 1, "#4a3a5c");
  birdMark(g, 238, 104, 0.8, "#4a3a5c");
  if (!twin) birdMark(g, 84, 152, 1.15, "#4a3a5c");
  birdMark(g, 352, 70, 0.75, "#4a3a5c");
  hillBand(g, 318, 44, "#8aa87e", 41);
  hillBand(g, 348, 30, "#6d9168", 42);
  // shore houses
  gabledHouse(g, 28, 356, 118, 96, "#fdf0d5", "#b3543f", { chimney: true, doorColor: twin ? "#3f7a5c" : "#7a3b6d", windows: 3, upperWindow: true });
  gabledHouse(g, 156, 362, 92, 76, "#f9e3ba", "#7a4a6d", { doorColor: "#3f6d8a", windows: 2 });
  roundTree(g, 268, 368, 34, "#4d7a52", "#6d9a5e", "#e88ca0");
  lighthouse(g, 515, 378, !twin);
  poly(g, [[462, 392], [575, 392], [600, 430], [440, 430]], "#7d7f8c");
  // sea
  const sea = g.createLinearGradient(0, 356, 0, PANEL_H);
  sea.addColorStop(0, "#5f9db8");
  sea.addColorStop(1, "#2e6d8f");
  g.fillStyle = sea;
  g.fillRect(0, 378, PANEL_W, PANEL_H - 378);
  g.globalAlpha = 0.5;
  for (let i = 0; i < 9; i++) ellipse(g, 452 + Math.sin(i * 2.3) * 16, 396 + i * 15, 34 - i * 1.6, 3.4, "#ffd98a");
  g.globalAlpha = 1;
  waveLines(g, 77, 392, 528, "#cfeaf2", 46);
  sailBoat(g, 218, 446, 1.02, "#8a4a5c", "#fdf6e0", twin ? "#2e8a8a" : "#d64545");
  if (twin) {
    g.strokeStyle = "#d64545";
    g.lineWidth = 5;
    for (const yy of [392, 412]) line(g, 226, yy, 262 - (yy - 392) * 0.55, yy, "#d64545", 5);
  }
  sailBoat(g, 392, 486, 0.62, "#3f6d8a", "#f9e3ba", "#e8a33d");
  // buoy
  poly(g, [[338, 492], [362, 492], [356, 466], [344, 466]], "#d64545");
  rect(g, 343, 476, 14, 6, "#fdf6e0");
  circle(g, 350, 461, 5, "#d64545");
  ellipse(g, 350, 496, 26, 5, "rgba(207,234,242,0.55)");
  // dock
  for (let i = 0; i < 7; i++) rect(g, 0, 486 + i * 8, 252, 6.4, i % 2 ? "#8a5f42" : "#9a6c4c");
  for (const px of [26, 118, 222]) rect(g, px, 486, 12, 54, "#6b4a35");
  barrel(g, 62, 492);
  barrel(g, 102, 492);
  if (twin) barrel(g, 142, 492);
  crateOfFruit(g, 176, 492, "#e8763d", 7);
  person(g, 306, 512, 0.92, "#3f6d8a", "#f2c063");
  line(g, 322, 478, 368, 438, "#6b4a35", 3);
  line(g, 368, 438, 368, 478, "rgba(246,232,207,0.8)", 1.4);
  cat(g, 468, 522, 0.95, "#e8763d", "#2e8a8a");
  paperGrain(g, 101);
}

/* ------------------------------------------------------------------ market */

function drawMarket(g, twin) {
  skyGradient(g, [[0, "#33204d"], [0.45, "#6d3560"], [0.72, "#c96a5c"], [1, "#e89a5c"]]);
  starField(g, 7, 70, 190, "#ffe9b0");
  moonCrescent(g, 66, 66, 26, "#fdf0d5", "#3d2657");
  // back buildings
  const buildings = [
    [8, 300, 120, 190, "#5c3a5e"], [132, 316, 104, 174, "#6d4460"],
    [368, 310, 108, 180, "#5c3a5e"], [480, 296, 112, 194, "#6d4460"],
  ];
  for (const [x, base, w, h, c] of buildings) {
    rect(g, x, base - h, w, h, c);
    poly(g, [[x - 6, base - h], [x + w + 6, base - h], [x + w / 2, base - h - 34]], shade(c, -26));
  }
  const rand = mulberry32(55);
  for (const [x, base, w, h] of buildings) {
    for (let r = 0; r < 3; r++) {
      for (let cIdx = 0; cIdx < 3; cIdx++) {
        const wx = x + 14 + cIdx * ((w - 40) / 2);
        const wy = base - h + 22 + r * 46;
        if (wx === 146 && wy === 210) continue;
        windowGlow(g, wx, wy, 17, 23, rand() > 0.32);
      }
    }
  }
  windowGlow(g, 146, 210, 17, 23, !twin);
  rect(g, 240, 150, 120, 166, "#54355c");
  poly(g, [[232, 150], [368, 150], [300, 104]], "#40264a");
  windowGlow(g, 286, 176, 28, 36, true);
  // ground
  rect(g, 0, 452, PANEL_W, 88, "#4a2c44");
  for (let i = 0; i < 26; i++) ellipse(g, 14 + i * 24, 492 + (i % 3) * 16, 13, 5, "rgba(246,232,207,0.10)");
  // lantern strings
  const warm = ["#e8544d", "#f2a03d", "#f6d365", "#e86a8a", "#f2a03d", "#e8544d", "#f6d365"];
  const warmTwin = warm.slice();
  warmTwin[3] = "#3fa7a0";
  lanternString(g, 16, 74, 584, 62, 48, 7, twin ? warmTwin : warm);
  lanternString(g, 40, 196, 560, 186, 40, 6, ["#f2a03d", "#e86a8a", "#f6d365", "#e8544d", "#f2a03d", "#e86a8a"]);
  // stalls
  marketStall(g, 34, 478, 148, twin ? "#7a4a9d" : "#d64545", "#fdf0d5", (x, y) => {
    crateOfFruit(g, x + 12, y - 46, "#d64545", 8);
    crateOfFruit(g, x + 78, y - 46, "#f2a03d", 8);
  });
  marketStall(g, 226, 486, 150, "#2e8a8a", "#fdf0d5", (x, y) => {
    for (let i = 0; i < 4; i++) lantern(g, x + 26 + i * 34, y - 66, 12, ["#e8544d", "#f6d365", "#e86a8a", "#f2a03d"][i], true);
  });
  marketStall(g, 424, 478, 142, "#e8763d", "#fdf0d5", (x, y) => {
    crateOfFruit(g, x + 10, y - 46, "#8ac96b", 8);
    crateOfFruit(g, x + 74, y - 46, "#b3548a", 8);
  });
  if (!twin) crateOfFruit(g, 196, 528, "#d64545", 8);
  crateOfFruit(g, 404, 530, "#f6d365", 7);
  signBoard(g, 452, 296, 88, 42, "#fdf0d5", "TEA", "#7a2e4d", twin);
  if (!twin) {
    line(g, 560, 452, 560, 268, "#3a2440", 6);
    lantern(g, 560, 248, 17, "#f2a03d", true);
  } else {
    line(g, 560, 452, 560, 268, "#3a2440", 6);
  }
  if (twin) cat(g, 452, 368, 0.9, "#4a3a5c", "#d64545");
  person(g, 402, 532, 1.0, "#7a2e4d", twin ? "#e8763d" : "#2e8a8a");
  person(g, 128, 536, 0.9, "#3f6d8a", "#f6d365");
  person(g, 452, 538, 0.86, "#4d7a52", null);
  paperGrain(g, 202);
}

/* ------------------------------------------------------------------ shrine */

function owl(g, x, y) {
  ellipse(g, x, y, 17, 21, "#8a6a4a");
  ellipse(g, x, y + 6, 11, 13, "#e8d5b0");
  poly(g, [[x - 15, y - 14], [x - 8, y - 26], [x - 3, y - 15]], "#8a6a4a");
  poly(g, [[x + 15, y - 14], [x + 8, y - 26], [x + 3, y - 15]], "#8a6a4a");
  circle(g, x - 7, y - 7, 6.4, "#fdf6e0");
  circle(g, x + 7, y - 7, 6.4, "#fdf6e0");
  circle(g, x - 7, y - 7, 3, "#33222e");
  circle(g, x + 7, y - 7, 3, "#33222e");
  poly(g, [[x - 3.4, y - 1], [x + 3.4, y - 1], [x, y + 4]], "#e8a33d");
}

function mushroom(g, x, y, s, cap) {
  roundRect(g, x - 4 * s, y - 14 * s, 8 * s, 14 * s, 3 * s, "#f3e2c2");
  g.fillStyle = cap;
  g.beginPath();
  g.arc(x, y - 13 * s, 14 * s, Math.PI, 0);
  g.closePath();
  g.fill();
  circle(g, x - 6 * s, y - 20 * s, 2.6 * s, "#fdf6e0");
  circle(g, x + 5 * s, y - 24 * s, 2.2 * s, "#fdf6e0");
}

function bigFlower(g, x, y, petal) {
  line(g, x, y + 26, x, y, "#3f7a4a", 3.4);
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    circle(g, x + Math.cos(a) * 10, y + Math.sin(a) * 10, 8, petal);
  }
  circle(g, x, y, 6.4, "#ffd98a");
}

function drawShrine(g, twin) {
  skyGradient(g, [[0, "#2b4a63"], [0.5, "#3d7268"], [0.78, "#8ab88a"], [1, "#b8d2a4"]]);
  starField(g, 21, 60, 170, "#dff2e0");
  if (twin) {
    sunDisc(g, 500, 86, 34, "#fdf0d5", "rgba(253,240,213,0.4)");
    circle(g, 488, 76, 6, "#e8d5b0");
    circle(g, 512, 96, 4.4, "#e8d5b0");
  } else {
    moonCrescent(g, 500, 86, 34, "#fdf0d5", "#274b57");
  }
  hillBand(g, 330, 60, "#2e5c46", 31);
  for (const [x, y, h] of [[40, 356, 170], [104, 340, 130], [520, 350, 160], [566, 366, 120], [452, 336, 104]]) {
    pineTree(g, x, y, h, "#1f4a38", "#2e6d4a");
  }
  // shrine hall behind the gate
  gabledHouse(g, 232, 404, 136, 92, "#f3e2c2", "#5c3a4d", { doorColor: "#a83a3a", windows: 3, upperWindow: true });
  lantern(g, 252, 330, 13, "#e8544d", true);
  lantern(g, 348, 330, 13, "#e8544d", true);
  // ground + path
  rect(g, 0, 404, PANEL_W, 136, "#4a7d54");
  poly(g, [[262, 540], [338, 540], [318, 404], [282, 404]], "#cbb287");
  const stones = [[300, 428], [296, 458], [304, 500]];
  for (const [sx, sy] of stones) {
    if (twin && sy === 500) continue;
    ellipse(g, sx, sy, 30, 10, "#9a9daa");
    ellipse(g, sx - 4, sy - 3, 20, 6, "#b4b7c4");
  }
  toriiGate(g, 196, 452, 208, 196, "#c03a3a");
  // sacred rope + bell
  g.strokeStyle = "#e8d5b0";
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(222, 300);
  g.quadraticCurveTo(300, 330, 378, 300);
  g.stroke();
  for (const fx of [248, 352]) poly(g, [[fx - 8, 312], [fx + 8, 312], [fx + 4, 338], [fx - 4, 338]], "#fdf6e0");
  if (!twin) {
    line(g, 300, 318, 300, 332, "#8a5a3d", 3);
    poly(g, [[286, 356], [314, 356], [306, 332], [294, 332]], "#e8a33d");
    circle(g, 300, 360, 5, "#c9973f");
  }
  stoneLantern(g, 120, 478, 1.05, !twin);
  stoneLantern(g, 480, 478, 1.05, true);
  roundTree(g, 84, 452, 46, "#2e6d4a", "#4d8a5c", null);
  if (!twin) owl(g, 88, 330);
  line(g, 60, 356, 118, 348, "#6b4a35", 7);
  cat(g, 428, 512, 1.0, "#e8e0d0", twin ? "#3f6dcc" : "#d64545");
  bigFlower(g, 146, 496, "#e86a8a");
  bigFlower(g, 182, 490, twin ? "#7a6dd6" : "#e86a8a");
  bigFlower(g, 218, 498, "#f2a03d");
  flowerPatch(g, 9, 20, 500, 130, ["#e86a8a", "#fdf6e0", "#f6d365"], 16);
  flowerPatch(g, 10, 452, 502, 130, ["#b3548a", "#fdf6e0", "#e88ca0"], 16);
  if (twin) {
    mushroom(g, 462, 522, 1.15, "#d64545");
    mushroom(g, 492, 528, 0.85, "#e8763d");
    mushroom(g, 440, 530, 0.7, "#d64545");
  }
  mushroom(g, 52, 528, 0.95, "#b3548a");
  if (twin) pineTree(g, 552, 470, 104, "#1f4a38", "#2e6d4a");
  grassTufts(g, 33, 452, 532, "#2e5c3d", 40);
  const rand = mulberry32(64);
  for (let i = 0; i < 26; i++) {
    const x = rand() * PANEL_W;
    const y = 240 + rand() * 260;
    g.globalAlpha = 0.35 + rand() * 0.6;
    circle(g, x, y, 2.6, "#ffe98a");
  }
  g.globalAlpha = 1;
  paperGrain(g, 303);
}

/* ------------------------------------------------------------------ bakery */

function shopfront(g, x, base, w, wall, roof, awning, sign) {
  rect(g, x, base - 218, w, 218, wall);
  poly(g, [[x - 8, base - 218], [x + w + 8, base - 218], [x + w / 2, base - 282]], roof);
  windowGlow(g, x + 22, base - 196, 30, 40, true);
  windowGlow(g, x + w - 52, base - 196, 30, 40, true);
  for (let i = 0; i < 6; i++) {
    const sx = x + 6 + (i * (w - 12)) / 6;
    poly(g, [[sx, base - 128], [sx + (w - 12) / 6, base - 128], [sx + (w - 12) / 6 - 5, base - 96], [sx + 5, base - 96]], i % 2 ? "#fdf0d5" : awning);
  }
  roundRect(g, x + 14, base - 92, w - 84, 92, 5, "#4a3226");
  rect(g, x + 19, base - 87, w - 94, 82, "#ffe9b8");
  roundRect(g, x + w - 58, base - 92, 42, 92, 16, shade(awning, -30));
  circle(g, x + w - 26, base - 48, 3, "#ffd98a");
  if (sign) signBoard(g, x + w / 2 - 52, base - 160, 104, 34, "#43264a", sign, "#ffd98a", false);
}

function bicycle(g, x, y, basketFlowers) {
  g.strokeStyle = "#43264a";
  g.lineWidth = 3.4;
  for (const wx of [x - 34, x + 36]) {
    g.beginPath();
    g.arc(wx, y - 22, 22, 0, Math.PI * 2);
    g.stroke();
    circle(g, wx, y - 22, 3.4, "#43264a");
  }
  line(g, x - 34, y - 22, x - 6, y - 52, "#b33a3a", 4.4);
  line(g, x - 6, y - 52, x + 26, y - 54, "#b33a3a", 4.4);
  line(g, x + 26, y - 54, x + 36, y - 22, "#b33a3a", 4.4);
  line(g, x - 6, y - 52, x + 2, y - 24, "#b33a3a", 4.4);
  line(g, x + 2, y - 24, x + 36, y - 22, "#b33a3a", 4.4);
  line(g, x - 14, y - 58, x + 2, y - 58, "#43264a", 5);
  line(g, x + 26, y - 54, x + 30, y - 66, "#43264a", 4);
  line(g, x + 22, y - 68, x + 38, y - 64, "#43264a", 4);
  poly(g, [[x + 34, y - 62], [x + 58, y - 62], [x + 52, y - 40], [x + 38, y - 40]], "#a06a42");
  if (basketFlowers) {
    for (const [fx, fy, c] of [[40, -66, "#e86a8a"], [48, -70, "#f6d365"], [54, -64, "#b3548a"]]) {
      circle(g, x + fx, y + fy, 6, c);
      circle(g, x + fx, y + fy, 2.4, "#fdf6e0");
    }
  }
}

function drawBakery(g, twin) {
  skyGradient(g, [[0, "#8fc3e8"], [0.42, "#f6d9a8"], [0.7, "#fbeed2"], [1, "#fbeed2"]]);
  sunDisc(g, 84, 78, 32, "#ffb84d", "rgba(255,190,90,0.5)");
  cloudPuff(g, 210, 64, 0.8, "rgba(255,250,238,0.95)");
  cloudPuff(g, 478, 52, 0.66, "rgba(255,250,238,0.9)");
  birdMark(g, 356, 92, 0.9, "#4a3a5c");
  birdMark(g, 396, 116, 0.7, "#4a3a5c");
  // clock tower behind the middle shop
  rect(g, 272, 96, 56, 150, "#c98a6d");
  poly(g, [[264, 98], [336, 98], [300, 52]], "#7a2e4d");
  circle(g, 300, 132, 25, "#fdf6e0");
  g.strokeStyle = "#43264a";
  g.lineWidth = 3.4;
  g.beginPath();
  g.arc(300, 132, 25, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(g, 300 + Math.cos(a) * 20, 132 + Math.sin(a) * 20, 300 + Math.cos(a) * 23, 132 + Math.sin(a) * 23, "#43264a", 2);
  }
  line(g, 300, 132, 300, 116, "#43264a", 4);
  if (twin) line(g, 300, 132, 286, 140, "#43264a", 4);
  else line(g, 300, 132, 314, 140, "#43264a", 4);
  circle(g, 300, 132, 3.6, "#b33a3a");
  // chimney smoke, right roof
  const puffs = twin ? [[478, 128, 13]] : [[478, 128, 13], [492, 104, 17], [510, 76, 22]];
  for (const [px, py, pr] of puffs) cloudPuff(g, px, py, pr / 34, "rgba(255,250,238,0.9)");
  rect(g, 466, 138, 20, 44, "#a85a4a");
  // street
  rect(g, 0, 500, PANEL_W, 40, "#8a7a72");
  for (let i = 0; i < 22; i++) ellipse(g, 16 + i * 28, 514 + (i % 2) * 14, 15, 6, "rgba(67,38,74,0.16)");
  shopfront(g, 22, 502, 172, "#f9e3ba", "#b3543f", twin ? "#2e8a8a" : "#d64545", null);
  shopfront(g, 214, 502, 172, "#fdf0d5", "#7a4a6d", "#e8763d", twin ? "BREAO" : "BREAD");
  shopfront(g, 406, 502, 172, "#f3d9c2", "#5c6d8a", "#7a4a9d", null);
  // bread loaves in the middle window
  for (let i = 0; i < 3; i++) {
    ellipse(g, 252 + i * 34, 452, 15, 10, "#d99a4e");
    line(g, 244 + i * 34, 446, 252 + i * 34, 452, "#b87a34", 2.4);
    line(g, 254 + i * 34, 446, 262 + i * 34, 452, "#b87a34", 2.4);
  }
  // cat in the right shop window
  if (!twin) cat(g, 452, 468, 0.82, "#4a3a5c", "#e8544d");
  // window box, left shop
  rect(g, 40, 352, 64, 13, "#8a5a3d");
  for (let i = 0; i < 5; i++) {
    circle(g, 50 + i * 13, 346, 7.4, twin ? "#7a6dd6" : "#e86a8a");
    circle(g, 50 + i * 13, 346, 2.8, "#ffd98a");
  }
  // wreath on the middle door
  if (!twin) {
    g.strokeStyle = "#3f7a4a";
    g.lineWidth = 7;
    g.beginPath();
    g.arc(349, 442, 13, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(g, 349 + Math.cos(a) * 13, 442 + Math.sin(a) * 13, 3, "#d64545");
    }
  }
  bunting(g, 30, 196, 570, 186, 34, ["#d64545", "#f2a03d", "#2e8a8a", "#e86a8a", "#f6d365"], 11);
  bicycle(g, 96, 530, !twin);
  // umbrella stroller
  person(g, 452, 532, 0.94, "#2e6d8f", null);
  line(g, 452, 478, 452, 428, "#43264a", 3.4);
  g.fillStyle = twin ? "#e8a33d" : "#d64545";
  g.beginPath();
  g.arc(452, 432, 46, Math.PI, 0);
  g.closePath();
  g.fill();
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    line(g, 452, 432, 452 + Math.cos(a) * 46, 432 + Math.sin(a) * 46, shade(twin ? "#e8a33d" : "#d64545", -34), 2.2);
  }
  circle(g, 452, 382, 4, "#43264a");
  person(g, 262, 536, 0.88, "#7a2e4d", "#f6d365");
  // lamppost
  line(g, 552, 502, 552, 330, "#33404f", 6);
  line(g, 552, 330, 532, 318, "#33404f", 5);
  lantern(g, 528, 336, 15, twin ? "#8a93a8" : "#f2c063", !twin);
  roundTree(g, 196, 506, 30, "#4d7a52", "#6d9a5e", "#e8763d");
  paperGrain(g, 404);
}

/* -------------------------------------------------------------- observatory */

function drawObservatory(g, twin) {
  skyGradient(g, [[0, "#141433"], [0.5, "#2b2a5c"], [0.8, "#4a3a6d"], [1, "#5c446d"]]);
  starField(g, 99, 150, 380, "#fdf6e0");
  // ringed planet
  circle(g, 108, 104, 30, "#e8b07d");
  circle(g, 96, 94, 9, "#d99a5c");
  circle(g, 120, 116, 6.4, "#d99a5c");
  if (!twin) {
    g.strokeStyle = "#f6d9a8";
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(108, 104, 58, 15, -0.32, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = "rgba(246,217,168,0.55)";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(108, 104, 70, 19, -0.32, 0, Math.PI * 2);
    g.stroke();
  }
  // moon with a crater that vanishes
  sunDisc(g, 505, 104, 36, "#fdf0d5", "rgba(253,240,213,0.35)");
  if (!twin) circle(g, 491, 92, 8, "#e0cda6");
  circle(g, 518, 118, 5.4, "#e0cda6");
  // comet
  if (!twin) {
    const grad = g.createLinearGradient(306, 52, 392, 92);
    grad.addColorStop(0, "rgba(168,230,240,0)");
    grad.addColorStop(1, "rgba(168,230,240,0.9)");
    g.strokeStyle = grad;
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(308, 54);
    g.lineTo(388, 90);
    g.stroke();
    circle(g, 394, 93, 8, "#dff6fa");
    circle(g, 394, 93, 4, "#ffffff");
  }
  // constellation with one star that vanishes
  const cons = [[452, 196], [482, 172], [512, 190], [540, 162], [558, 196]];
  g.strokeStyle = "rgba(253,246,224,0.4)";
  g.lineWidth = 1.6;
  g.beginPath();
  cons.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  for (const [x, y] of cons) {
    if (twin && x === 512) continue;
    circle(g, x, y, 4.4, "#fdf6e0");
    line(g, x - 10, y, x + 10, y, "rgba(253,246,224,0.7)", 1.6);
    line(g, x, y - 10, x, y + 10, "rgba(253,246,224,0.7)", 1.6);
  }
  hillBand(g, 420, 46, "#2e2a52", 71);
  hillBand(g, 470, 34, "#3d3566", 72);
  for (const [x, y, h] of [[44, 470, 120], [92, 486, 92], [540, 478, 110], [574, 494, 84]]) {
    pineTree(g, x, y, h, "#1c1a3d", "#2b2757");
  }
  if (twin) pineTree(g, 500, 512, 96, "#1c1a3d", "#2b2757");
  // observatory drum + dome
  rect(g, 150, 352, 210, 122, "#e8ddc8");
  g.globalAlpha = 0.16;
  rect(g, 306, 352, 54, 122, "#2b2a5c");
  g.globalAlpha = 1;
  rect(g, 142, 342, 226, 14, "#8a7a9d");
  g.fillStyle = "#b8c4d9";
  g.beginPath();
  g.arc(255, 344, 108, Math.PI, 0);
  g.closePath();
  g.fill();
  g.fillStyle = "rgba(43,42,92,0.20)";
  g.beginPath();
  g.arc(255, 344, 108, -0.9, 0);
  g.lineTo(255, 344);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(67,38,74,0.35)";
  g.lineWidth = 2.4;
  for (const a of [0.5, 1.0, 1.57, 2.1, 2.65]) {
    g.beginPath();
    g.moveTo(255, 344);
    g.lineTo(255 + Math.cos(Math.PI + a) * 108, 344 + Math.sin(Math.PI + a) * 108);
    g.stroke();
  }
  // dome slit + telescope poking out
  poly(g, [[286, 344], [316, 344], [300, 246], [278, 252]], "#23204a");
  if (!twin) {
    g.save();
    g.translate(300, 286);
    g.rotate(-0.62);
    roundRect(g, -11, -86, 22, 92, 8, "#c9973f");
    roundRect(g, -14, -94, 28, 16, 6, "#8a6a2c");
    circle(g, 0, -86, 7, "#a8e6f0");
    g.restore();
  }
  // flag on the dome
  line(g, 255, 238, 255, 196, "#e8ddc8", 3.4);
  poly(g, [[255, 196], [288, 205], [255, 215]], twin ? "#2e8a8a" : "#d64545");
  windowGlow(g, 184, 386, 26, 34, true);
  windowGlow(g, 240, 386, 26, 34, !twin);
  roundRect(g, 306, 404, 36, 70, 16, "#5c3a6d");
  circle(g, 334, 440, 3.4, "#ffd98a");
  if (!twin) cat(g, 368, 356, 0.92, "#23204a", "#e8544d");
  // path with lanterns
  poly(g, [[286, 540], [356, 540], [330, 474], [312, 474]], "#6d5c8a");
  stoneLantern(g, 268, 522, 0.8, true);
  stoneLantern(g, 372, 522, 0.8, !twin);
  // tripod telescope on the lawn
  g.save();
  g.translate(448, 438);
  g.rotate(twin ? -0.28 : -0.62);
  roundRect(g, -46, -13, 92, 26, 11, twin ? "#7a4a9d" : "#c9973f");
  roundRect(g, 38, -16, 16, 32, 6, "#43264a");
  circle(g, 46, 0, 8, "#a8e6f0");
  g.restore();
  line(g, 448, 446, 424, 502, "#8a7a9d", 5);
  line(g, 448, 446, 472, 502, "#8a7a9d", 5);
  line(g, 448, 446, 448, 504, "#8a7a9d", 5);
  person(g, 408, 508, 0.9, "#b33a3a", "#f6d365");
  grassTufts(g, 88, 486, 534, "#2b2757", 30);
  paperGrain(g, 505);
}

/* -------------------------------------------------------------------- coral */

function fishShape(g, x, y, s, body, fin, flip) {
  g.save();
  g.translate(x, y);
  g.scale(flip ? -s : s, s);
  poly(g, [[-18, 0], [-32, -13], [-32, 13]], fin);
  ellipse(g, 0, 0, 24, 14, body);
  poly(g, [[-2, -12], [10, -20], [12, -10]], fin);
  poly(g, [[0, 6], [10, 16], [14, 4]], fin);
  g.globalAlpha = 0.35;
  ellipse(g, 4, 3, 15, 8, "#ffffff");
  g.globalAlpha = 1;
  circle(g, 13, -3, 3.2, "#173a4d");
  circle(g, 14, -4, 1.2, "#ffffff");
  g.restore();
}

function coralBranch(g, x, y, s, color) {
  g.strokeStyle = color;
  g.lineCap = "round";
  const branch = (bx, by, len, ang, w, depth) => {
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(ex, ey);
    g.stroke();
    circle(g, ex, ey, w * 0.62, color);
    if (depth === 0) return;
    branch(ex, ey, len * 0.72, ang - 0.5, w * 0.72, depth - 1);
    branch(ex, ey, len * 0.72, ang + 0.45, w * 0.72, depth - 1);
  };
  branch(x, y, 34 * s, -Math.PI / 2, 11 * s, 3);
}

function seaweed(g, x, y, h, color, sway) {
  g.strokeStyle = color;
  g.lineWidth = 9;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x, y);
  g.bezierCurveTo(x + sway, y - h * 0.35, x - sway, y - h * 0.7, x + sway * 0.6, y - h);
  g.stroke();
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(x + 12, y);
  g.bezierCurveTo(x + 12 - sway, y - h * 0.3, x + 12 + sway, y - h * 0.62, x + 12 - sway * 0.5, y - h * 0.82);
  g.stroke();
}

function jellyfish(g, x, y, s, color) {
  g.globalAlpha = 0.82;
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, 26 * s, Math.PI, 0);
  g.quadraticCurveTo(x + 13 * s, y + 12 * s, x, y + 8 * s);
  g.quadraticCurveTo(x - 13 * s, y + 12 * s, x - 26 * s, y);
  g.closePath();
  g.fill();
  g.globalAlpha = 0.5;
  circle(g, x - 8 * s, y - 12 * s, 6 * s, "#ffffff");
  g.globalAlpha = 0.75;
  g.strokeStyle = color;
  g.lineWidth = 3.4 * s;
  g.lineCap = "round";
  for (const dx of [-16, -6, 5, 16]) {
    g.beginPath();
    g.moveTo(x + dx * s, y + 8 * s);
    g.bezierCurveTo(x + (dx - 7) * s, y + 30 * s, x + (dx + 7) * s, y + 46 * s, x + dx * s, y + 66 * s);
    g.stroke();
  }
  g.globalAlpha = 1;
}

function starfish(g, x, y, s, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 11 * s : 24 * s;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.closePath();
  g.fill();
  circle(g, x, y, 3.4 * s, shade(color, -36));
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    circle(g, x + Math.cos(a) * 13 * s, y + Math.sin(a) * 13 * s, 2.2 * s, shade(color, -36));
  }
}

function drawCoral(g, twin) {
  skyGradient(g, [[0, "#3fa7c9"], [0.45, "#2e7fa8"], [0.8, "#1f5c86"], [1, "#174a70"]]);
  g.globalAlpha = 0.13;
  for (const [x, w] of [[70, 54], [190, 76], [340, 60], [470, 84]]) {
    poly(g, [[x, 0], [x + w, 0], [x + w + 90, 470], [x + 40, 470]], "#dff6fa");
  }
  g.globalAlpha = 1;
  // sandy floor
  g.fillStyle = "#e8cf9a";
  g.beginPath();
  g.moveTo(0, 486);
  g.quadraticCurveTo(160, 458, 320, 482);
  g.quadraticCurveTo(480, 504, 600, 478);
  g.lineTo(600, 540);
  g.lineTo(0, 540);
  g.closePath();
  g.fill();
  const rand = mulberry32(17);
  for (let i = 0; i < 60; i++) {
    g.globalAlpha = 0.25;
    circle(g, rand() * PANEL_W, 486 + rand() * 48, 2.2, "#b89a62");
  }
  g.globalAlpha = 1;
  // fish school, one fish changes colour
  const school = [[120, 118], [168, 96], [214, 128], [140, 160], [238, 92], [96, 196]];
  school.forEach(([x, y], i) => {
    const special = x === 168;
    fishShape(g, x, y, 0.85, special && twin ? "#9d6dd6" : "#f2a03d", special && twin ? "#6d4aa8" : "#d64545", false);
  });
  fishShape(g, 332, 118, 1.0, "#3fc9b8", "#1f7a8a", twin);
  fishShape(g, 470, 84, 0.7, "#e86a8a", "#b33a6d", true);
  // turtle
  ellipse(g, 428, 196, 58, 40, "#4d9a6d");
  ellipse(g, 428, 190, 46, 31, "#6db884");
  for (const [sx, sy, sr] of [[404, 180, 13], [440, 176, 11], [424, 202, 12], [456, 198, 9]]) {
    if (twin && sx === 424) continue;
    circle(g, sx, sy, sr, "#3d7a55");
    circle(g, sx, sy, sr * 0.55, "#8ac96b");
  }
  circle(g, 492, 186, 17, "#6db884");
  circle(g, 498, 182, 3.4, "#173a4d");
  ellipse(g, 384, 228, 22, 10, "#4d9a6d");
  ellipse(g, 462, 232, 22, 10, "#4d9a6d");
  jellyfish(g, 528, 150, 0.9, "#e88ca0");
  if (twin) jellyfish(g, 92, 300, 0.95, "#b8a8e8");
  jellyfish(g, 540, 300, 0.7, "#8ad6e8");
  // seahorse
  if (!twin) {
    g.strokeStyle = "#f2c063";
    g.lineWidth = 13;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(486, 276);
    g.bezierCurveTo(462, 300, 500, 322, 478, 348);
    g.bezierCurveTo(464, 364, 486, 378, 498, 366);
    g.stroke();
    circle(g, 490, 268, 13, "#f2c063");
    poly(g, [[498, 262], [518, 268], [498, 274]], "#e8a33d");
    circle(g, 492, 264, 2.8, "#173a4d");
    poly(g, [[474, 300], [452, 288], [458, 316]], "#e88ca0");
    for (const yy of [292, 308, 324, 340]) line(g, 468, yy, 492, yy - 4, "#d99a3d", 3);
  }
  // bubble column
  const bubbles = twin ? [[250, 332, 7], [262, 300, 9]] : [[250, 356, 6], [262, 326, 8], [248, 296, 10], [264, 262, 7], [252, 230, 9]];
  for (const [bx, by, br] of bubbles) {
    g.strokeStyle = "rgba(223,246,250,0.85)";
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(bx, by, br, 0, Math.PI * 2);
    g.stroke();
    circle(g, bx - br * 0.35, by - br * 0.35, br * 0.28, "rgba(255,255,255,0.8)");
  }
  // corals + weed
  coralBranch(g, 66, 512, 1.15, "#e86a8a");
  coralBranch(g, 524, 514, 1.25, twin ? "#e8763d" : "#e86a8a");
  coralBranch(g, 452, 522, 0.8, "#b3548a");
  seaweed(g, 44, 530, twin ? 150 : 96, "#2e8a5c", 16);
  seaweed(g, 566, 532, 128, "#2e8a5c", -14);
  seaweed(g, 150, 534, 74, "#3fa76d", 10);
  for (const [x, y, c] of [[104, 500, "#f2a03d"], [118, 506, "#e86a8a"], [492, 500, "#f6d365"]]) {
    for (let p = 0; p < 7; p++) {
      const a = (p / 7) * Math.PI * 2;
      line(g, x, y, x + Math.cos(a) * 15, y + Math.sin(a) * 15 - 6, c, 5);
      circle(g, x + Math.cos(a) * 16, y + Math.sin(a) * 15 - 6, 4, c);
    }
  }
  // treasure chest
  rect(g, 268, 478, 76, 44, "#8a5a3d");
  line(g, 268, 492, 344, 492, "#6b4a35", 3);
  line(g, 268, 508, 344, 508, "#6b4a35", 3);
  if (twin) {
    g.fillStyle = "#a06a42";
    g.beginPath();
    g.arc(306, 478, 38, Math.PI, 0);
    g.closePath();
    g.fill();
    rect(g, 298, 486, 16, 20, "#c9973f");
    circle(g, 306, 494, 4.4, "#43264a");
  } else {
    g.save();
    g.translate(268, 478);
    g.rotate(-0.72);
    g.fillStyle = "#a06a42";
    g.beginPath();
    g.arc(38, 0, 38, Math.PI, 0);
    g.closePath();
    g.fill();
    g.restore();
    for (const [gx, gy, gc] of [[288, 472, "#f6d365"], [306, 464, "#e8544d"], [324, 472, "#3fc9b8"], [297, 478, "#f2a03d"], [316, 478, "#b8a8e8"]]) {
      circle(g, gx, gy, 8, gc);
    }
    rect(g, 298, 486, 16, 20, "#c9973f");
    circle(g, 306, 494, 4.4, "#43264a");
  }
  if (twin) starfish(g, 146, 506, 1.05, "#e8763d");
  starfish(g, 402, 516, 0.8, "#e86a8a");
  // shell that changes colour
  g.fillStyle = twin ? "#8ad6e8" : "#f2b8c6";
  g.beginPath();
  g.arc(372, 522, 17, Math.PI, 0);
  g.closePath();
  g.fill();
  for (const dx of [-11, -5, 0, 5, 11]) line(g, 372, 522, 372 + dx, 508, shade(twin ? "#8ad6e8" : "#f2b8c6", -40), 2.2);
  // anchor
  if (!twin) {
    g.strokeStyle = "#5c6d7d";
    g.lineWidth = 7;
    g.lineCap = "round";
    line(g, 206, 478, 206, 524, "#5c6d7d", 7);
    line(g, 186, 490, 226, 490, "#5c6d7d", 6);
    g.beginPath();
    g.arc(206, 508, 24, 0.25, Math.PI - 0.25);
    g.stroke();
    poly(g, [[178, 514], [190, 500], [192, 520]], "#5c6d7d");
    poly(g, [[234, 514], [222, 500], [220, 520]], "#5c6d7d");
    g.beginPath();
    g.arc(206, 470, 8, 0, Math.PI * 2);
    g.stroke();
  }
  paperGrain(g, 606);
}

/* ------------------------------------------------------------------- roster */

export const SCENES = [
  {
    id: "harbor", name: "Harbor at Dawn", time: 150, draw: drawHarbor,
    blurb: "Fishing boats, a lighthouse and one very patient cat.",
    diffs: [
      diff("flag", 232, 351, 38, "colour", "The big boat's flag changed colour"),
      diff("sail", 244, 402, 40, "pattern", "Stripes appeared on the sail"),
      diff("lamp", 515, 205, 38, "missing", "The lighthouse lamp went dark"),
      diff("bird", 84, 152, 36, "missing", "A bird flew away"),
      diff("cloud", 300, 82, 40, "missing", "A little cloud drifted off"),
      diff("door", 87, 332, 36, "colour", "The cottage door changed colour"),
      diff("barrel", 142, 470, 38, "extra", "An extra barrel on the dock"),
    ],
  },
  {
    id: "market", name: "Lantern Market", time: 150, draw: drawMarket,
    blurb: "Dusk stalls, strings of lanterns and strong tea.",
    diffs: [
      diff("lantern", 300, 118, 38, "colour", "One lantern turned teal"),
      diff("awning", 108, 380, 42, "colour", "The first stall's awning changed"),
      diff("crate", 222, 500, 38, "missing", "A crate of apples vanished"),
      diff("hat", 402, 468, 38, "colour", "A shopper's hat changed colour"),
      diff("sign", 496, 317, 40, "flipped", "The TEA sign is mirrored"),
      diff("cat", 452, 342, 38, "extra", "A cat claimed the stall roof"),
      diff("window", 154, 221, 34, "missing", "A window went dark"),
      diff("pole", 560, 248, 38, "missing", "The pole lantern is gone"),
    ],
  },
  {
    id: "shrine", name: "Forest Shrine", time: 160, draw: drawShrine,
    blurb: "Fireflies, a torii gate and a watchful owl.",
    diffs: [
      diff("bell", 300, 344, 38, "missing", "The shrine bell is missing"),
      diff("stone-lamp", 120, 422, 38, "missing", "A stone lantern went dark"),
      diff("mushrooms", 468, 508, 40, "extra", "Mushrooms sprouted overnight"),
      diff("owl", 88, 330, 38, "missing", "The owl left its branch"),
      diff("collar", 414, 486, 38, "colour", "The cat's collar changed colour"),
      diff("flower", 182, 490, 36, "colour", "One flower changed colour"),
      diff("moon", 500, 86, 42, "shape", "The crescent became a full moon"),
      diff("stone", 304, 500, 38, "missing", "A stepping stone sank"),
      diff("pine", 552, 408, 42, "extra", "A young pine grew up"),
    ],
  },
  {
    id: "bakery", name: "Bakery Street", time: 170, draw: drawBakery,
    blurb: "Warm bread, bunting and a clock that lies.",
    diffs: [
      diff("sign", 300, 354, 44, "text", "The BREAD sign is misspelled"),
      diff("clock", 300, 132, 38, "moved", "The clock hands moved"),
      diff("smoke", 498, 96, 44, "count", "Chimney smoke puffs are missing"),
      diff("awning", 108, 390, 44, "colour", "The first awning changed colour"),
      diff("windowbox", 72, 346, 38, "colour", "Window-box flowers changed"),
      diff("basket", 142, 466, 38, "missing", "The bicycle basket lost its flowers"),
      diff("wreath", 349, 442, 36, "missing", "The door wreath is gone"),
      diff("cat", 452, 444, 38, "missing", "The window cat wandered off"),
      diff("umbrella", 452, 408, 44, "colour", "The umbrella changed colour"),
      diff("lamp", 528, 336, 38, "missing", "The street lamp went dark"),
    ],
  },
  {
    id: "observatory", name: "Hilltop Observatory", time: 180, draw: drawObservatory,
    blurb: "A ringed planet, a comet and one sleepy astronomer.",
    diffs: [
      diff("ring", 108, 104, 46, "missing", "The planet lost its ring"),
      diff("comet", 362, 74, 44, "missing", "The comet faded away"),
      diff("crater", 491, 92, 38, "missing", "A moon crater vanished"),
      diff("star", 512, 190, 36, "missing", "A constellation star went out"),
      diff("flag", 272, 205, 36, "colour", "The dome flag changed colour"),
      diff("telescope-dome", 300, 262, 42, "missing", "The dome telescope retracted"),
      diff("window", 253, 403, 36, "missing", "An observatory window went dark"),
      diff("cat", 368, 330, 38, "missing", "The roof cat slipped away"),
      diff("scope", 448, 438, 44, "moved", "The lawn telescope moved and changed"),
      diff("path-lamp", 372, 480, 38, "missing", "A path lantern went dark"),
      diff("pine", 500, 456, 42, "extra", "A pine grew on the hill"),
    ],
  },
  {
    id: "coral", name: "Coral Garden", time: 190, draw: drawCoral,
    blurb: "A turtle, a treasure chest and twelve quiet changes.",
    diffs: [
      diff("fish", 168, 96, 40, "colour", "One fish in the school changed colour"),
      diff("flip-fish", 332, 118, 42, "flipped", "A fish turned around"),
      diff("turtle", 424, 202, 40, "pattern", "A shell spot vanished"),
      diff("jelly", 92, 300, 44, "extra", "An extra jellyfish drifted in"),
      diff("seahorse", 484, 322, 44, "missing", "The seahorse swam away"),
      diff("bubbles", 256, 292, 44, "count", "Bubbles are missing from the column"),
      diff("chest", 306, 472, 44, "shape", "The treasure chest closed"),
      diff("starfish", 146, 506, 38, "extra", "A starfish appeared on the sand"),
      diff("coral", 524, 448, 44, "colour", "The tall coral changed colour"),
      diff("weed", 52, 420, 42, "shape", "The seaweed grew taller"),
      diff("shell", 372, 514, 36, "colour", "The shell changed colour"),
      diff("anchor", 206, 500, 42, "missing", "The old anchor is gone"),
    ],
  },
];
