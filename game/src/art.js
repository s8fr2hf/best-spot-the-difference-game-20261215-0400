// art.js — the storybook drawing kit. Every scene plate is painted from these
// primitives on a 600x540 canvas: gradient skies, scalloped clouds, gabled
// houses, boats, lanterns, trees, stalls, little people and animals. No
// images, no fonts beyond the system serif, no network.

import { mulberry32 } from "./rng.js";

export const PANEL_W = 600;
export const PANEL_H = 540;

export function skyGradient(g, stops) {
  const grad = g.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  g.fillStyle = grad;
  g.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function circle(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

export function ellipse(g, x, y, rx, ry, color) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

export function rect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

export function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function roundRect(g, x, y, w, h, r, color) {
  g.fillStyle = color;
  roundRectPath(g, x, y, w, h, r);
  g.fill();
}

export function poly(g, points, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
  g.closePath();
  g.fill();
}

export function line(g, x1, y1, x2, y2, color, width) {
  g.strokeStyle = color;
  g.lineWidth = width || 2;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

export function sunDisc(g, x, y, r, core, halo) {
  const grad = g.createRadialGradient(x, y, r * 0.4, x, y, r * 3.1);
  grad.addColorStop(0, halo);
  grad.addColorStop(1, "rgba(255,200,110,0)");
  g.fillStyle = grad;
  g.fillRect(x - r * 3.1, y - r * 3.1, r * 6.2, r * 6.2);
  circle(g, x, y, r, core);
  circle(g, x, y, r * 0.78, "#fff3cf");
}

export function moonCrescent(g, x, y, r, color, biteColor) {
  circle(g, x, y, r, color);
  circle(g, x + r * 0.45, y - r * 0.28, r * 0.82, biteColor);
}

export function cloudPuff(g, x, y, scale, color) {
  g.fillStyle = color;
  const puffs = [[0, 0, 30], [-30, 6, 21], [30, 7, 23], [-12, -11, 20], [14, -9, 18]];
  g.beginPath();
  for (const [dx, dy, r] of puffs) {
    g.moveTo(x + (dx + r) * scale, y + dy * scale);
    g.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
  }
  g.fill();
  roundRect(g, x - 48 * scale, y + 2 * scale, 96 * scale, 16 * scale, 8 * scale, color);
}

export function starField(g, seed, count, maxY, color) {
  const rand = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.9;
    const tw = 0.45 + rand() * 0.55;
    g.globalAlpha = tw;
    circle(g, x, y, r, color);
    if (r > 2.1) {
      line(g, x - r * 2.6, y, x + r * 2.6, y, color, 1);
      line(g, x, y - r * 2.6, x, y + r * 2.6, color, 1);
    }
  }
  g.globalAlpha = 1;
}

export function birdMark(g, x, y, scale, color) {
  g.strokeStyle = color;
  g.lineWidth = 2.4 * scale;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x - 13 * scale, y);
  g.quadraticCurveTo(x - 5 * scale, y - 8 * scale, x, y);
  g.quadraticCurveTo(x + 5 * scale, y - 8 * scale, x + 13 * scale, y);
  g.stroke();
}

export function hillBand(g, baseY, amp, color, seed) {
  const rand = mulberry32(seed);
  const pts = [];
  for (let x = -20; x <= PANEL_W + 20; x += 60) pts.push([x, baseY - rand() * amp]);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-20, PANEL_H);
  g.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  g.lineTo(PANEL_W + 20, PANEL_H);
  g.closePath();
  g.fill();
}

export function pineTree(g, x, y, h, dark, light) {
  rect(g, x - 4, y - h * 0.16, 8, h * 0.16, "#5d4030");
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1);
    const top = y - h * (0.32 + i * 0.26);
    poly(g, [[x - w / 2, top + h * 0.34], [x + w / 2, top + h * 0.34], [x, top]], i % 2 ? light : dark);
  }
}

export function roundTree(g, x, y, r, dark, light, fruit) {
  rect(g, x - 5, y - r * 0.9, 10, r * 0.95, "#6b4a35");
  line(g, x, y - r * 0.7, x - r * 0.45, y - r * 1.15, "#6b4a35", 6);
  line(g, x, y - r * 0.8, x + r * 0.5, y - r * 1.2, "#6b4a35", 6);
  circle(g, x, y - r * 1.35, r, dark);
  circle(g, x - r * 0.55, y - r * 1.05, r * 0.62, dark);
  circle(g, x + r * 0.55, y - r * 1.05, r * 0.62, light);
  circle(g, x - r * 0.2, y - r * 1.55, r * 0.55, light);
  if (fruit) {
    const rand = mulberry32(Math.round(x * 7 + y));
    for (let i = 0; i < 9; i++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * r * 0.8;
      circle(g, x + Math.cos(a) * d, y - r * 1.3 + Math.sin(a) * d * 0.8, 4.5, fruit);
    }
  }
}

export function windowGlow(g, x, y, w, h, lit) {
  roundRect(g, x - 2, y - 2, w + 4, h + 4, 3, "#4a3226");
  rect(g, x, y, w, h, lit ? "#ffd98a" : "#3c4a63");
  if (lit) {
    g.globalAlpha = 0.35;
    circle(g, x + w / 2, y + h / 2, w * 1.15, "#ffca7a");
    g.globalAlpha = 1;
  }
  line(g, x + w / 2, y, x + w / 2, y + h, "#4a3226", 2);
  line(g, x, y + h / 2, x + w, y + h / 2, "#4a3226", 2);
}

export function gabledHouse(g, x, y, w, h, wall, roof, opts) {
  const o = opts || {};
  rect(g, x, y - h, w, h, wall);
  g.globalAlpha = 0.14;
  rect(g, x + w * 0.72, y - h, w * 0.28, h, "#3a2440");
  g.globalAlpha = 1;
  const over = 10;
  poly(g, [[x - over, y - h], [x + w + over, y - h], [x + w / 2, y - h - h * 0.52]], roof);
  poly(g, [[x + w / 2, y - h - h * 0.52], [x + w + over, y - h], [x + w * 0.78, y - h]], shade(roof, -22));
  if (o.chimney) {
    rect(g, x + w * 0.7, y - h - h * 0.52, 14, h * 0.4, "#8a5a4a");
    rect(g, x + w * 0.7 - 2, y - h - h * 0.52 - 5, 18, 7, "#6e4638");
  }
  if (o.door !== false) {
    roundRect(g, x + w / 2 - 13, y - 46, 26, 46, 12, o.doorColor || "#7a3b4d");
    circle(g, x + w / 2 + 7, y - 23, 2.6, "#ffd98a");
  }
  const cols = o.windows || 2;
  for (let i = 0; i < cols; i++) {
    const wx = x + (w * (i + 0.5)) / cols - 11;
    if (Math.abs(wx + 11 - (x + w / 2)) < 24 && o.door !== false) continue;
    windowGlow(g, wx, y - h + 18, 22, 28, o.lit !== false);
  }
  if (o.upperWindow) windowGlow(g, x + w / 2 - 10, y - h - h * 0.3, 20, 24, true);
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const gg = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return "rgb(" + r + "," + gg + "," + b + ")";
}

export function lantern(g, x, y, r, body, glow) {
  if (glow) {
    const grad = g.createRadialGradient(x, y, r * 0.3, x, y, r * 3.4);
    grad.addColorStop(0, "rgba(255,196,96,0.55)");
    grad.addColorStop(1, "rgba(255,196,96,0)");
    g.fillStyle = grad;
    g.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  }
  ellipse(g, x, y, r * 0.82, r, body);
  g.strokeStyle = "rgba(90,40,30,0.45)";
  g.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    g.beginPath();
    g.ellipse(x, y, Math.max(2, r * 0.82 * Math.cos(f * 1.2)), r, 0, 0, Math.PI * 2);
    g.stroke();
  }
  rect(g, x - r * 0.4, y - r - 4, r * 0.8, 6, "#5d4030");
  rect(g, x - r * 0.4, y + r - 2, r * 0.8, 6, "#5d4030");
  line(g, x, y + r + 4, x, y + r + 14, "#c9973f", 2.4);
  circle(g, x, y + r + 17, 3, "#c9973f");
}

export function lanternString(g, x1, y1, x2, y2, sag, count, colors, litFlags) {
  g.strokeStyle = "rgba(46,27,56,0.8)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x1, y1);
  g.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  g.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    line(g, x, y, x, y + 9, "rgba(46,27,56,0.8)", 1.6);
    lantern(g, x, y + 24, 14, colors[i % colors.length], !litFlags || litFlags[i]);
  }
}

export function sailBoat(g, x, y, scale, hull, sail, flag) {
  const s = scale;
  line(g, x, y - 96 * s, x, y - 8 * s, "#5d4030", 4 * s);
  poly(g, [[x + 4 * s, y - 92 * s], [x + 4 * s, y - 18 * s], [x + 52 * s, y - 18 * s]], sail);
  poly(g, [[x - 4 * s, y - 84 * s], [x - 4 * s, y - 18 * s], [x - 38 * s, y - 18 * s]], shade(sail.startsWith("#") ? sail : "#f6e8cf", -18));
  if (flag) poly(g, [[x, y - 100 * s], [x + 26 * s, y - 93 * s], [x, y - 86 * s]], flag);
  poly(g, [[x - 58 * s, y - 14 * s], [x + 62 * s, y - 14 * s], [x + 42 * s, y + 14 * s], [x - 38 * s, y + 14 * s]], hull);
  rect(g, x - 58 * s, y - 20 * s, 120 * s, 7 * s, shade(hull.startsWith("#") ? hull : "#7a3b4d", 26));
  circle(g, x - 22 * s, y - 1 * s, 5 * s, "#ffd98a");
  circle(g, x + 2 * s, y - 1 * s, 5 * s, "#ffd98a");
  circle(g, x + 26 * s, y - 1 * s, 5 * s, "#ffd98a");
}

export function waveLines(g, seed, y0, y1, color, count) {
  const rand = mulberry32(seed);
  g.strokeStyle = color;
  g.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = y0 + rand() * (y1 - y0);
    const w = 16 + rand() * 30;
    g.globalAlpha = 0.25 + rand() * 0.5;
    g.lineWidth = 2 + rand() * 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + w / 2, y - 4, x + w, y);
    g.stroke();
  }
  g.globalAlpha = 1;
}

export function person(g, x, y, scale, coat, hat, skin) {
  const s = scale;
  poly(g, [[x - 13 * s, y], [x + 13 * s, y], [x + 8 * s, y - 40 * s], [x - 8 * s, y - 40 * s]], coat);
  line(g, x - 8 * s, y - 34 * s, x - 17 * s, y - 16 * s, coat, 6 * s);
  line(g, x + 8 * s, y - 34 * s, x + 17 * s, y - 18 * s, coat, 6 * s);
  circle(g, x, y - 50 * s, 10 * s, skin || "#f2c49b");
  if (hat) {
    ellipse(g, x, y - 57 * s, 15 * s, 4.5 * s, hat);
    roundRect(g, x - 9 * s, y - 70 * s, 18 * s, 14 * s, 5 * s, hat);
  }
  circle(g, x - 3.4 * s, y - 50 * s, 1.5 * s, "#33222e");
  circle(g, x + 3.4 * s, y - 50 * s, 1.5 * s, "#33222e");
  g.strokeStyle = "#33222e";
  g.lineWidth = 1.6 * s;
  g.beginPath();
  g.arc(x, y - 46 * s, 4 * s, 0.25, Math.PI - 0.25);
  g.stroke();
}

export function cat(g, x, y, scale, fur, collar) {
  const s = scale;
  g.strokeStyle = fur;
  g.lineWidth = 6 * s;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x + 16 * s, y - 4 * s);
  g.quadraticCurveTo(x + 34 * s, y - 10 * s, x + 30 * s, y - 30 * s);
  g.stroke();
  ellipse(g, x, y - 12 * s, 19 * s, 14 * s, fur);
  circle(g, x - 14 * s, y - 26 * s, 12 * s, fur);
  poly(g, [[x - 24 * s, y - 33 * s], [x - 20 * s, y - 46 * s], [x - 12 * s, y - 35 * s]], fur);
  poly(g, [[x - 10 * s, y - 36 * s], [x - 4 * s, y - 47 * s], [x - 1 * s, y - 33 * s]], fur);
  circle(g, x - 18 * s, y - 26 * s, 1.8 * s, "#33222e");
  circle(g, x - 9 * s, y - 26 * s, 1.8 * s, "#33222e");
  poly(g, [[x - 15 * s, y - 21 * s], [x - 11 * s, y - 21 * s], [x - 13 * s, y - 18 * s]], "#e88ca0");
  if (collar) {
    g.strokeStyle = collar;
    g.lineWidth = 4 * s;
    g.beginPath();
    g.arc(x - 12 * s, y - 17 * s, 10 * s, 0.3, Math.PI - 0.6);
    g.stroke();
    circle(g, x - 16 * s, y - 8 * s, 3.4 * s, "#ffd98a");
  }
  line(g, x - 10 * s, y - 2 * s, x - 10 * s, y, fur, 6 * s);
  line(g, x + 8 * s, y - 2 * s, x + 8 * s, y, fur, 6 * s);
}

export function marketStall(g, x, y, w, awningA, awningB, goods) {
  rect(g, x, y - 78, 8, 78, "#6b4a35");
  rect(g, x + w - 8, y - 78, 8, 78, "#6b4a35");
  rect(g, x - 6, y - 44, w + 12, 12, "#8a5a3d");
  rect(g, x - 2, y - 34, w + 4, 34, "#a06a42");
  for (let i = 0; i < 6; i++) {
    const sx = x - 12 + (i * (w + 24)) / 6;
    poly(g, [[sx, y - 112], [sx + (w + 24) / 6, y - 112], [sx + (w + 24) / 6 - 6, y - 76], [sx + 6, y - 76]], i % 2 ? awningB : awningA);
  }
  rect(g, x - 12, y - 116, w + 24, 7, shade(awningA, -24));
  if (goods) goods(x, y);
}

export function crateOfFruit(g, x, y, fruitColor, count) {
  rect(g, x, y - 20, 52, 20, "#8a5a3d");
  line(g, x, y - 13, x + 52, y - 13, "#6b4a35", 2.4);
  line(g, x, y - 6, x + 52, y - 6, "#6b4a35", 2.4);
  for (let i = 0; i < count; i++) {
    const fx = x + 9 + (i % 4) * 12;
    const fy = y - 24 - Math.floor(i / 4) * 10;
    circle(g, fx, fy, 6.4, fruitColor);
    circle(g, fx - 2, fy - 2, 2, "rgba(255,255,255,0.55)");
  }
}

export function signBoard(g, x, y, w, h, board, text, ink, flip) {
  rect(g, x + w / 2 - 4, y + h, 8, 34, "#6b4a35");
  roundRect(g, x, y, w, h, 6, board);
  g.strokeStyle = ink;
  g.lineWidth = 2;
  roundRectPath(g, x + 4, y + 4, w - 8, h - 8, 4);
  g.stroke();
  g.fillStyle = ink;
  g.font = "bold " + Math.round(h * 0.52) + "px Georgia, serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (flip) {
    g.save();
    g.translate(x + w / 2, y + h / 2);
    g.scale(-1, 1);
    g.fillText(text, 0, 1);
    g.restore();
  } else {
    g.fillText(text, x + w / 2, y + h / 2 + 1);
  }
}

export function stoneLantern(g, x, y, scale, lit) {
  const s = scale;
  rect(g, x - 16 * s, y - 8 * s, 32 * s, 8 * s, "#7d7f8c");
  rect(g, x - 6 * s, y - 44 * s, 12 * s, 36 * s, "#8f92a0");
  roundRect(g, x - 15 * s, y - 66 * s, 30 * s, 24 * s, 4 * s, "#7d7f8c");
  roundRect(g, x - 9 * s, y - 61 * s, 18 * s, 15 * s, 3 * s, lit ? "#ffd98a" : "#454a5e");
  if (lit) {
    g.globalAlpha = 0.3;
    circle(g, x, y - 53 * s, 30 * s, "#ffca7a");
    g.globalAlpha = 1;
  }
  poly(g, [[x - 24 * s, y - 66 * s], [x + 24 * s, y - 66 * s], [x, y - 86 * s]], "#6a6d7c");
  circle(g, x, y - 88 * s, 5 * s, "#8f92a0");
}

export function toriiGate(g, x, y, w, h, color) {
  rect(g, x, y - h, 16, h, color);
  rect(g, x + w - 16, y - h, 16, h, color);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x - 34, y - h - 26);
  g.quadraticCurveTo(x + w / 2, y - h - 2, x + w + 34, y - h - 26);
  g.lineTo(x + w + 34, y - h - 8);
  g.quadraticCurveTo(x + w / 2, y - h + 14, x - 34, y - h - 8);
  g.closePath();
  g.fill();
  rect(g, x - 12, y - h + 34, w + 24, 13, shade(color, -18));
  rect(g, x + w / 2 - 7, y - h - 4, 14, 40, shade(color, -18));
}

export function flowerPatch(g, seed, x, y, w, colors, count) {
  const rand = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const fx = x + rand() * w;
    const fy = y + rand() * 26;
    const c = colors[Math.floor(rand() * colors.length)];
    line(g, fx, fy + 8, fx, fy, "#3f7a4a", 2);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(g, fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.6, c);
    }
    circle(g, fx, fy, 2.8, "#ffd98a");
  }
}

export function grassTufts(g, seed, y0, y1, color, count) {
  const rand = mulberry32(seed);
  g.strokeStyle = color;
  g.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = y0 + rand() * (y1 - y0);
    g.lineWidth = 2;
    for (const dx of [-5, 0, 5]) {
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + dx * 0.4, y - 9, x + dx, y - 14 - rand() * 6);
      g.stroke();
    }
  }
}

export function bunting(g, x1, y1, x2, y2, sag, colors, count) {
  g.strokeStyle = "rgba(46,27,56,0.75)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x1, y1);
  g.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  g.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    poly(g, [[x - 11, y], [x + 11, y], [x, y + 24]], colors[i % colors.length]);
  }
}

export function paperGrain(g, seed) {
  const rand = mulberry32(seed);
  for (let i = 0; i < 700; i++) {
    g.globalAlpha = 0.028 + rand() * 0.04;
    circle(g, rand() * PANEL_W, rand() * PANEL_H, 0.8 + rand() * 1.6, rand() > 0.5 ? "#fff6e0" : "#2b1d3a");
  }
  g.globalAlpha = 1;
  const vig = g.createRadialGradient(300, 270, 240, 300, 270, 460);
  vig.addColorStop(0, "rgba(43,29,58,0)");
  vig.addColorStop(1, "rgba(43,29,58,0.18)");
  g.fillStyle = vig;
  g.fillRect(0, 0, PANEL_W, PANEL_H);
}
