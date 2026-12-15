// Boot, input and the frame loop. Click either panel to mark a difference;
// H hint, P pause, R restart, M level map, N next scene.

import { LEVELS } from './data.js';
import { clickPanel, newProfile, startHunt, tickHunt, useHint } from './engine.js';
import { BUTTONS, PANEL_RECTS, VIEW, drawBackground, drawMap, drawPlay, drawWin } from './render.js';
import { playClick, playFound, playHint, playWin, playWrong } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const baseSeed = Number(params.get('seed') || 7);
const profile = newProfile();
let hunt = startHunt(profile, 0, baseSeed);
let screen = 'play';

function announce(text) {
  if (status) status.textContent = text;
}

function beginLevel(levelIndex) {
  hunt = startHunt(profile, levelIndex, baseSeed + levelIndex * 131);
  screen = 'play';
  announce('Scene ' + (levelIndex + 1) + ': ' + hunt.scene.level.name +
    '. Find ' + hunt.scene.differences.length + ' differences.');
}

function presetFound(count) {
  const targets = hunt.scene.differences.slice(0, count);
  targets.forEach((diff, index) => {
    clickPanel(hunt, diff.x, diff.y, index % 2);
  });
  hunt.confetti = hunt.confetti.slice(0, 26);
  for (const piece of hunt.confetti) piece.age = 0.25;
}

function applyShotPreset() {
  const shot = params.get('shot');
  if (!shot) return;
  if (shot === 'cover') {
    beginLevel(8);
    presetFound(3);
    hunt.secondsLeft = 72;
    hunt.hintsLeft = 2;
    hunt.score = 975;
    hunt.message = 'Found it! 4 differences still hiding…';
    hunt.messageUntil = 999;
  } else if (shot === 'scene') {
    beginLevel(4);
    presetFound(2);
    hunt.secondsLeft = 96;
    hunt.message = 'Two found — the reef hides four more!';
    hunt.messageUntil = 999;
  } else if (shot === 'map') {
    profile.cleared = profile.cleared.map((_, index) => index < 5);
    profile.stars = [3, 3, 2, 3, 2, 0, 0, 0, 0, 0, 0, 0];
    profile.trophies = [true, true, true, false, true, false];
    profile.coins = 240;
    screen = 'map';
  } else if (shot === 'win') {
    beginLevel(2);
    presetFound(hunt.scene.differences.length);
    hunt.secondsLeft = 48;
    profile.trophies = [true, true, true, false, true, false];
    screen = 'win';
  }
}
applyShotPreset();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

function handleButton(id) {
  playClick();
  if (id === 'hint') {
    if (useHint(hunt) === 'hint') playHint();
  } else if (id === 'pause') {
    hunt.paused = !hunt.paused;
  } else if (id === 'restart') {
    beginLevel(hunt.levelIndex);
  } else if (id === 'map') {
    screen = 'map';
  } else if (id === 'next') {
    beginLevel((hunt.levelIndex + 1) % LEVELS.length);
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPoint(event);
  if (screen === 'map') {
    LEVELS.forEach((level, index) => {
      const x = 48 + (index % 4) * 304;
      const y = 140 + Math.floor(index / 4) * 158;
      if (point.x >= x && point.x <= x + 284 && point.y >= y && point.y <= y + 140) {
        playClick();
        beginLevel(index);
      }
    });
    return;
  }
  if (screen === 'win' || hunt.finished) {
    if (point.x >= 390 && point.x <= 610 && point.y >= 548 && point.y <= 600) {
      handleButton('next');
    } else if (point.x >= 640 && point.x <= 860 && point.y >= 548 && point.y <= 600) {
      handleButton('map');
    }
    return;
  }
  for (const button of BUTTONS) {
    if (point.x >= button.x && point.x <= button.x + button.width &&
        point.y >= button.y && point.y <= button.y + button.height) {
      handleButton(button.id);
      return;
    }
  }
  PANEL_RECTS.forEach((rect, panel) => {
    if (point.x >= rect.x && point.x <= rect.x + rect.width &&
        point.y >= rect.y && point.y <= rect.y + rect.height) {
      const result = clickPanel(hunt, point.x - rect.x, point.y - rect.y, panel);
      if (result === 'found') {
        playFound(hunt.combo);
        announce(hunt.message);
        if (hunt.finished) {
          screen = 'win';
          playWin();
        }
      } else if (result === 'wrong') {
        playWrong();
        announce(hunt.message);
        if (hunt.finished) screen = 'win';
      }
    }
  });
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') handleButton('hint');
  else if (key === 'p' || key === ' ') {
    event.preventDefault();
    handleButton('pause');
  } else if (key === 'r') handleButton('restart');
  else if (key === 'm') handleButton('map');
  else if (key === 'n' || key === 'enter') handleButton('next');
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (screen === 'play') {
    tickHunt(hunt, dt);
    if (hunt.finished) screen = 'win';
  }
  drawBackground(ctx);
  if (screen === 'map') drawMap(ctx, profile);
  else if (screen === 'win') drawWin(ctx, hunt, now / 1000);
  else drawPlay(ctx, hunt, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
