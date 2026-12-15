// Game rules, kept free of canvas code so a bot can play whole hunts in
// tests: click either panel to mark a difference, wrong clicks cost five
// seconds and break the combo, hints pulse one unfound difference.

import { LEVELS } from './data.js';
import { buildScene, differenceAt } from './scenes.js';

export function newProfile() {
  return {
    coins: 60,
    stars: LEVELS.map(() => 0),
    cleared: LEVELS.map(() => false),
    trophies: [false, false, false, false, false, false],
    bestCombo: 0,
    totalFound: 0,
  };
}

export function startHunt(profile, levelIndex, seed) {
  const scene = buildScene(levelIndex, seed);
  return {
    profile,
    scene,
    levelIndex,
    seed,
    screen: 'play',
    found: 0,
    mistakes: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    hintDiffId: null,
    hintPulse: 0,
    combo: 0,
    score: 0,
    secondsLeft: scene.level.seconds,
    elapsed: 0,
    paused: false,
    finished: false,
    won: false,
    shake: 0,
    message: 'Find ' + scene.differences.length + ' differences!',
    messageUntil: 2.4,
    rings: [],
    confetti: [],
    wrongMarks: [],
  };
}

export function remaining(hunt) {
  return hunt.scene.differences.length - hunt.found;
}

export function clickPanel(hunt, x, y, panel) {
  if (hunt.finished || hunt.paused || hunt.screen !== 'play') return 'ignored';
  const diff = differenceAt(hunt.scene, x, y);
  if (!diff) {
    hunt.mistakes += 1;
    hunt.combo = 0;
    hunt.secondsLeft = Math.max(0, hunt.secondsLeft - 5);
    hunt.shake = 0.35;
    hunt.wrongMarks.push({ x, y, panel, age: 0 });
    hunt.message = 'Not there — minus 5 seconds!';
    hunt.messageUntil = hunt.elapsed + 1.6;
    if (hunt.secondsLeft <= 0) finishHunt(hunt, false);
    return 'wrong';
  }
  diff.found = true;
  hunt.found += 1;
  hunt.combo += 1;
  hunt.profile.totalFound += 1;
  hunt.profile.bestCombo = Math.max(hunt.profile.bestCombo, hunt.combo);
  const points = 100 + (hunt.combo - 1) * 25;
  hunt.score += points;
  hunt.rings.push({ diffId: diff.id, age: 0 });
  burstConfetti(hunt, diff.x, diff.y, panel);
  if (hunt.hintDiffId === diff.id) hunt.hintDiffId = null;
  hunt.message = remaining(hunt) === 0
    ? 'Every difference found!'
    : 'Found it! +' + points + ' · ' + remaining(hunt) + ' to go';
  hunt.messageUntil = hunt.elapsed + 1.8;
  if (remaining(hunt) === 0) finishHunt(hunt, true);
  return 'found';
}

function burstConfetti(hunt, x, y, panel) {
  const colors = ['#ffd166', '#06d6a0', '#ef476f', '#00bbf9', '#f15bb5'];
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2;
    hunt.confetti.push({
      x, y, panel,
      vx: Math.cos(angle) * (60 + (i % 5) * 26),
      vy: Math.sin(angle) * (60 + (i % 5) * 26) - 70,
      age: 0,
      color: colors[i % colors.length],
      spin: i * 0.7,
    });
  }
}

export function useHint(hunt) {
  if (hunt.finished || hunt.paused) return 'ignored';
  if (hunt.hintsLeft <= 0) {
    if (hunt.profile.coins >= 30) {
      hunt.profile.coins -= 30;
      hunt.hintsLeft += 1;
      hunt.message = 'Bought a hint for 30 coins';
    } else {
      hunt.message = 'No hints left and not enough coins';
      hunt.messageUntil = hunt.elapsed + 1.8;
      return 'empty';
    }
  }
  const unfound = hunt.scene.differences.filter((diff) => !diff.found);
  if (!unfound.length) return 'ignored';
  hunt.hintsLeft -= 1;
  hunt.hintsUsed += 1;
  hunt.hintDiffId = unfound[0].id;
  hunt.hintPulse = 1.6;
  hunt.score = Math.max(0, hunt.score - 40);
  hunt.message = 'Hint: follow the pulsing ring (−40)';
  hunt.messageUntil = hunt.elapsed + 1.8;
  return 'hint';
}

export function starsFor(hunt) {
  if (!hunt.won) return 0;
  let stars = 1;
  if (hunt.mistakes <= 2) stars += 1;
  if (hunt.secondsLeft >= hunt.scene.level.seconds * 0.3 && hunt.hintsUsed === 0) stars += 1;
  return stars;
}

export function finishHunt(hunt, won) {
  if (hunt.finished) return;
  hunt.finished = true;
  hunt.won = won;
  hunt.screen = 'win';
  if (won) {
    hunt.score += Math.round(hunt.secondsLeft) * 5;
    const stars = starsFor(hunt);
    hunt.starsEarned = stars;
    hunt.coinsEarned = 20 + stars * 10;
    hunt.profile.coins += hunt.coinsEarned;
    hunt.profile.cleared[hunt.levelIndex] = true;
    hunt.profile.stars[hunt.levelIndex] = Math.max(hunt.profile.stars[hunt.levelIndex], stars);
  } else {
    hunt.starsEarned = 0;
    hunt.coinsEarned = 0;
  }
  updateTrophies(hunt);
}

function updateTrophies(hunt) {
  const profile = hunt.profile;
  if (profile.totalFound >= 1) profile.trophies[0] = true;
  if (hunt.won && hunt.mistakes === 0) profile.trophies[1] = true;
  if (profile.bestCombo >= 5) profile.trophies[2] = true;
  if (profile.cleared.filter(Boolean).length >= 6) profile.trophies[3] = true;
  if (hunt.won && hunt.hintsUsed === 0) profile.trophies[4] = true;
  if (profile.cleared.every(Boolean)) profile.trophies[5] = true;
}

export function tickHunt(hunt, dt) {
  if (hunt.paused) return;
  hunt.elapsed += dt;
  hunt.shake = Math.max(0, hunt.shake - dt);
  hunt.hintPulse = Math.max(0, hunt.hintPulse - dt);
  for (const ring of hunt.rings) ring.age += dt;
  for (const mark of hunt.wrongMarks) mark.age += dt;
  hunt.wrongMarks = hunt.wrongMarks.filter((mark) => mark.age < 0.7);
  for (const piece of hunt.confetti) {
    piece.age += dt;
    piece.x += piece.vx * dt;
    piece.y += piece.vy * dt;
    piece.vy += 260 * dt;
  }
  hunt.confetti = hunt.confetti.filter((piece) => piece.age < 1.1);
  if (hunt.screen === 'play' && !hunt.finished) {
    hunt.secondsLeft -= dt;
    if (hunt.secondsLeft <= 0) {
      hunt.secondsLeft = 0;
      finishHunt(hunt, false);
    }
  }
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}
