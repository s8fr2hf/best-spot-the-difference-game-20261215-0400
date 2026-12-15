// render.js — paints the two framed plates and everything that lives on
// them: found rings with checks on both twins, wrong-cross marks, the hint
// pulse, sparkle particles, floating score text, the keyboard crosshair and
// the hover magnifier. Pure drawing; game rules live in main.js.

import { PANEL_W, PANEL_H, roundRectPath, circle, line } from "./art.js";
import { clamp, easeOutBack } from "./rng.js";

export const BOARD_W = 1240;
export const BOARD_H = 560;
export const PANELS = [
  { x: 14, y: 10, label: "ORIGINAL" },
  { x: 626, y: 10, label: "THE TWIN" },
];

export function panelAt(bx, by) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (bx >= p.x && bx < p.x + PANEL_W && by >= p.y && by < p.y + PANEL_H) {
      return { panel: i, x: bx - p.x, y: by - p.y };
    }
  }
  return null;
}

function drawPlateFrame(g, panel) {
  g.save();
  g.shadowColor = "rgba(0,0,0,0.5)";
  g.shadowBlur = 18;
  g.shadowOffsetY = 6;
  roundRectPath(g, panel.x - 5, panel.y - 5, PANEL_W + 10, PANEL_H + 10, 16);
  g.fillStyle = "#3d2547";
  g.fill();
  g.restore();
  roundRectPath(g, panel.x - 5, panel.y - 5, PANEL_W + 10, PANEL_H + 10, 16);
  g.strokeStyle = "#c9973f";
  g.lineWidth = 3;
  g.stroke();
  roundRectPath(g, panel.x - 1, panel.y - 1, PANEL_W + 2, PANEL_H + 2, 13);
  g.strokeStyle = "rgba(246,232,207,0.55)";
  g.lineWidth = 1.6;
  g.stroke();
}

function drawPlateLabel(g, panel) {
  const text = panel.label;
  g.font = "bold 15px Georgia, serif";
  const w = g.measureText(text).width + 30;
  const x = panel.x + PANEL_W / 2 - w / 2;
  const y = panel.y + PANEL_H - 30;
  roundRectPath(g, x, y, w, 24, 12);
  g.fillStyle = "rgba(46,27,56,0.82)";
  g.fill();
  g.strokeStyle = "#c9973f";
  g.lineWidth = 1.6;
  g.stroke();
  g.fillStyle = "#ffd98a";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, panel.x + PANEL_W / 2, y + 13);
}

function drawFoundRing(g, x, y, radius, pop, number) {
  const r = radius * pop;
  g.save();
  g.shadowColor = "rgba(255,190,80,0.9)";
  g.shadowBlur = 12;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = "#fff3da";
  g.lineWidth = 7;
  g.stroke();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = "#e8a33d";
  g.lineWidth = 4;
  g.stroke();
  g.restore();
  const s = r / 30;
  g.strokeStyle = "#2e7a4a";
  g.lineWidth = 6 * s;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(x - 11 * s, y + 1 * s);
  g.lineTo(x - 3 * s, y + 10 * s);
  g.lineTo(x + 13 * s, y - 11 * s);
  g.stroke();
  const bx = x + r * 0.78;
  const by = y - r * 0.78;
  circle(g, bx, by, 11, "#b33a3a");
  g.strokeStyle = "#fff3da";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(bx, by, 11, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = "#fff3da";
  g.font = "bold 13px Georgia, serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(String(number), bx, by + 1);
}

function drawWrongCross(g, x, y, age) {
  const alpha = clamp(1 - age / 0.9, 0, 1);
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = "#d64545";
  g.lineWidth = 7;
  g.lineCap = "round";
  const r = 17 + age * 14;
  line(g, x - r, y - r, x + r, y + r, "#d64545", 7);
  line(g, x + r, y - r, x - r, y + r, "#d64545", 7);
  g.restore();
}

function drawHintPulse(g, x, y, now) {
  const phase = (now % 1.1) / 1.1;
  for (let i = 0; i < 2; i++) {
    const p = (phase + i * 0.5) % 1;
    g.save();
    g.globalAlpha = 0.95 - p * 0.75;
    g.strokeStyle = "#7fe3d0";
    g.lineWidth = 4;
    g.setLineDash([10, 8]);
    g.beginPath();
    g.arc(x, y, 26 + p * 46, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  circle(g, x, y, 5, "#7fe3d0");
}

function drawCrosshair(g, x, y, now) {
  const pulse = 26 + Math.sin(now * 5) * 2.4;
  g.save();
  g.strokeStyle = "#fff3da";
  g.lineWidth = 5;
  g.beginPath();
  g.arc(x, y, pulse, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = "#b33a3a";
  g.lineWidth = 2.6;
  g.beginPath();
  g.arc(x, y, pulse, 0, Math.PI * 2);
  g.stroke();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    line(g, x + dx * (pulse - 7), y + dy * (pulse - 7), x + dx * (pulse + 9), y + dy * (pulse + 9), "#b33a3a", 3.4);
  }
  circle(g, x, y, 3.4, "#b33a3a");
  g.restore();
}

function drawMagnifier(g, scene, twin, x, y) {
  const r = 66;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.clip();
  g.translate(x, y);
  g.scale(1.5, 1.5);
  g.translate(-x, -y);
  scene.draw(g, twin);
  g.restore();
  g.save();
  g.shadowColor = "rgba(0,0,0,0.45)";
  g.shadowBlur = 10;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = "#c9973f";
  g.lineWidth = 6;
  g.stroke();
  g.restore();
  line(g, x + r * 0.72, y + r * 0.72, x + r * 1.12, y + r * 1.12, "#8a5a3d", 13);
  g.beginPath();
  g.arc(x, y, r - 4, Math.PI * 1.05, Math.PI * 1.55);
  g.strokeStyle = "rgba(255,255,255,0.5)";
  g.lineWidth = 5;
  g.stroke();
}

function drawBanner(g, text, alpha) {
  g.save();
  g.globalAlpha = alpha;
  g.font = "italic bold 21px Georgia, serif";
  const w = g.measureText(text).width + 48;
  const x = BOARD_W / 2 - w / 2;
  roundRectPath(g, x, 18, w, 38, 19);
  g.fillStyle = "rgba(46,27,56,0.88)";
  g.fill();
  g.strokeStyle = "#c9973f";
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = "#ffe9b0";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, BOARD_W / 2, 38);
  g.restore();
}

export function drawBoard(g, state, now) {
  g.clearRect(0, 0, BOARD_W, BOARD_H);
  const shake = state.shakeUntil > now ? Math.sin(now * 70) * 5 * (state.shakeUntil - now) : 0;
  g.save();
  g.translate(shake, 0);
  const scene = state.scene;
  for (let i = 0; i < 2; i++) {
    const panel = PANELS[i];
    drawPlateFrame(g, panel);
    g.save();
    roundRectPath(g, panel.x, panel.y, PANEL_W, PANEL_H, 12);
    g.clip();
    g.translate(panel.x, panel.y);
    scene.draw(g, i === 1);
    if (state.hover && state.hover.panel === i && state.mode === "playing") {
      drawMagnifier(g, scene, i === 1, state.hover.x, state.hover.y);
    }
    let number = 0;
    for (const d of scene.diffs) {
      if (!state.found.has(d.id)) continue;
      number++;
      const age = now - (state.foundAt[d.id] || 0);
      const pop = easeOutBack(clamp(age / 0.38, 0, 1));
      drawFoundRing(g, d.x, d.y, Math.max(27, d.r * 0.74), pop, number);
    }
    if (state.hint && state.hint.until > now) {
      drawHintPulse(g, state.hint.diff.x, state.hint.diff.y, now);
    }
    for (const w of state.wrongMarks) {
      if (w.panel === i) drawWrongCross(g, w.x, w.y, now - w.at);
    }
    for (const p of state.particles) {
      if (p.panel !== i) continue;
      const age = now - p.born;
      if (age < 0 || age > p.life) continue;
      const t = age / p.life;
      g.globalAlpha = 1 - t;
      circle(g, p.x + p.vx * age, p.y + p.vy * age + 90 * age * age, p.r * (1 - t * 0.5), p.color);
    }
    g.globalAlpha = 1;
    for (const f of state.floaters) {
      if (f.panel !== i) continue;
      const age = now - f.at;
      if (age < 0 || age > 1.4) continue;
      g.save();
      g.globalAlpha = clamp(1.4 - age, 0, 1);
      g.font = "bold 30px Georgia, serif";
      g.textAlign = "center";
      g.lineWidth = 5;
      g.strokeStyle = "rgba(46,27,56,0.85)";
      const fy = f.y - 44 - age * 42;
      g.strokeText(f.text, f.x, fy);
      g.fillStyle = f.color;
      g.fillText(f.text, f.x, fy);
      g.restore();
    }
    if (state.crosshair.visible && state.crosshair.panel === i && state.mode === "playing") {
      drawCrosshair(g, state.crosshair.x, state.crosshair.y, now);
    }
    g.restore();
    drawPlateLabel(g, panel);
  }
  if (state.banner && state.banner.until > now) {
    const remain = state.banner.until - now;
    drawBanner(g, state.banner.text, clamp(remain / 0.5, 0, 1));
  }
  g.restore();
}
