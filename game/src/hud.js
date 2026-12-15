// hud.js — the DOM chrome: the big remaining counter, score, combo, hearts,
// clock, timer bar, progress pips, and every overlay card (title with scene
// select, pause, win with stars, lose, and the voyage-complete screen).

import { formatClock } from "./rng.js";

const el = {};
let pipSignature = "";

export function initHud(onAction) {
  for (const id of [
    "scene-name", "remaining-count", "remaining-label", "score", "combo",
    "hearts", "clock", "timer-bar", "pips", "overlay",
    "btn-hint", "btn-pause", "btn-mute",
  ]) {
    el[id] = document.getElementById(id);
  }
  el.overlay.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action]");
    if (!btn || btn.disabled) return;
    onAction(btn.dataset.action, btn.dataset.scene);
  });
  el["btn-hint"].addEventListener("click", () => onAction("hint"));
  el["btn-pause"].addEventListener("click", () => onAction("pause"));
  el["btn-mute"].addEventListener("click", () => onAction("mute"));
}

export function updateHud(state) {
  const scene = state.scene;
  const remaining = scene.diffs.length - state.found.size;
  el["scene-name"].textContent =
    "Scene " + (state.sceneIndex + 1) + " of 6 · " + scene.name;
  el["remaining-count"].textContent = String(remaining);
  el["remaining-label"].innerHTML =
    remaining === 1 ? "DIFFERENCE<br>LEFT" : "DIFFERENCES<br>LEFT";
  el.score.textContent = String(state.campaignScore + state.sceneScore);
  el.combo.textContent = "×" + state.multiplier.toFixed(state.multiplier % 1 ? 1 : 0);
  el.hearts.textContent =
    "♥".repeat(Math.max(0, state.hearts)) + "♡".repeat(Math.max(0, 5 - state.hearts));
  el.clock.textContent = formatClock(state.timeLeft);
  el.clock.className = state.timeLeft <= 15 && state.mode === "playing" ? "low" : "";
  const frac = Math.max(0, Math.min(1, state.timeLeft / scene.time));
  el["timer-bar"].style.width = (frac * 100).toFixed(1) + "%";
  el["timer-bar"].className = frac < 0.14 ? "danger" : frac < 0.34 ? "warn" : "";
  el["btn-hint"].textContent = "Hint (H) · " + state.hintsLeft;
  el["btn-hint"].disabled = state.mode !== "playing" || state.hintsLeft <= 0;
  el["btn-pause"].textContent = state.mode === "paused" ? "Resume (P)" : "Pause (P)";
  el["btn-mute"].textContent = state.muted ? "Muted (M)" : "Sound (M)";
  const sig = state.sceneIndex + ":" + state.found.size + ":" + scene.diffs.length;
  if (sig !== pipSignature) {
    pipSignature = sig;
    el.pips.innerHTML = scene.diffs
      .map((d) => '<span class="pip' + (state.found.has(d.id) ? " found" : "") + '"></span>')
      .join("");
  }
}

export function hideOverlay() {
  el.overlay.className = "";
  el.overlay.innerHTML = "";
}

function showOverlay(html) {
  el.overlay.innerHTML = '<div class="overlay-card">' + html + "</div>";
  el.overlay.className = "show";
}

export function showTitle(scenes, unlocked, stars) {
  const cards = scenes
    .map((s, i) => {
      const locked = i > unlocked;
      const starText = stars[i] ? "★".repeat(stars[i]) + "☆".repeat(3 - stars[i]) : "";
      return (
        '<button class="scene-card" data-action="scene" data-scene="' + i + '"' +
        (locked ? " disabled" : "") + ">" +
        '<div class="num">SCENE ' + (i + 1) + "</div>" +
        '<div class="name">' + s.name + "</div>" +
        '<div class="meta">' + (locked ? "Locked · " : "") + s.diffs.length + " differences</div>" +
        '<div class="meta">' + formatClock(s.time) + " on the clock</div>" +
        '<div class="meta">' + starText + "</div></button>"
      );
    })
    .join("");
  showOverlay(
    "<h1>Twin Lanterns</h1>" +
      '<div class="tagline">A spot-the-difference voyage in six plates</div>' +
      "<p>Every picture was painted twice — but the twin is never quite the same. " +
      "Click either plate to mark each difference before the lanterns burn down. " +
      "Wrong marks cost a heart and five seconds; hints cost points.</p>" +
      '<div class="scene-grid">' + cards + "</div>" +
      '<div class="row"><button class="big" data-action="start">Begin the voyage</button></div>' +
      "<p style=\"margin-top:10px\">Keys 1–6 pick a scene · Arrows + Enter mark without the mouse</p>"
  );
}

export function showPause() {
  showOverlay(
    "<h2>Paused</h2>" +
      '<div class="tagline">The lanterns hold their breath.</div>' +
      '<div class="row">' +
      '<button class="big" data-action="resume">Resume (P)</button>' +
      '<button class="big" data-action="restart">Restart (R)</button>' +
      '<button class="big" data-action="title">Scene select</button>' +
      "</div>"
  );
}

export function showWin(state, isLast) {
  const stars =
    "★".repeat(state.stars) + '<span class="dim">' + "★".repeat(3 - state.stars) + "</span>";
  showOverlay(
    "<h2>Plate complete!</h2>" +
      '<div class="stars">' + stars + "</div>" +
      "<p>Every difference in <b>" + state.scene.name + "</b> found with " +
      formatClock(state.timeLeft) + " to spare.<br>" +
      "Scene score <b>" + state.sceneScore + "</b> (time bonus +" + state.timeBonus + ")" +
      " · Voyage total <b>" + (state.campaignScore + state.sceneScore) + "</b></p>" +
      '<div class="row">' +
      (isLast
        ? '<button class="big" data-action="finish">Finish the voyage (N)</button>'
        : '<button class="big" data-action="next">Next scene (N)</button>') +
      '<button class="big" data-action="restart">Replay (R)</button>' +
      '<button class="big" data-action="title">Scene select</button>' +
      "</div>"
  );
}

export function showLose(state, reason) {
  const remaining = state.scene.diffs.length - state.found.size;
  showOverlay(
    "<h2>The lanterns went out</h2>" +
      '<div class="tagline">' + reason + "</div>" +
      "<p>" + remaining + (remaining === 1 ? " difference" : " differences") +
      " in <b>" + state.scene.name + "</b> stayed hidden. " +
      "The rings show what you found — study the plates, then try again.</p>" +
      '<div class="row">' +
      '<button class="big" data-action="restart">Try again (R)</button>' +
      '<button class="big" data-action="title">Scene select</button>' +
      "</div>"
  );
}

export function showCampaign(state) {
  const totalStars = state.stars.reduce((a, b) => a + b, 0);
  showOverlay(
    "<h2>✦ Voyage complete ✦</h2>" +
      '<div class="tagline">All six plates, every twin unmasked.</div>' +
      "<p>Final score <b>" + state.campaignScore + "</b> · " +
      totalStars + " of 18 stars gathered.<br>" +
      "Replay any plate to chase a perfect three-star hunt.</p>" +
      '<div class="row">' +
      '<button class="big" data-action="title">Scene select</button>' +
      '<button class="big" data-action="start">Sail again</button>' +
      "</div>"
  );
}
