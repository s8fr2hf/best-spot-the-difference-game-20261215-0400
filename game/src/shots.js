// shots.js — deterministic screenshot states, reached with ?shot=<name>.
// Each state freezes the clock and pre-finds a chosen set of differences so
// the maker's screenshots show real mid-hunt play: rings on the found,
// several still hiding, and the big counter of what remains.

export const SHOTS = {
  cover: {
    scene: 0,
    foundIds: ["flag", "lamp", "bird", "barrel"],
    hintId: "door",
    campaignScore: 0,
    sceneScore: 1450,
    combo: 3,
    hearts: 4,
    hintsLeft: 2,
    timeLeft: 107,
    banner: "The lighthouse lamp went dark!",
    mode: "playing",
  },
  market: {
    scene: 1,
    foundIds: ["lantern", "awning", "hat"],
    hintId: "sign",
    campaignScore: 2130,
    sceneScore: 980,
    combo: 2,
    hearts: 5,
    hintsLeft: 2,
    timeLeft: 96,
    banner: "One lantern turned teal",
    mode: "playing",
  },
  title: {
    scene: 0,
    foundIds: [],
    hintId: null,
    campaignScore: 0,
    sceneScore: 0,
    combo: 1,
    hearts: 5,
    hintsLeft: 3,
    timeLeft: 150,
    banner: null,
    mode: "title",
    unlocked: 3,
    stars: [3, 2, 0, 0, 0, 0],
  },
  win: {
    scene: 2,
    foundIds: ["bell", "stone-lamp", "mushrooms", "owl", "collar", "flower", "moon", "stone", "pine"],
    hintId: null,
    campaignScore: 3110,
    sceneScore: 2680,
    combo: 5,
    hearts: 4,
    hintsLeft: 2,
    timeLeft: 63,
    banner: null,
    mode: "win",
    starsEarned: 3,
    timeBonus: 630,
  },
};

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get("shot");
  return name && SHOTS[name] ? { name, config: SHOTS[name] } : null;
}
