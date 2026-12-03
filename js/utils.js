// ===== Utilidades gerais =====
const W = 960, H = 540, GROUND = 470;
const STAGE_L = 40, STAGE_R = 920;
const TAU = Math.PI * 2;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
const easeOut = (t) => 1 - (1 - t) * (1 - t);
const easeIn = (t) => t * t;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

// Gerador pseudo-aleatório determinístico (para cabelo, cenários etc.)
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// ===== Poses =====
const POSE_KEYS = ['bx', 'by', 'rot', 'torso', 'head', 'fa1', 'fa2', 'ba1', 'ba2', 'fl1', 'fl2', 'bl1', 'bl2'];
const POSE_ZERO = { bx: 0, by: 0, rot: 0, torso: 0, head: 0, fa1: 0, fa2: 0, ba1: 0, ba2: 0, fl1: 0, fl2: 0, bl1: 0, bl2: 0 };

function makePose(base, over) {
  const o = {};
  for (const k of POSE_KEYS) o[k] = (over && over[k] !== undefined) ? over[k] : (base[k] !== undefined ? base[k] : 0);
  return o;
}
function lerpPose(a, b, t) {
  const o = {};
  for (const k of POSE_KEYS) o[k] = lerp(a[k], b[k], t);
  return o;
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }
function shade(hex, amt) {
  const [r, g, b] = hexToRgb(hex);
  const f = (c) => clamp(Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt), 0, 255);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

function boxOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Raio em zigue-zague (para relâmpagos)
function lightningPath(ctx, x1, y1, x2, y2, segs, jitter) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    ctx.lineTo(lerp(x1, x2, t) + rand(-jitter, jitter), lerp(y1, y2, t) + rand(-jitter, jitter));
  }
  ctx.lineTo(x2, y2);
}
