// Canvas painting: twin panels, a painted cast of objects, found rings,
// hint pulses, confetti, the level map and the trophy win card.

import { LEVELS, TROPHIES } from './data.js';
import { formatClock, remaining } from './engine.js';

export const VIEW = { width: 1280, height: 720 };
export const PANEL_RECTS = [
  { x: 36, y: 104, width: 580, height: 512 },
  { x: 664, y: 104, width: 580, height: 512 },
];
export const BUTTONS = [
  { id: 'hint', label: '💡 Hint (H)', x: 36, y: 640, width: 190, height: 56 },
  { id: 'pause', label: '⏸ Pause (P)', x: 242, y: 640, width: 190, height: 56 },
  { id: 'restart', label: '↻ Restart (R)', x: 448, y: 640, width: 210, height: 56 },
  { id: 'map', label: '🗺 Level Map (M)', x: 674, y: 640, width: 230, height: 56 },
  { id: 'next', label: 'Next Scene ▶', x: 920, y: 640, width: 210, height: 56 },
];

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function circle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function triangle(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function box(ctx, x, y, width, height, color, radius) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, width, height, radius || 4);
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function starPath(ctx, x, y, radius, points) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.45;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

const PAINTERS = {
  sun(ctx, o) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, Math.cos(a) * o.size * 0.62, Math.sin(a) * o.size * 0.62,
        Math.cos(a) * o.size * 0.92, Math.sin(a) * o.size * 0.92, '#ffb703', 6);
    }
    circle(ctx, 0, 0, o.size * 0.58, o.color === '#ffd166' ? '#ffd166' : o.color);
    circle(ctx, -o.size * 0.2, -o.size * 0.08, 4, '#7c4a03');
    circle(ctx, o.size * 0.2, -o.size * 0.08, 4, '#7c4a03');
  },
  moon(ctx, o) {
    circle(ctx, 0, 0, o.size * 0.62, '#ffe9a8');
    circle(ctx, o.size * 0.34, -o.size * 0.2, o.size * 0.52, o.color);
  },
  cloud(ctx, o) {
    ellipse(ctx, 0, o.size * 0.12, o.size * 0.72, o.size * 0.36, '#ffffff');
    circle(ctx, -o.size * 0.34, 0, o.size * 0.38, '#ffffff');
    circle(ctx, o.size * 0.1, -o.size * 0.22, o.size * 0.46, '#ffffff');
    circle(ctx, o.size * 0.46, o.size * 0.02, o.size * 0.34, '#ffffff');
    circle(ctx, -o.size * 0.14, o.size * 0.02, 4, '#33526e');
    circle(ctx, o.size * 0.18, o.size * 0.02, 4, '#33526e');
  },
  star(ctx, o) {
    ctx.fillStyle = o.color;
    starPath(ctx, 0, 0, o.size * 0.72, 5);
    ctx.fill();
    circle(ctx, 0, 0, 5, '#ffffff');
  },
  tree(ctx, o) {
    box(ctx, -6, o.size * 0.1, 12, o.size * 0.72, '#7a4a21', 5);
    circle(ctx, 0, -o.size * 0.32, o.size * 0.58, o.color);
    circle(ctx, -o.size * 0.42, -o.size * 0.02, o.size * 0.4, o.color);
    circle(ctx, o.size * 0.42, -o.size * 0.02, o.size * 0.4, o.color);
    circle(ctx, -o.size * 0.2, -o.size * 0.3, 6, '#ef476f');
    circle(ctx, o.size * 0.24, -o.size * 0.12, 6, '#ffd166');
    circle(ctx, 0, -o.size * 0.55, 6, '#ffffff');
  },
  pine(ctx, o) {
    box(ctx, -5, o.size * 0.42, 10, o.size * 0.42, '#6b3f1d', 4);
    triangle(ctx, 0, -o.size * 0.95, -o.size * 0.55, -o.size * 0.1, o.size * 0.55, -o.size * 0.1, o.color);
    triangle(ctx, 0, -o.size * 0.55, -o.size * 0.68, o.size * 0.42, o.size * 0.68, o.size * 0.42, o.color);
    circle(ctx, 0, -o.size * 0.95, 7, '#ffd166');
  },
  palm(ctx, o) {
    line(ctx, 0, o.size * 0.8, o.size * 0.16, -o.size * 0.4, '#8a5a2b', 10);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.08 + i * 0.21);
      line(ctx, o.size * 0.16, -o.size * 0.42,
        o.size * 0.16 + Math.cos(a) * o.size * 0.85,
        -o.size * 0.42 - Math.sin(a) * o.size * 0.5, o.color, 8);
    }
    circle(ctx, o.size * 0.02, -o.size * 0.3, 8, '#6b3f1d');
    circle(ctx, o.size * 0.3, -o.size * 0.28, 8, '#6b3f1d');
  },
  house(ctx, o) {
    box(ctx, -o.size * 0.58, -o.size * 0.05, o.size * 1.16, o.size * 0.82, '#fff1d6', 5);
    triangle(ctx, 0, -o.size * 0.85, -o.size * 0.75, -o.size * 0.02, o.size * 0.75, -o.size * 0.02, o.color);
    box(ctx, -o.size * 0.16, o.size * 0.28, o.size * 0.32, o.size * 0.49, '#7a4a21', 6);
    box(ctx, -o.size * 0.48, o.size * 0.12, o.size * 0.24, o.size * 0.24, '#ffd166', 3);
    box(ctx, o.size * 0.26, o.size * 0.12, o.size * 0.24, o.size * 0.24, '#ffd166', 3);
    box(ctx, o.size * 0.34, -o.size * 0.72, o.size * 0.18, o.size * 0.34, '#b08968', 3);
  },
  stall(ctx, o) {
    box(ctx, -o.size * 0.62, o.size * 0.05, o.size * 1.24, o.size * 0.68, '#a9713f', 5);
    for (let i = 0; i < 4; i++) {
      box(ctx, -o.size * 0.72 + i * o.size * 0.36, -o.size * 0.62, o.size * 0.36, o.size * 0.34,
        i % 2 ? '#ffffff' : o.color, 3);
    }
    circle(ctx, -o.size * 0.36, o.size * 0.3, 9, '#ef476f');
    circle(ctx, 0, o.size * 0.3, 9, '#ffd166');
    circle(ctx, o.size * 0.36, o.size * 0.3, 9, '#06d6a0');
    line(ctx, -o.size * 0.62, -o.size * 0.28, -o.size * 0.62, o.size * 0.72, '#6b3f1d', 6);
    line(ctx, o.size * 0.62, -o.size * 0.28, o.size * 0.62, o.size * 0.72, '#6b3f1d', 6);
  },
  flower(ctx, o) {
    line(ctx, 0, o.size * 0.85, 0, o.size * 0.05, '#2e7d32', 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * o.size * 0.34, -o.size * 0.28 + Math.sin(a) * o.size * 0.34,
        o.size * 0.3, o.size * 0.2, o.color);
    }
    circle(ctx, 0, -o.size * 0.28, o.size * 0.24, '#ffd166');
    ellipse(ctx, o.size * 0.24, o.size * 0.42, o.size * 0.28, o.size * 0.13, '#43aa8b');
  },
  mushroom(ctx, o) {
    box(ctx, -o.size * 0.24, -o.size * 0.05, o.size * 0.48, o.size * 0.72, '#fff3e0', 10);
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.arc(0, -o.size * 0.02, o.size * 0.72, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    circle(ctx, -o.size * 0.34, -o.size * 0.34, 7, '#ffffff');
    circle(ctx, o.size * 0.16, -o.size * 0.5, 9, '#ffffff');
    circle(ctx, o.size * 0.44, -o.size * 0.2, 6, '#ffffff');
  },
  balloon(ctx, o) {
    ellipse(ctx, 0, -o.size * 0.3, o.size * 0.52, o.size * 0.64, o.color);
    ellipse(ctx, -o.size * 0.18, -o.size * 0.52, o.size * 0.16, o.size * 0.26, 'rgba(255,255,255,0.55)');
    triangle(ctx, 0, o.size * 0.42, -7, o.size * 0.3, 7, o.size * 0.3, o.color);
    line(ctx, 0, o.size * 0.42, o.size * 0.14, o.size * 0.9, '#5b4a68', 3);
  },
  kite(ctx, o) {
    triangle(ctx, 0, -o.size * 0.8, -o.size * 0.55, 0, 0, o.size * 0.55, o.color);
    triangle(ctx, 0, -o.size * 0.8, o.size * 0.55, 0, 0, o.size * 0.55, '#ffd166');
    line(ctx, 0, o.size * 0.55, -o.size * 0.3, o.size * 1.0, '#5b4a68', 3);
    circle(ctx, -o.size * 0.12, o.size * 0.74, 6, '#ef476f');
    circle(ctx, -o.size * 0.24, o.size * 0.92, 6, '#06d6a0');
  },
  boat(ctx, o) {
    triangle(ctx, o.size * 0.06, -o.size * 0.85, o.size * 0.06, o.size * 0.18, o.size * 0.58, o.size * 0.18, '#ffffff');
    triangle(ctx, -o.size * 0.06, -o.size * 0.66, -o.size * 0.06, o.size * 0.18, -o.size * 0.48, o.size * 0.18, o.color);
    line(ctx, 0, -o.size * 0.9, 0, o.size * 0.3, '#6b3f1d', 5);
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(-o.size * 0.72, o.size * 0.3);
    ctx.lineTo(o.size * 0.72, o.size * 0.3);
    ctx.lineTo(o.size * 0.48, o.size * 0.72);
    ctx.lineTo(-o.size * 0.48, o.size * 0.72);
    ctx.closePath();
    ctx.fill();
  },
  fish(ctx, o) {
    ellipse(ctx, 0, 0, o.size * 0.68, o.size * 0.42, o.color);
    triangle(ctx, -o.size * 0.55, 0, -o.size * 0.95, -o.size * 0.42, -o.size * 0.95, o.size * 0.42, o.color);
    circle(ctx, o.size * 0.34, -o.size * 0.1, 6, '#ffffff');
    circle(ctx, o.size * 0.36, -o.size * 0.1, 3, '#123');
    line(ctx, o.size * 0.05, -o.size * 0.34, o.size * 0.05, o.size * 0.34, 'rgba(255,255,255,0.7)', 5);
    circle(ctx, o.size * 0.72, -o.size * 0.5, 6, 'rgba(255,255,255,0.8)');
    circle(ctx, o.size * 0.88, -o.size * 0.74, 4, 'rgba(255,255,255,0.8)');
  },
  coral(ctx, o) {
    line(ctx, 0, o.size * 0.8, 0, -o.size * 0.5, o.color, 11);
    line(ctx, 0, o.size * 0.1, -o.size * 0.48, -o.size * 0.42, o.color, 9);
    line(ctx, 0, -o.size * 0.14, o.size * 0.5, -o.size * 0.62, o.color, 9);
    circle(ctx, 0, -o.size * 0.56, 9, o.color);
    circle(ctx, -o.size * 0.5, -o.size * 0.48, 8, o.color);
    circle(ctx, o.size * 0.52, -o.size * 0.68, 8, o.color);
  },
  shell(ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.arc(0, o.size * 0.25, o.size * 0.62, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    for (let i = -2; i <= 2; i++) {
      line(ctx, 0, o.size * 0.25, i * o.size * 0.26, -o.size * 0.3, 'rgba(255,255,255,0.75)', 4);
    }
    ellipse(ctx, 0, o.size * 0.3, o.size * 0.62, o.size * 0.14, '#fff1d6');
  },
  starfish(ctx, o) {
    ctx.fillStyle = o.color;
    starPath(ctx, 0, 0, o.size * 0.72, 5);
    ctx.fill();
    circle(ctx, 0, 0, 6, '#ffffff');
    circle(ctx, -o.size * 0.3, o.size * 0.2, 4, '#ffffff');
    circle(ctx, o.size * 0.3, o.size * 0.2, 4, '#ffffff');
  },
  umbrella(ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.arc(0, o.size * 0.05, o.size * 0.78, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(0, o.size * 0.05, o.size * 0.4, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    line(ctx, 0, -o.size * 0.72, 0, o.size * 0.72, '#5b4a68', 5);
    line(ctx, 0, o.size * 0.72, o.size * 0.24, o.size * 0.72, '#5b4a68', 5);
  },
  lamp(ctx, o) {
    line(ctx, 0, o.size * 0.85, 0, -o.size * 0.4, '#33415c', 7);
    circle(ctx, 0, -o.size * 0.52, o.size * 0.4, 'rgba(255,209,102,0.35)');
    circle(ctx, 0, -o.size * 0.52, o.size * 0.26, o.color);
    box(ctx, -o.size * 0.3, o.size * 0.8, o.size * 0.6, 8, '#33415c', 4);
  },
  lantern(ctx, o) {
    line(ctx, 0, -o.size * 0.9, 0, -o.size * 0.55, '#5b4a68', 3);
    ellipse(ctx, 0, 0, o.size * 0.5, o.size * 0.62, o.color);
    ellipse(ctx, 0, 0, o.size * 0.28, o.size * 0.62, 'rgba(255,255,255,0.35)');
    box(ctx, -o.size * 0.26, -o.size * 0.68, o.size * 0.52, 9, '#7c2d4e', 3);
    box(ctx, -o.size * 0.26, o.size * 0.58, o.size * 0.52, 9, '#7c2d4e', 3);
    line(ctx, 0, o.size * 0.67, 0, o.size * 0.95, '#ffd166', 4);
  },
  bird(ctx, o) {
    ellipse(ctx, 0, 0, o.size * 0.55, o.size * 0.42, o.color);
    circle(ctx, o.size * 0.42, -o.size * 0.3, o.size * 0.3, o.color);
    triangle(ctx, o.size * 0.66, -o.size * 0.3, o.size * 0.98, -o.size * 0.18, o.size * 0.66, -o.size * 0.08, '#fb8500');
    ellipse(ctx, -o.size * 0.08, -o.size * 0.08, o.size * 0.36, o.size * 0.2, 'rgba(255,255,255,0.65)');
    circle(ctx, o.size * 0.48, -o.size * 0.36, 4, '#123');
    triangle(ctx, -o.size * 0.5, 0, -o.size * 0.9, -o.size * 0.3, -o.size * 0.85, o.size * 0.24, o.color);
  },
  owl(ctx, o) {
    ellipse(ctx, 0, 0, o.size * 0.52, o.size * 0.66, o.color);
    circle(ctx, -o.size * 0.22, -o.size * 0.28, o.size * 0.2, '#ffffff');
    circle(ctx, o.size * 0.22, -o.size * 0.28, o.size * 0.2, '#ffffff');
    circle(ctx, -o.size * 0.22, -o.size * 0.28, 6, '#123');
    circle(ctx, o.size * 0.22, -o.size * 0.28, 6, '#123');
    triangle(ctx, 0, -o.size * 0.02, -8, -o.size * 0.16, 8, -o.size * 0.16, '#fb8500');
    ellipse(ctx, 0, o.size * 0.34, o.size * 0.3, o.size * 0.26, 'rgba(255,255,255,0.7)');
  },
  cat(ctx, o) {
    ellipse(ctx, 0, o.size * 0.28, o.size * 0.52, o.size * 0.4, o.color);
    circle(ctx, o.size * 0.1, -o.size * 0.28, o.size * 0.4, o.color);
    triangle(ctx, -o.size * 0.22, -o.size * 0.55, -o.size * 0.3, -o.size * 0.92, o.size * 0.02, -o.size * 0.62, o.color);
    triangle(ctx, o.size * 0.34, -o.size * 0.6, o.size * 0.48, -o.size * 0.92, o.size * 0.52, -o.size * 0.5, o.color);
    circle(ctx, -o.size * 0.04, -o.size * 0.3, 4, '#123');
    circle(ctx, o.size * 0.26, -o.size * 0.3, 4, '#123');
    line(ctx, -o.size * 0.48, o.size * 0.4, -o.size * 0.85, -o.size * 0.2, o.color, 9);
  },
  bee(ctx, o) {
    ellipse(ctx, 0, 0, o.size * 0.58, o.size * 0.44, '#ffd166');
    line(ctx, -o.size * 0.16, -o.size * 0.4, -o.size * 0.16, o.size * 0.4, '#33415c', 10);
    line(ctx, o.size * 0.18, -o.size * 0.42, o.size * 0.18, o.size * 0.42, '#33415c', 10);
    ellipse(ctx, -o.size * 0.1, -o.size * 0.52, o.size * 0.34, o.size * 0.18, 'rgba(255,255,255,0.85)');
    circle(ctx, o.size * 0.42, -o.size * 0.08, 4, '#123');
  },
  butterfly(ctx, o) {
    ellipse(ctx, -o.size * 0.42, -o.size * 0.24, o.size * 0.42, o.size * 0.3, o.color);
    ellipse(ctx, o.size * 0.42, -o.size * 0.24, o.size * 0.42, o.size * 0.3, o.color);
    ellipse(ctx, -o.size * 0.36, o.size * 0.3, o.size * 0.34, o.size * 0.24, o.color);
    ellipse(ctx, o.size * 0.36, o.size * 0.3, o.size * 0.34, o.size * 0.24, o.color);
    ellipse(ctx, 0, 0, o.size * 0.13, o.size * 0.52, '#33415c');
    circle(ctx, -o.size * 0.42, -o.size * 0.24, 6, '#ffffff');
    circle(ctx, o.size * 0.42, -o.size * 0.24, 6, '#ffffff');
  },
  apple(ctx, o) {
    circle(ctx, -o.size * 0.24, o.size * 0.08, o.size * 0.44, o.color);
    circle(ctx, o.size * 0.24, o.size * 0.08, o.size * 0.44, o.color);
    line(ctx, 0, -o.size * 0.3, o.size * 0.12, -o.size * 0.66, '#6b3f1d', 6);
    ellipse(ctx, o.size * 0.36, -o.size * 0.52, o.size * 0.3, o.size * 0.15, '#43aa8b');
    ellipse(ctx, -o.size * 0.3, -o.size * 0.08, o.size * 0.13, o.size * 0.24, 'rgba(255,255,255,0.55)');
  },
  pumpkin(ctx, o) {
    ellipse(ctx, 0, o.size * 0.12, o.size * 0.68, o.size * 0.54, o.color === '#fb8500' ? '#fb8500' : o.color);
    ellipse(ctx, 0, o.size * 0.12, o.size * 0.36, o.size * 0.54, 'rgba(255,255,255,0.18)');
    box(ctx, -6, -o.size * 0.62, 12, o.size * 0.3, '#2e7d32', 5);
    triangle(ctx, -o.size * 0.3, -o.size * 0.02, -o.size * 0.14, -o.size * 0.02, -o.size * 0.22, o.size * 0.16, '#5e2b1e');
    triangle(ctx, o.size * 0.14, -o.size * 0.02, o.size * 0.3, -o.size * 0.02, o.size * 0.22, o.size * 0.16, '#5e2b1e');
  },
  cupcake(ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.moveTo(-o.size * 0.5, o.size * 0.05);
    ctx.lineTo(o.size * 0.5, o.size * 0.05);
    ctx.lineTo(o.size * 0.36, o.size * 0.78);
    ctx.lineTo(-o.size * 0.36, o.size * 0.78);
    ctx.closePath();
    ctx.fill();
    circle(ctx, -o.size * 0.32, -o.size * 0.12, o.size * 0.32, '#ffffff');
    circle(ctx, o.size * 0.05, -o.size * 0.34, o.size * 0.38, '#ffffff');
    circle(ctx, o.size * 0.38, -o.size * 0.1, o.size * 0.3, '#ffffff');
    circle(ctx, o.size * 0.05, -o.size * 0.72, 10, '#ef476f');
  },
  snowman(ctx, o) {
    circle(ctx, 0, o.size * 0.42, o.size * 0.55, '#ffffff');
    circle(ctx, 0, -o.size * 0.34, o.size * 0.4, '#ffffff');
    box(ctx, -o.size * 0.34, -o.size * 0.78, o.size * 0.68, 10, '#33415c', 4);
    box(ctx, -o.size * 0.24, -o.size * 1.02, o.size * 0.48, o.size * 0.3, o.color, 4);
    circle(ctx, -o.size * 0.14, -o.size * 0.4, 4, '#123');
    circle(ctx, o.size * 0.14, -o.size * 0.4, 4, '#123');
    triangle(ctx, 0, -o.size * 0.28, o.size * 0.42, -o.size * 0.2, 0, -o.size * 0.16, '#fb8500');
    line(ctx, -o.size * 0.45, o.size * 0.3, -o.size * 0.85, -o.size * 0.05, '#6b3f1d', 6);
    line(ctx, o.size * 0.45, o.size * 0.3, o.size * 0.85, -o.size * 0.05, '#6b3f1d', 6);
  },
  camel(ctx, o) {
    ellipse(ctx, 0, o.size * 0.05, o.size * 0.66, o.size * 0.4, '#d9a05b');
    circle(ctx, -o.size * 0.22, -o.size * 0.32, o.size * 0.3, '#d9a05b');
    circle(ctx, o.size * 0.24, -o.size * 0.32, o.size * 0.3, '#d9a05b');
    box(ctx, -o.size * 0.3, -o.size * 0.62, o.size * 0.6, o.size * 0.3, o.color, 6);
    line(ctx, o.size * 0.55, -o.size * 0.1, o.size * 0.82, -o.size * 0.62, '#d9a05b', 13);
    ellipse(ctx, o.size * 0.9, -o.size * 0.66, o.size * 0.24, o.size * 0.16, '#d9a05b');
    line(ctx, -o.size * 0.42, o.size * 0.36, -o.size * 0.42, o.size * 0.85, '#b97f3e', 9);
    line(ctx, o.size * 0.42, o.size * 0.36, o.size * 0.42, o.size * 0.85, '#b97f3e', 9);
  },
  car(ctx, o) {
    box(ctx, -o.size * 0.78, -o.size * 0.02, o.size * 1.56, o.size * 0.44, o.color, 12);
    box(ctx, -o.size * 0.44, -o.size * 0.42, o.size * 0.88, o.size * 0.44, o.color, 12);
    box(ctx, -o.size * 0.34, -o.size * 0.34, o.size * 0.3, o.size * 0.28, '#bfe9ff', 5);
    box(ctx, o.size * 0.08, -o.size * 0.34, o.size * 0.3, o.size * 0.28, '#bfe9ff', 5);
    circle(ctx, -o.size * 0.46, o.size * 0.44, o.size * 0.22, '#22223b');
    circle(ctx, o.size * 0.46, o.size * 0.44, o.size * 0.22, '#22223b');
    circle(ctx, -o.size * 0.46, o.size * 0.44, 6, '#ffffff');
    circle(ctx, o.size * 0.46, o.size * 0.44, 6, '#ffffff');
  },
  rocket(ctx, o) {
    ellipse(ctx, 0, -o.size * 0.18, o.size * 0.36, o.size * 0.72, '#f1faff');
    triangle(ctx, -o.size * 0.3, o.size * 0.28, -o.size * 0.72, o.size * 0.78, -o.size * 0.14, o.size * 0.62, o.color);
    triangle(ctx, o.size * 0.3, o.size * 0.28, o.size * 0.72, o.size * 0.78, o.size * 0.14, o.size * 0.62, o.color);
    circle(ctx, 0, -o.size * 0.34, o.size * 0.2, '#00bbf9');
    triangle(ctx, 0, o.size * 1.0, -o.size * 0.2, o.size * 0.58, o.size * 0.2, o.size * 0.58, '#fb8500');
  },
  planet(ctx, o) {
    circle(ctx, 0, 0, o.size * 0.55, o.color);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(0, o.size * 0.12, o.size * 0.92, o.size * 0.3, -0.28, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, -o.size * 0.2, -o.size * 0.16, 8, 'rgba(255,255,255,0.6)');
    circle(ctx, o.size * 0.24, o.size * 0.2, 6, 'rgba(255,255,255,0.6)');
  },
  satellite(ctx, o) {
    box(ctx, -o.size * 0.24, -o.size * 0.24, o.size * 0.48, o.size * 0.48, '#cfd8dc', 6);
    box(ctx, -o.size * 0.95, -o.size * 0.18, o.size * 0.58, o.size * 0.36, o.color, 4);
    box(ctx, o.size * 0.37, -o.size * 0.18, o.size * 0.58, o.size * 0.36, o.color, 4);
    circle(ctx, 0, 0, 8, '#ef476f');
    line(ctx, 0, o.size * 0.24, o.size * 0.3, o.size * 0.66, '#cfd8dc', 5);
    circle(ctx, o.size * 0.34, o.size * 0.72, 7, '#ffd166');
  },
};

function paintObject(ctx, object) {
  const painter = PAINTERS[object.type] || PAINTERS.star;
  ctx.save();
  ctx.translate(object.x, object.y);
  ctx.rotate(object.tilt || 0);
  ctx.scale(object.flip || 1, 1);
  // Soft shadow grounds every object in the scene.
  ellipse(ctx, 0, object.size * 0.88, object.size * 0.62, object.size * 0.14, 'rgba(30,20,60,0.16)');
  painter(ctx, object);
  ctx.restore();
}

function paintPanel(ctx, hunt, rect, objects, panelIndex, time) {
  const level = hunt.scene.level;
  ctx.save();
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 22);
  ctx.clip();
  const gradient = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.height);
  gradient.addColorStop(0, level.sky[0]);
  gradient.addColorStop(1, level.sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  // Rolling hills and a ground band, identical on both panels.
  ellipse(ctx, rect.x + 120, rect.y + 430, 300, 130, level.hill);
  ellipse(ctx, rect.x + 470, rect.y + 445, 320, 140, level.hill);
  ctx.fillStyle = level.ground;
  ctx.fillRect(rect.x, rect.y + 438, rect.width, 74);
  for (let i = 0; i < 46; i++) {
    const px = rect.x + ((i * 173 + hunt.levelIndex * 61) % 560) + 10;
    const py = rect.y + ((i * 97 + 40) % 400) + 18;
    circle(ctx, px, py, i % 3 === 0 ? 5 : 3, 'rgba(255,255,255,0.55)');
  }
  // Festive bunting across the top and speckles in the ground band: the
  // same decoration on both panels, so only the cast can differ.
  const bunting = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f15bb5'];
  for (let i = 0; i < 12; i++) {
    const bx = rect.x + 14 + i * 48;
    const sag = Math.sin((i / 11) * Math.PI) * 16;
    triangle(ctx, bx, rect.y + 6 + sag, bx + 34, rect.y + 6 + sag,
      bx + 17, rect.y + 38 + sag, bunting[i % bunting.length]);
  }
  for (let i = 0; i < 30; i++) {
    const px = rect.x + ((i * 149 + 30) % 550) + 14;
    ellipse(ctx, px, rect.y + 452 + (i % 4) * 14, 10, 4, 'rgba(255,255,255,0.35)');
  }
  ctx.translate(rect.x, rect.y);
  for (const object of objects) paintObject(ctx, object);
  // Found rings on both panels, with a green check badge.
  for (const diff of hunt.scene.differences) {
    if (!diff.found) continue;
    const spots = diff.kind === 'hop'
      ? [panelIndex === 0 ? diff.left : diff.right]
      : [{ x: diff.x, y: diff.y }];
    for (const spot of spots) {
      if (!spot) continue;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#12b76a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, 46, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, spot.x + 34, spot.y - 34, 15, '#12b76a');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', spot.x + 34, spot.y - 28);
    }
  }
  if (hunt.hintDiffId !== null && hunt.hintPulse > 0) {
    const diff = hunt.scene.differences[hunt.hintDiffId];
    const radius = 58 + Math.sin(time * 9) * 10;
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 7;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const mark of hunt.wrongMarks) {
    if (mark.panel !== panelIndex) continue;
    line(ctx, mark.x - 16, mark.y - 16, mark.x + 16, mark.y + 16, '#e63946', 8);
    line(ctx, mark.x + 16, mark.y - 16, mark.x - 16, mark.y + 16, '#e63946', 8);
  }
  for (const piece of hunt.confetti) {
    if (piece.panel !== panelIndex) continue;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.spin + piece.age * 7);
    box(ctx, -6, -3, 12, 6, piece.color, 2);
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4;
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 22);
  ctx.stroke();
  // Panel label chip.
  box(ctx, rect.x + 16, rect.y + 14, 118, 34, 'rgba(24,16,52,0.78)', 17);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(panelIndex === 0 ? '◀ ORIGINAL' : 'TWIN ▶', rect.x + 75, rect.y + 37);
}

function pill(ctx, x, y, width, text, fill, ink) {
  box(ctx, x, y, width, 44, fill, 22);
  ctx.fillStyle = ink || '#ffffff';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + width / 2, y + 29);
}

function paintHeader(ctx, hunt) {
  const level = hunt.scene.level;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Twin Tales', 36, 52);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9ec';
  ctx.fillText('Scene ' + (hunt.levelIndex + 1) + '/12 · ' + level.name, 36, 82);
  const left = remaining(hunt);
  pill(ctx, 430, 22, 300, '◎ Found ' + hunt.found + '/' + hunt.scene.differences.length + ' · ' + left + ' left', '#12b76a');
  const urgent = hunt.secondsLeft <= 20 && !hunt.finished;
  pill(ctx, 746, 22, 150, '⏰ ' + formatClock(hunt.secondsLeft), urgent ? '#e63946' : '#3a2a6e');
  pill(ctx, 910, 22, 160, '★ ' + hunt.score, '#3a2a6e');
  pill(ctx, 1084, 22, 160, '🔥 x' + Math.max(1, hunt.combo) + ' combo', hunt.combo >= 3 ? '#fb8500' : '#3a2a6e');
}

function paintFooter(ctx, hunt) {
  for (const button of BUTTONS) {
    const label = button.id === 'hint'
      ? '💡 Hint x' + hunt.hintsLeft + ' (H)'
      : button.id === 'pause' && hunt.paused ? '▶ Resume (P)' : button.label;
    box(ctx, button.x, button.y, button.width, button.height,
      button.id === 'hint' ? '#ffb703' : '#3a2a6e', 18);
    ctx.fillStyle = button.id === 'hint' ? '#4a2c00' : '#ffffff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, button.x + button.width / 2, button.y + 37);
  }
  pill(ctx, 1146, 646, 98, '🪙 ' + hunt.profile.coins, '#7c2d4e');
}

export function drawPlay(ctx, hunt, time) {
  const shakeX = hunt.shake > 0 ? Math.sin(time * 70) * 7 * hunt.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  paintHeader(ctx, hunt);
  paintPanel(ctx, hunt, PANEL_RECTS[0], hunt.scene.leftPanel, 0, time);
  paintPanel(ctx, hunt, PANEL_RECTS[1], hunt.scene.rightPanel, 1, time);
  // Centre divider badge.
  circle(ctx, 640, 360, 34, '#ef476f');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(640, 360, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VS', 640, 370);
  if (hunt.elapsed < hunt.messageUntil && hunt.message) {
    box(ctx, 390, 552, 500, 48, 'rgba(24,16,52,0.88)', 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 23px system-ui, sans-serif';
    ctx.fillText(hunt.message, 640, 584);
  }
  paintFooter(ctx, hunt);
  ctx.restore();
  if (hunt.paused) {
    ctx.fillStyle = 'rgba(16,10,40,0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 64px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', 640, 340);
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('Press P to keep hunting', 640, 392);
  }
}

export function drawMap(ctx, profile) {
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Twin Tales — Level Map', 48, 74);
  ctx.font = 'bold 23px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9ec';
  const cleared = profile.cleared.filter(Boolean).length;
  const stars = profile.stars.reduce((sum, value) => sum + value, 0);
  ctx.fillText('12 painted scenes · ' + cleared + ' cleared · ★ ' + stars + '/36 · 🪙 ' + profile.coins +
    ' coins · click a scene to hunt', 48, 112);
  LEVELS.forEach((level, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = 48 + col * 304;
    const y = 140 + row * 158;
    const gradient = ctx.createLinearGradient(0, y, 0, y + 140);
    gradient.addColorStop(0, level.sky[0]);
    gradient.addColorStop(1, level.sky[1]);
    ctx.save();
    roundRect(ctx, x, y, 284, 140, 20);
    ctx.clip();
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, 284, 140);
    ellipse(ctx, x + 70, y + 132, 150, 46, level.hill);
    ellipse(ctx, x + 230, y + 136, 140, 42, level.hill);
    ctx.fillStyle = level.ground;
    ctx.fillRect(x, y + 118, 284, 22);
    ctx.restore();
    // Mini cast preview.
    level.cast.slice(0, 4).forEach((type, slot) => {
      paintObject(ctx, {
        type, x: x + 52 + slot * 62, y: y + 66, size: 26,
        color: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'][slot], flip: 1, tilt: 0,
      });
    });
    box(ctx, x + 12, y + 10, 52, 32, 'rgba(24,16,52,0.8)', 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(index + 1), x + 38, y + 33);
    if (profile.cleared[index]) {
      circle(ctx, x + 252, y + 26, 17, '#12b76a');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText('✓', x + 252, y + 33);
    }
    ctx.save();
    roundRect(ctx, x, y, 284, 140, 20);
    ctx.clip();
    box(ctx, x, y + 88, 284, 52, 'rgba(24,16,52,0.82)', 0);
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(level.name, x + 14, y + 112);
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = '#ffd9ec';
    ctx.fillText('◎ ' + level.differences + ' diff · ⏰ ' + formatClock(level.seconds) +
      ' · ' + '★'.repeat(profile.stars[index]) + '☆'.repeat(3 - profile.stars[index]), x + 14, y + 134);
  });
  // Trophy strip along the bottom.
  box(ctx, 48, 624, 1184, 72, 'rgba(58,42,110,0.9)', 20);
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🏆 Trophy Gallery', 72, 656);
  TROPHIES.forEach((trophy, index) => {
    const x = 330 + index * 150;
    ctx.fillStyle = profile.trophies[index] ? '#ffd166' : 'rgba(255,255,255,0.35)';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(trophy.icon, x, 656);
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = profile.trophies[index] ? '#ffffff' : 'rgba(255,255,255,0.45)';
    ctx.fillText(trophy.name, x, 682);
  });
}

export function drawWin(ctx, hunt, time) {
  drawPlay(ctx, hunt, time);
  ctx.fillStyle = 'rgba(16,10,40,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  box(ctx, 250, 92, 780, 520, '#fff8ec', 30);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7c2d4e';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText(hunt.won ? 'Scene Complete!' : 'Time Up!', 640, 168);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#5b4a68';
  ctx.fillText(hunt.scene.level.name + ' · found ' + hunt.found + '/' +
    hunt.scene.differences.length + ' · ' + hunt.mistakes + ' mistakes', 640, 206);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < (hunt.starsEarned || 0) ? '#ffb703' : '#ddd3c8';
    starPath(ctx, 540 + i * 100, 282, 46, 5);
    ctx.fill();
  }
  ctx.fillStyle = '#241640';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText('Score ' + hunt.score + '   ·   🪙 +' + (hunt.coinsEarned || 0) + ' coins', 640, 368);
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#5b4a68';
  ctx.fillText('Time left ' + formatClock(hunt.secondsLeft) + ' · best combo x' +
    Math.max(1, hunt.profile.bestCombo) + ' · hints used ' + hunt.hintsUsed, 640, 404);
  // Trophy gallery inside the win card.
  ctx.fillStyle = '#7c2d4e';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('🏆 Trophy Gallery', 640, 452);
  TROPHIES.forEach((trophy, index) => {
    const x = 355 + index * 114;
    ctx.fillStyle = hunt.profile.trophies[index] ? '#ffb703' : '#cfc4b8';
    ctx.font = '900 38px system-ui, sans-serif';
    ctx.fillText(trophy.icon, x, 500);
    ctx.fillStyle = hunt.profile.trophies[index] ? '#241640' : '#9a8fa8';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(trophy.name, x, 526);
  });
  box(ctx, 390, 548, 220, 52, '#12b76a', 18);
  box(ctx, 640, 548, 220, 52, '#3a2a6e', 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 23px system-ui, sans-serif';
  ctx.fillText('Next Scene ▶', 500, 582);
  ctx.fillText('🗺 Level Map', 750, 582);
}

export function drawBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, '#2b1650');
  gradient.addColorStop(1, '#471b5e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 60; i++) {
    const x = (i * 211) % VIEW.width;
    const y = (i * 137) % VIEW.height;
    circle(ctx, x, y, i % 4 === 0 ? 3 : 1.8, 'rgba(255,255,255,0.35)');
  }
}
