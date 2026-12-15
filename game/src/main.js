// main.js — Twin Lanterns game flow: scene progression, the countdown,
// scoring with a combo multiplier, hearts, hints, win/lose judgement and
// the voyage campaign. Rendering, HUD, input, audio and scenes each live in
// their own module; this file only owns state and rules.

import { SCENES } from "./scenes.js";
import { drawBoard } from "./render.js";
import { initHud, updateHud, hideOverlay, showTitle, showPause, showWin, showLose, showCampaign } from "./hud.js";
import { attachInput } from "./input.js";
import { ensureAudio, toggleMute, isMuted, playFind, playWrong, playHint, playTick, playClick, playWin, playLose } from "./audio.js";
import { shotFromUrl } from "./shots.js";
import { mulberry32, clamp } from "./rng.js";

const canvas = document.getElementById("board");
const g = canvas.getContext("2d");
const shot = shotFromUrl();
const FROZEN_NOW = 100;

const state = {
  mode: "title",
  sceneIndex: 0,
  scene: SCENES[0],
  found: new Set(),
  foundAt: {},
  campaignScore: 0,
  sceneScore: 0,
  combo: 1,
  multiplier: 1,
  hearts: 5,
  hintsLeft: 3,
  hintsUsed: 0,
  mistakes: 0,
  timeLeft: SCENES[0].time,
  timeBonus: 0,
  stars: [0, 0, 0, 0, 0, 0],
  starsEarned: 0,
  unlocked: 0,
  muted: false,
  hover: null,
  crosshair: { panel: 0, x: 300, y: 270, visible: false },
  wrongMarks: [],
  particles: [],
  floaters: [],
  hint: null,
  hintReadyAt: 0,
  banner: null,
  shakeUntil: 0,
  lastWholeSecond: -1,
};

function now() {
  return shot ? FROZEN_NOW : performance.now() / 1000;
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem("twin-lanterns-progress");
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Number.isInteger(data.unlocked)) state.unlocked = clamp(data.unlocked, 0, SCENES.length - 1);
    if (Array.isArray(data.stars)) {
      state.stars = SCENES.map((_, i) => clamp(data.stars[i] | 0, 0, 3));
    }
  } catch (err) {
    /* private mode: progress simply lives for the session */
  }
}

function saveProgress() {
  try {
    window.localStorage.setItem(
      "twin-lanterns-progress",
      JSON.stringify({ unlocked: state.unlocked, stars: state.stars })
    );
  } catch (err) {
    /* session-only progress is fine */
  }
}

function startScene(index, keepCampaign) {
  state.sceneIndex = clamp(index, 0, SCENES.length - 1);
  state.scene = SCENES[state.sceneIndex];
  state.mode = "playing";
  state.found = new Set();
  state.foundAt = {};
  if (!keepCampaign) state.campaignScore = 0;
  state.sceneScore = 0;
  state.combo = 1;
  state.multiplier = 1;
  state.hearts = 5;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.mistakes = 0;
  state.timeLeft = state.scene.time;
  state.timeBonus = 0;
  state.wrongMarks = [];
  state.particles = [];
  state.floaters = [];
  state.hint = null;
  state.hintReadyAt = 0;
  state.banner = { text: state.scene.name + " — find " + state.scene.diffs.length + " differences", until: now() + 2.6 };
  state.crosshair = { panel: 0, x: 300, y: 270, visible: false };
  state.lastWholeSecond = -1;
  hideOverlay();
  updateHud(state);
}

function toTitle() {
  state.mode = "title";
  state.hover = null;
  showTitle(SCENES, state.unlocked, state.stars);
  updateHud(state);
}

function burst(panel, x, y) {
  const rand = mulberry32(Math.round(x * 31 + y * 17 + panel * 101));
  const colors = ["#ffd98a", "#e8a33d", "#fff3da", "#7fe3d0", "#e88ca0"];
  for (let i = 0; i < 26; i++) {
    const angle = rand() * Math.PI * 2;
    const speed = 40 + rand() * 130;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      r: 2.4 + rand() * 3.4,
      color: colors[i % colors.length],
      born: now(),
      life: 0.75 + rand() * 0.5,
    });
  }
}

function judgeStars() {
  let stars = 1;
  if (state.mistakes <= 2) stars++;
  if (state.timeLeft > state.scene.time * 0.32 && state.hintsUsed <= 1) stars++;
  return stars;
}

function winScene() {
  state.mode = "win";
  state.timeBonus = Math.round(state.timeLeft) * 10;
  state.sceneScore += state.timeBonus;
  state.starsEarned = judgeStars();
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], state.starsEarned);
  state.unlocked = Math.max(state.unlocked, Math.min(state.sceneIndex + 1, SCENES.length - 1));
  saveProgress();
  playWin();
  showWin(
    { scene: state.scene, sceneScore: state.sceneScore, campaignScore: state.campaignScore, timeLeft: state.timeLeft, timeBonus: state.timeBonus, stars: state.starsEarned },
    state.sceneIndex === SCENES.length - 1
  );
  updateHud(state);
}

function loseScene(reason) {
  state.mode = "lose";
  playLose();
  showLose(state, reason);
  updateHud(state);
}

function markDifference(panel, x, y) {
  if (state.mode !== "playing") return;
  ensureAudio();
  state.crosshair = { panel, x, y, visible: state.crosshair.visible };
  const scene = state.scene;
  for (const d of scene.diffs) {
    if (state.found.has(d.id)) continue;
    if (Math.hypot(x - d.x, y - d.y) <= d.r) {
      state.found.add(d.id);
      state.foundAt[d.id] = now();
      state.combo = state.found.size === 1 ? 1 : state.combo + 1;
      state.multiplier = Math.min(4, 1 + (state.combo - 1) * 0.5);
      const points = Math.round(100 * state.multiplier);
      state.sceneScore += points;
      burst(0, d.x, d.y);
      burst(1, d.x, d.y);
      state.floaters.push({ panel, x: d.x, y: d.y, text: "+" + points, color: "#ffe9b0", at: now() });
      state.banner = { text: d.label, until: now() + 2.4 };
      if (state.hint && state.hint.diff.id === d.id) state.hint = null;
      playFind(state.combo);
      updateHud(state);
      if (state.found.size === scene.diffs.length) winScene();
      return;
    }
  }
  for (const d of scene.diffs) {
    if (state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r) return;
  }
  state.mistakes++;
  state.hearts--;
  state.combo = 1;
  state.multiplier = 1;
  state.sceneScore = Math.max(0, state.sceneScore - 50);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ panel, x, y, at: now() });
  state.floaters.push({ panel, x, y, text: "-5s", color: "#ff9d9d", at: now() });
  state.shakeUntil = now() + 0.32;
  playWrong();
  updateHud(state);
  if (state.hearts <= 0) loseScene("Five wrong marks snuffed the last heart.");
  else if (state.timeLeft <= 0) loseScene("The countdown reached zero.");
}

function useHint() {
  if (state.mode !== "playing" || state.hintsLeft <= 0) return;
  if (now() < state.hintReadyAt) return;
  const remaining = state.scene.diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  ensureAudio();
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft--;
  state.hintsUsed++;
  state.sceneScore = Math.max(0, state.sceneScore - 150);
  state.hint = { diff: pick, until: now() + 2.8 };
  state.hintReadyAt = now() + 5;
  state.banner = { text: "A lantern glows near something… (-150)", until: now() + 2.2 };
  playHint();
  updateHud(state);
}

function onAction(action, sceneArg) {
  ensureAudio();
  switch (action) {
    case "start":
      playClick();
      startScene(0, false);
      break;
    case "scene": {
      const index = Number(sceneArg);
      if (Number.isInteger(index) && index <= state.unlocked) {
        playClick();
        startScene(index, state.mode !== "title" && state.campaignScore > 0);
      }
      break;
    }
    case "hint":
      useHint();
      break;
    case "pause":
      if (state.mode === "playing") {
        state.mode = "paused";
        showPause();
      } else if (state.mode === "paused") {
        state.mode = "playing";
        hideOverlay();
      }
      updateHud(state);
      break;
    case "resume":
      if (state.mode === "paused") {
        state.mode = "playing";
        hideOverlay();
        updateHud(state);
      }
      break;
    case "restart":
      playClick();
      startScene(state.sceneIndex, true);
      break;
    case "next":
      if (state.mode === "win") {
        state.campaignScore += state.sceneScore;
        if (state.sceneIndex === SCENES.length - 1) {
          state.mode = "campaign";
          showCampaign(state);
          updateHud(state);
        } else {
          startScene(state.sceneIndex + 1, true);
        }
      }
      break;
    case "finish":
      if (state.mode === "win") {
        state.campaignScore += state.sceneScore;
        state.mode = "campaign";
        showCampaign(state);
        updateHud(state);
      }
      break;
    case "title":
      playClick();
      toTitle();
      break;
    case "mute":
      state.muted = toggleMute();
      updateHud(state);
      break;
    default:
      break;
  }
}

function applyShot(config) {
  state.sceneIndex = config.scene;
  state.scene = SCENES[config.scene];
  state.mode = config.mode;
  state.found = new Set(config.foundIds);
  state.foundAt = {};
  for (const id of config.foundIds) state.foundAt[id] = FROZEN_NOW - 10;
  state.campaignScore = config.campaignScore;
  state.sceneScore = config.sceneScore;
  state.combo = config.combo;
  state.multiplier = Math.min(4, 1 + (config.combo - 1) * 0.5);
  state.hearts = config.hearts;
  state.hintsLeft = config.hintsLeft;
  state.hintsUsed = 3 - config.hintsLeft;
  state.timeLeft = config.timeLeft;
  state.timeBonus = config.timeBonus || 0;
  state.starsEarned = config.starsEarned || 0;
  if (config.unlocked !== undefined) state.unlocked = config.unlocked;
  if (config.stars) state.stars = config.stars.slice();
  if (config.hintId) {
    const diff = state.scene.diffs.find((d) => d.id === config.hintId);
    state.hint = { diff, until: FROZEN_NOW + 60 };
  }
  if (config.banner) state.banner = { text: config.banner, until: FROZEN_NOW + 60 };
  const lastFound = state.scene.diffs.find((d) => d.id === config.foundIds[config.foundIds.length - 1]);
  if (lastFound && config.mode === "playing") {
    const rand = mulberry32(1234);
    const colors = ["#ffd98a", "#e8a33d", "#fff3da", "#7fe3d0"];
    for (let i = 0; i < 22; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 18 + rand() * 46;
      state.particles.push({
        panel: i % 2,
        x: lastFound.x + Math.cos(angle) * dist,
        y: lastFound.y + Math.sin(angle) * dist,
        vx: Math.cos(angle) * 30,
        vy: Math.sin(angle) * 30,
        r: 2.6 + rand() * 3,
        color: colors[i % colors.length],
        born: FROZEN_NOW - 0.25,
        life: 1.4,
      });
    }
    state.floaters.push({ panel: 1, x: lastFound.x, y: lastFound.y, text: "+200", color: "#ffe9b0", at: FROZEN_NOW - 0.35 });
  }
  if (config.mode === "title") showTitle(SCENES, state.unlocked, state.stars);
  if (config.mode === "win") {
    showWin(
      { scene: state.scene, sceneScore: state.sceneScore, campaignScore: state.campaignScore, timeLeft: state.timeLeft, timeBonus: state.timeBonus, stars: state.starsEarned },
      false
    );
  }
  updateHud(state);
}

initHud(onAction);
attachInput(canvas, {
  onMark: markDifference,
  onHover: (hit) => {
    state.hover = hit;
  },
  onMove: (dx, dy) => {
    if (state.mode !== "playing") return;
    state.crosshair.visible = true;
    state.crosshair.x = clamp(state.crosshair.x + dx, 8, 592);
    state.crosshair.y = clamp(state.crosshair.y + dy, 8, 532);
  },
  onMarkCrosshair: () => {
    if (state.mode === "playing") {
      state.crosshair.visible = true;
      markDifference(state.crosshair.panel, state.crosshair.x, state.crosshair.y);
    } else if (state.mode === "title") {
      onAction("start");
    } else if (state.mode === "win") {
      onAction("next");
    }
  },
  onSwitchPanel: () => {
    state.crosshair.panel = state.crosshair.panel === 0 ? 1 : 0;
    state.crosshair.visible = true;
  },
  onAction,
});

loadProgress();
window.__twinLanterns = state;
if (shot) {
  applyShot(shot.config);
} else {
  const sceneParam = Number(new URLSearchParams(window.location.search).get("scene"));
  if (Number.isInteger(sceneParam) && sceneParam >= 1 && sceneParam <= SCENES.length) {
    state.unlocked = Math.max(state.unlocked, sceneParam - 1);
    startScene(sceneParam - 1, false);
  } else {
    startScene(0, false);
    toTitle();
  }
}

let lastFrame = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastFrame) / 1000);
  lastFrame = timestamp;
  if (!shot && state.mode === "playing") {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastWholeSecond) {
      state.lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
      updateHud(state);
    }
    if (state.timeLeft <= 0) loseScene("The countdown reached zero.");
  }
  state.wrongMarks = state.wrongMarks.filter((w) => now() - w.at < 1);
  state.particles = state.particles.filter((p) => now() - p.born < p.life);
  state.floaters = state.floaters.filter((f) => now() - f.at < 1.5);
  drawBoard(g, state, now());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
