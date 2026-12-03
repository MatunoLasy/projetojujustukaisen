// ===== Maldições (inimigos do Modo Ondas) =====
const ENEMIES = {};

function defineEnemy(def) {
  const g = genericMoves(def.power);
  def.moves = Object.assign(g, def.moves || {});
  for (const k in def.moves) def.moves[k].id = k;
  def.poses = Object.assign({}, BASE_POSES, def.poses || {});
  def.isEnemy = true;
  def.noCE = false;
  ENEMIES[def.id] = def;
  return def;
}

// --- desenhos de rosto ---
function monsterHorns(ctx, r, col, big) {
  ctx.fillStyle = col; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4;
  const s = big ? 1.6 : 1;
  for (const [x, a] of [[-0.35, -0.5], [0.3, 0.3]]) {
    ctx.beginPath();
    ctx.moveTo(r * (x - 0.18), -r * 0.85);
    ctx.quadraticCurveTo(r * (x + a * 0.6), -r * (1.3 * s), r * (x + a), -r * (1.75 * s));
    ctx.quadraticCurveTo(r * (x + 0.1), -r * 1.2, r * (x + 0.2), -r * 0.82);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
function bigEye(ctx, x, y, rx, ry, iris, t) {
  ctx.fillStyle = '#f4f0d8'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = iris; ctx.beginPath(); ctx.ellipse(x + rx * 0.25, y, rx * 0.55, ry * 0.8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x + rx * 0.3, y, rx * 0.15, ry * 0.65, 0, 0, TAU); ctx.fill();
}
function teethMouth(ctx, x1, x2, y, h, n) {
  ctx.fillStyle = '#1a0510'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x1, y); ctx.quadraticCurveTo((x1 + x2) / 2, y + h * 1.6, x2, y - h * 0.3); ctx.quadraticCurveTo((x1 + x2) / 2, y + h * 0.2, x1, y); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2ead0';
  for (let i = 0; i < n; i++) {
    const tx = lerp(x1, x2, (i + 0.5) / n), w = (x2 - x1) / n * 0.45;
    const ty = lerp(y, y - h * 0.3, (i + 0.5) / n) + h * 0.15;
    ctx.beginPath(); ctx.moveTo(tx - w, ty); ctx.lineTo(tx, ty + h * 0.55); ctx.lineTo(tx + w, ty); ctx.fill();
  }
}

// ---------- Maldição menor (grau 4) ----------
defineEnemy({
  id: 'crawler', name: 'MALDIÇÃO MENOR', short: 'GRAU 4', title: 'Maldição de Grau 4',
  color: '#b07aff', aura: '#7a4ab0', hp: 150, speed: 3.4, jump: 14, power: 0.55,
  reach: 68, atkCd: [45, 95], block: 0.08, score: 100,
  look: {
    scale: 0.88, skin: '#9a8ab4', hair: '#3a2c4a', top: '#9a8ab4', pants: '#3a3048', shoes: '#2a2234', eye: '#ffd23a', outfit: 'bare',
    hairPoly: [],
    face(ctx, r, opts) {
      monsterHorns(ctx, r, '#e6dcc0', false);
      bigEye(ctx, r * 0.25, -r * 0.15, 7, 6, '#ffd23a');
      teethMouth(ctx, -r * 0.1, r * 0.98, r * 0.55, 6, 6);
    },
  },
  poses: {
    stance: { torso: 0.45, head: -0.25, fa1: 0.7, fa2: 0.5, ba1: 0.4, ba2: 0.6, fl1: 0.5, fl2: -0.7, bl1: -0.4, bl2: -0.2 },
    victory: { torso: 0.2, head: -0.4, fa1: 2.4, fa2: 0.4, ba1: 2.2, ba2: 0.5, fl1: 0.4, fl2: -0.5, bl1: -0.4, bl2: 0 },
  },
});

// ---------- Maldição de olhos (grau 2, atira gosma) ----------
defineEnemy({
  id: 'eyes', name: 'MALDIÇÃO DE OLHOS', short: 'GRAU 3', title: 'Maldição de Grau 3',
  color: '#7dff9a', aura: '#3a9a5a', hp: 290, speed: 3.0, jump: 14, power: 0.75,
  reach: 72, atkCd: [40, 90], block: 0.22, ranged: true, score: 250,
  look: {
    scale: 1.04, skin: '#6f9a7a', hair: '#24382c', top: '#6f9a7a', pants: '#243024', shoes: '#18201a', eye: '#ff4a4a', outfit: 'bare',
    hairPoly: spikyHair(3, 6, -3.0, -0.6, 0.9, 1.15, 1.45, [[0.6, -0.65], [-0.4, -0.7], [-0.9, -0.1]]),
    face(ctx, r) {
      bigEye(ctx, r * 0.55, -r * 0.2, 4, 3.5, '#ff4a4a');
      bigEye(ctx, r * 0.05, -r * 0.45, 3.2, 2.8, '#ff4a4a');
      bigEye(ctx, r * 0.15, r * 0.15, 3.6, 3.0, '#ff4a4a');
      bigEye(ctx, r * 0.75, r * 0.25, 2.6, 2.2, '#ff4a4a');
      // boca costurada
      ctx.strokeStyle = '#1a0a10'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(r * 0.2, r * 0.68); ctx.lineTo(r * 0.95, r * 0.62); ctx.stroke();
      for (let i = 0; i < 4; i++) { const x = r * (0.3 + i * 0.18); ctx.beginPath(); ctx.moveTo(x, r * 0.56); ctx.lineTo(x + 1, r * 0.76); ctx.stroke(); }
    },
    bodyMark(ctx, at) { const p = at(0.7, 8); bigEye(ctx, p[0], p[1], 4, 3.4, '#ff4a4a'); },
  },
  poses: {
    stance: { torso: 0.3, head: -0.15, fa1: 0.5, fa2: 0.8, ba1: 0.3, ba2: 0.8, fl1: 0.35, fl2: -0.45, bl1: -0.35, bl2: 0 },
  },
  moves: {
    sp1: { name: 'Cuspe Amaldiçoado', startup: 16, active: 1, recovery: 22, cost: 0, noHitbox: true,
      windup: { torso: -0.2, head: -0.4, fa1: -0.3, fa2: 1.0 }, strike: { torso: 0.45, head: 0.2, fa1: 1.2, fa2: 0.3 },
      sfx: 'heavyWhoosh',
      onActive(f, w) { w.spawnProjectile(f, 'spit', { x: f.x + f.facing * 35, y: f.y - 150 * f.ls, vy: -1.5 }); } },
  },
});

// ---------- Brutamontes (lento, com superarmadura) ----------
defineEnemy({
  id: 'brute', name: 'MALDIÇÃO BRUTAMONTES', short: 'GRAU 2', title: 'Maldição de Grau 2',
  color: '#ff9a5a', aura: '#b0582a', hp: 430, speed: 2.5, jump: 12, power: 1.0, armor: true,
  reach: 82, atkCd: [55, 110], block: 0.05, score: 350,
  look: {
    scale: 1.28, skin: '#b0805a', hair: '#3a2418', top: '#b0805a', pants: '#3a2a24', shoes: '#241812', eye: '#fff', outfit: 'bare', wideLegs: true,
    hairPoly: [],
    face(ctx, r) {
      monsterHorns(ctx, r, '#3a2418', false);
      ctx.fillStyle = '#fff6a0';
      ctx.beginPath(); ctx.ellipse(r * 0.6, -r * 0.1, 2.6, 1.6, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(r * 0.25, -r * 0.35); ctx.lineTo(r * 0.95, -r * 0.15); ctx.stroke();
      teethMouth(ctx, r * 0.2, r * 1.0, r * 0.5, 5, 4);
    },
  },
  poses: {
    stance: { torso: 0.25, head: -0.1, fa1: 0.35, fa2: 0.6, ba1: 0.15, ba2: 0.6, fl1: 0.4, fl2: -0.45, bl1: -0.4, bl2: 0.05 },
  },
  moves: {
    medium: { name: 'Pancada', startup: 16, active: 5, recovery: 22, damage: 95, hitstun: 26, blockstun: 16, kb: 11, launch: -6, knockdown: true,
      box: { x: 20, y: 40, w: 85, h: 90 }, eff: 'fh', sfx: 'heavyWhoosh', power: 1.6, armor: true,
      windup: { fa1: 2.8, fa2: 0.3, ba1: 2.6, ba2: 0.3, torso: -0.25 }, strike: { fa1: 1.2, fa2: 0.1, ba1: 1.1, ba2: 0.2, torso: 0.6, head: 0.2 } },
  },
});

// ---------- Chefão (grau especial) ----------
defineEnemy({
  id: 'boss', name: 'MALDIÇÃO DE GRAU ESPECIAL', short: 'CHEFÃO', title: 'Maldição de Grau Especial', kanji: '特級呪霊',
  color: '#ff2a4a', aura: '#ff2a4a', hp: 1700, speed: 3.0, jump: 14, power: 1.2, armor: true,
  reach: 95, atkCd: [28, 65], block: 0.3, ranged: true, boss: true, score: 3000,
  look: {
    scale: 1.45, skin: '#3e2232', hair: '#120810', top: '#3e2232', pants: '#1a0c14', shoes: '#0e060a', eye: '#ff2a4a', outfit: 'bare',
    hairPoly: spikyHair(66, 7, -3.2, -1.2, 0.9, 1.2, 1.7, [[-0.3, -0.85], [-0.95, 0.2]], -0.4),
    face(ctx, r, opts) {
      monsterHorns(ctx, r, '#e8dcc0', true);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(r * 0.5, -r * 0.2, 0, r * 0.5, -r * 0.2, r);
      g.addColorStop(0, 'rgba(255,40,70,0.55)'); g.addColorStop(1, 'rgba(255,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(r * 0.5, -r * 0.2, r, 0, TAU); ctx.fill();
      ctx.restore();
      for (const [x, y, s] of [[0.6, -0.2, 3], [0.15, -0.35, 2.6], [0.4, -0.55, 2.2]]) {
        ctx.fillStyle = '#ff2a4a'; ctx.beginPath(); ctx.ellipse(r * x, r * y, s, s * 0.55, -0.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * x + 0.6, r * y, 0.7, 0, TAU); ctx.fill();
      }
      teethMouth(ctx, -r * 0.3, r * 1.02, r * 0.4, 8, 9);
    },
    bodyMark(ctx, at) {
      ctx.strokeStyle = '#ff2a4a'; ctx.lineWidth = 1.5;
      const a = at(0.85, 10), b = at(0.3, -4), c = at(0.6, 12);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    },
  },
  poses: {
    stance: { torso: 0.3, head: -0.2, fa1: 0.6, fa2: 0.9, ba1: 0.3, ba2: 1.0, fl1: 0.45, fl2: -0.55, bl1: -0.4, bl2: 0 },
    victory: { torso: -0.3, head: -0.5, fa1: 2.6, fa2: 0.3, ba1: 2.4, ba2: 0.4, fl1: 0.4, fl2: -0.4, bl1: -0.4, bl2: 0 },
  },
  moves: {
    medium: { name: 'Garra Brutal', startup: 13, active: 5, recovery: 20, damage: 85, hitstun: 24, blockstun: 16, kb: 10, launch: -5, knockdown: true,
      box: { x: 15, y: 50, w: 90, h: 80 }, eff: 'fh', trail: '#ff2a4a', sfx: 'heavyWhoosh', power: 1.5, armor: true, hitFx: 'cleave',
      windup: { fa1: 2.7, fa2: 0.4, torso: -0.2 }, strike: { fa1: 0.9, fa2: 0.2, torso: 0.6, head: 0.2 } },
    sp1: { name: 'Chuva de Gosma', startup: 20, active: 1, recovery: 26, cost: 0, noHitbox: true,
      windup: { torso: -0.3, head: -0.5 }, strike: { torso: 0.5, head: 0.2, fa1: 1.4, fa2: 0.2 }, sfx: 'heavyWhoosh',
      onActive(f, w) { for (const vy of [-4, -1.5, 1]) w.spawnProjectile(f, 'spit', { x: f.x + f.facing * 45, y: f.y - 190, vy, big: true }); } },
    sp2: { name: 'Terremoto Amaldiçoado', startup: 24, active: 1, recovery: 30, cost: 0, noHitbox: true, armor: true,
      windup: { fa1: 2.9, fa2: 0.2, ba1: 2.8, ba2: 0.2, torso: -0.3 }, strike: { fa1: 1.2, fa2: 0.1, ba1: 1.1, ba2: 0.1, torso: 0.75, head: 0.3 },
      sfx: 'heavyWhoosh',
      onStart(f, w) { w.announce(f, 'TERREMOTO AMALDIÇOADO', '特級', '#ff2a4a'); },
      onActive(f, w) { w.spawnProjectile(f, 'shock', { x: f.x + f.facing * 60, y: GROUND - 30 }); w.shake(14); SFX.play('explosion'); w.fx.dust(f.x + f.facing * 60, GROUND, 16, f.facing); } },
  },
});

// ---------- Projéteis das maldições ----------
PROJ.spit = {
  w: 28, h: 28, life: 110, damage: 40, hits: 1, hitstun: 18, blockstun: 10, kb: 4, power: 0.9, spark: '#9a5aff', priority: 1,
  init(p, o) { p.vx = (o.big ? 7 : 8) * p.facing; p.vy = o.vy || 0; p.r = o.big ? 14 : 11; if (o.big) { p.w = 34; p.h = 34; } },
  update(p, w) {
    p.vy += 0.12;
    if (p.y > GROUND - 10) p.kill(w);
    if (w.frame % 2 === 0) w.fx.add({ type: 'dot', x: p.x, y: p.y, vy: 0.8, r: rand(2, 4), color: '#6a2aaa', alpha: 0.8, life: 18 });
  },
  draw(ctx, p) {
    ctx.save();
    ctx.fillStyle = '#4a1a7a'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.2, p.r, Math.atan2(p.vy, p.vx), 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b47aff'; ctx.beginPath(); ctx.arc(p.x - 3, p.y - 3, p.r * 0.35, 0, TAU); ctx.fill();
    ctx.restore();
  },
  onEnd(p, w) { for (let i = 0; i < 8; i++) w.fx.add({ type: 'dot', x: p.x, y: p.y, vx: rand(-3, 3), vy: rand(-4, 0), g: 0.25, r: rand(2, 5), color: '#7a3acc', life: 25 }); },
};
PROJ.shock = {
  w: 70, h: 70, life: 75, damage: 80, hits: 1, hitstun: 26, blockstun: 16, kb: 9, launch: -8, knockdown: true, power: 1.6, spark: '#ff2a4a', priority: 4, chip: 0.2,
  init(p) { p.vx = 9 * p.facing; },
  update(p, w) {
    if (w.frame % 2 === 0) {
      w.fx.add({ type: 'shard', x: p.x + rand(-20, 20), y: GROUND - 5, vx: rand(-1, 1), vy: -rand(3, 7), g: 0.4, r: rand(4, 8), color: choice(['#4a2a2a', '#7a3a3a', '#2a1a1a']), life: 30 });
      w.fx.dust(p.x, GROUND, 2, p.facing);
    }
  },
  draw(ctx, p) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = p.x - p.facing * i * 16, h = (60 - i * 10) * (0.8 + Math.sin(p.t * 0.6 + i) * 0.2);
      const g = ctx.createLinearGradient(0, GROUND, 0, GROUND - h);
      g.addColorStop(0, 'rgba(255,60,80,0.9)'); g.addColorStop(1, 'rgba(120,0,30,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x - 12, GROUND); ctx.lineTo(x, GROUND - h); ctx.lineTo(x + 12, GROUND); ctx.fill();
    }
    ctx.restore();
  },
};

// ---------- IA das maldições ----------
class EnemyAI {
  constructor() {
    this.held = {}; this.pressed = {};
    this.cd = randi(30, 80); this.t = 0;
    this.mayAttack = false; this.hover = rand(170, 260);
    this.queue = []; this.blockT = 0; this.blocking = false;
  }
  poll() {}
  think(me, w) {
    this.t++;
    for (const b of BUTTONS) { this.held[b] = false; this.pressed[b] = false; }
    const o = me.opp;
    if (!w.inputEnabled || !o || o.hidden) return;
    const dx = o.x - me.x, dist = Math.abs(dx);
    const fwd = dx >= 0 ? 'right' : 'left', back = dx >= 0 ? 'left' : 'right';
    if (me.entering) { this.held[fwd] = true; return; }
    if (this.queue.length && this.queue[0].at <= this.t) { const q = this.queue.shift(); this.pressed[q.btn] = true; }
    if (!me.actionable()) return;
    const ch = me.ch;
    this.cd--;
    // defesa
    if (this.blockT > 0) this.blockT--;
    if ((o.state === 'attack' || o.state === 'super') && dist < 170) {
      if (this.blockT <= 0) { this.blocking = Math.random() < ch.block; this.blockT = 20; }
      if (this.blocking) { this.held[back] = true; return; }
    }
    // ataque à distância
    if (ch.ranged && dist > 240 && dist < 650 && this.cd <= 0 && Math.random() < (ch.boss ? 0.05 : 0.025)) {
      this.pressed.sp1 = true; this.cd = randi(ch.atkCd[0], ch.atkCd[1]) + 30; return;
    }
    const want = this.mayAttack ? ch.reach : this.hover;
    if (dist > want + 12) this.held[fwd] = true;
    else if (!this.mayAttack && dist < want - 40) this.held[back] = true;
    else if (this.mayAttack && this.cd <= 0) {
      const r = Math.random();
      if (ch.boss && r < 0.18) this.pressed.sp2 = true;
      else if (r < 0.5) { this.pressed.light = true; if (Math.random() < 0.5) { this.queue.push({ btn: 'light', at: this.t + 9 }); if (Math.random() < 0.5) this.queue.push({ btn: 'light', at: this.t + 19 }); } }
      else if (r < 0.8) this.pressed.medium = true;
      else { this.held.down = true; this.pressed.medium = true; }
      this.cd = randi(ch.atkCd[0], ch.atkCd[1]);
    } else if (Math.random() < 0.02) this.held[Math.random() < 0.5 ? fwd : back] = true;
  }
}
