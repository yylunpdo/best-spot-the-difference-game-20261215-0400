// Scene building: a level is a cast of painted objects placed on a jittered
// grid. The right panel is the same cast with a handful of fair mutations —
// an object vanishes, changes colour, grows, shrinks, hops sideways, or a
// new object appears only on the right. Each mutation is one difference.

import { LEVELS, OBJECT_COLORS, PANEL } from './data.js';
import { makeRng, pick, range, shuffle, hashSeed } from './rng.js';

export const MUTATIONS = ['vanish', 'recolor', 'grow', 'shrink', 'hop', 'appear'];

function placeCast(rng, level) {
  const columns = 6;
  const rows = Math.ceil(level.density / columns);
  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) cells.push({ row, col });
  }
  const chosen = shuffle(rng, cells).slice(0, level.density);
  const objects = chosen.map((cell, index) => {
    const cellW = PANEL.width / columns;
    const cellH = PANEL.height / rows;
    return {
      id: index,
      type: pick(rng, level.cast),
      x: Math.max(56, Math.min(PANEL.width - 56, cell.col * cellW + cellW / 2 + range(rng, -13, 13))),
      y: Math.max(62, Math.min(PANEL.height - 66, cell.row * cellH + cellH / 2 + range(rng, -10, 10))),
      size: range(rng, 40, 56),
      color: pick(rng, OBJECT_COLORS),
      flip: rng() < 0.5 ? 1 : -1,
      tilt: range(rng, -0.08, 0.08),
    };
  });
  // Big sky pieces read better near the top; nudge them upward.
  for (const object of objects) {
    if (['sun', 'moon', 'cloud', 'star', 'planet', 'rocket'].includes(object.type)) {
      object.y = Math.min(object.y, range(rng, 52, 150));
      object.size = range(rng, 36, 52);
    }
  }
  return objects.sort((a, b) => a.y - b.y);
}

function mutate(rng, object, kind) {
  const twin = { ...object };
  if (kind === 'vanish') twin.hidden = true;
  if (kind === 'recolor') {
    const others = OBJECT_COLORS.filter((color) => color !== object.color);
    twin.color = pick(rng, others);
  }
  if (kind === 'grow') twin.size = object.size * 1.55;
  if (kind === 'shrink') twin.size = object.size * 0.55;
  if (kind === 'hop') {
    twin.x = Math.max(40, Math.min(PANEL.width - 40, object.x + (object.x < PANEL.width / 2 ? 58 : -58)));
    twin.y = Math.max(44, object.y - 26);
  }
  if (kind === 'appear') twin.onlyRight = true;
  return twin;
}

export function buildScene(levelIndex, seed) {
  const level = LEVELS[levelIndex % LEVELS.length];
  const rng = makeRng(hashSeed(level.name) ^ (seed * 2654435761));
  const objects = placeCast(rng, level);
  const kinds = shuffle(rng, MUTATIONS.concat(MUTATIONS));
  const targets = shuffle(rng, objects.slice()).slice(0, level.differences);
  const differences = targets.map((object, index) => {
    const kind = kinds[index % kinds.length];
    const twin = mutate(rng, object, kind);
    return {
      id: index,
      objectId: object.id,
      kind,
      // Click centre: for a hop, both the old and new spot count.
      x: kind === 'hop' ? (object.x + twin.x) / 2 : object.x,
      y: kind === 'hop' ? (object.y + twin.y) / 2 : object.y,
      radius: kind === 'hop' ? 62 : Math.max(38, object.size * 1.05),
      left: kind === 'appear' ? null : object,
      right: twin,
      found: false,
    };
  });
  const byId = new Map(differences.map((diff) => [diff.objectId, diff]));
  const leftPanel = [];
  const rightPanel = [];
  for (const object of objects) {
    const diff = byId.get(object.id);
    if (!diff) {
      leftPanel.push(object);
      rightPanel.push({ ...object });
    } else if (diff.kind === 'appear') {
      rightPanel.push(diff.right);
    } else if (diff.kind === 'vanish') {
      leftPanel.push(object);
    } else {
      leftPanel.push(object);
      rightPanel.push(diff.right);
    }
  }
  return { level, levelIndex, seed, objects, differences, leftPanel, rightPanel };
}

export function differenceAt(scene, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of scene.differences) {
    if (diff.found) continue;
    const distance = Math.hypot(diff.x - x, diff.y - y);
    if (distance <= diff.radius && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}
