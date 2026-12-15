// input.js — mouse and keyboard, translated into game intents.
// Clicks land on either plate; arrows/WASD glide a crosshair that Enter or
// Space stamps down; Tab hops between the twins; single keys drive hints,
// pause, restart, next, mute and scene picking.

import { BOARD_W, BOARD_H, panelAt } from "./render.js";

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
  A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1],
};

export function attachInput(canvas, handlers) {
  function toBoard(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * BOARD_W,
      y: ((event.clientY - rect.top) / rect.height) * BOARD_H,
    };
  }

  canvas.addEventListener("pointerdown", (event) => {
    const pos = toBoard(event);
    const hit = panelAt(pos.x, pos.y);
    if (hit) handlers.onMark(hit.panel, hit.x, hit.y);
  });

  canvas.addEventListener("pointermove", (event) => {
    const pos = toBoard(event);
    handlers.onHover(panelAt(pos.x, pos.y));
  });

  canvas.addEventListener("pointerleave", () => handlers.onHover(null));

  window.addEventListener("keydown", (event) => {
    const key = event.key;
    if (MOVE_KEYS[key]) {
      event.preventDefault();
      const step = event.shiftKey ? 42 : 15;
      const [dx, dy] = MOVE_KEYS[key];
      handlers.onMove(dx * step, dy * step);
      return;
    }
    switch (key) {
      case "Enter":
      case " ":
        event.preventDefault();
        handlers.onMarkCrosshair();
        break;
      case "Tab":
        event.preventDefault();
        handlers.onSwitchPanel();
        break;
      case "h": case "H": handlers.onAction("hint"); break;
      case "p": case "P": handlers.onAction("pause"); break;
      case "Escape": handlers.onAction("pause"); break;
      case "r": case "R": handlers.onAction("restart"); break;
      case "n": case "N": handlers.onAction("next"); break;
      case "m": case "M": handlers.onAction("mute"); break;
      case "1": case "2": case "3": case "4": case "5": case "6":
        handlers.onAction("scene", String(Number(key) - 1));
        break;
      default:
        break;
    }
  });
}
