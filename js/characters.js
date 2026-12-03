// ===== Personagens: visual, poses e golpes =====
const BASE_POSES = {
  stance: { torso: 0.12, head: -0.05, fa1: 0.5, fa2: 1.9, ba1: 0.2, ba2: 2.0, fl1: 0.35, fl2: -0.35, bl1: -0.3, bl2: 0.05 },
  crouch: { torso: 0.35, head: -0.25, fa1: 0.8, fa2: 1.6, ba1: 0.5, ba2: 1.8, fl1: 1.3, fl2: -1.9, bl1: 0.2, bl2: -1.9 },
  jump: { torso: 0.1, head: 0, fa1: 0.8, fa2: 1.5, ba1: -0.4, ba2: 1.3, fl1: 1.2, fl2: -1.8, bl1: 0.4, bl2: -1.4 },
  hit: { torso: -0.35, head: -0.35, fa1: -0.4, fa2: 0.8, ba1: -0.8, ba2: 0.6, fl1: 0.25, fl2: -0.35, bl1: -0.4, bl2: 0.1 },
  hitCrouch: { torso: 0.0, head: -0.45, fa1: -0.3, fa2: 0.9, ba1: -0.6, ba2: 0.7, fl1: 1.3, fl2: -1.9, bl1: 0.2, bl2: -1.9 },
  block: { torso: 0.02, head: -0.12, fa1: 1.0, fa2: 2.3, ba1: 0.85, ba2: 2.4, fl1: 0.3, fl2: -0.4, bl1: -0.35, bl2: 0.1 },
  crouchBlock: { torso: 0.3, head: -0.2, fa1: 1.05, fa2: 2.2, ba1: 0.9, ba2: 2.3, fl1: 1.3, fl2: -1.9, bl1: 0.2, bl2: -1.9 },
  knock: { rot: -1.5, torso: 0, head: 0.25, fa1: -0.7, fa2: 0.3, ba1: 0.6, ba2: 0.4, fl1: 0.25, fl2: -0.1, bl1: -0.1, bl2: 0.1, by: 2 },
  launched: { rot: -0.7, torso: -0.2, head: -0.4, fa1: -1.3, fa2: 0.6, ba1: -0.7, ba2: 0.6, fl1: 0.6, fl2: -0.8, bl1: 0.1, bl2: -0.5 },
  dash: { torso: 0.45, head: -0.3, fa1: -0.6, fa2: 0.6, ba1: -0.9, ba2: 0.5, fl1: 0.9, fl2: -1.2, bl1: -0.6, bl2: -0.3 },
  stun: { torso: -0.05, head: 0.35, fa1: -0.1, fa2: 0.2, ba1: -0.15, ba2: 0.25, fl1: 0.15, fl2: -0.25, bl1: -0.15, bl2: 0.05 },
};

// Golpes genéricos (cada personagem ajusta)
function genericMoves(pw, opt = {}) {
  const d = (v) => Math.round(v * pw);
  return {
    light1: { name: 'Jab', startup: 4, active: 3, recovery: 8, damage: d(35), hitstun: 15, blockstun: 10, kb: 2.5,
      box: { x: 18, y: 100, w: 52, h: 30 }, eff: 'fh', sfx: 'whoosh', power: 0.7,
      windup: { fa1: 0.9, fa2: 1.6, torso: 0.15 }, strike: { fa1: 1.55, fa2: 0.05, torso: 0.28, ba1: 0.1, ba2: 2.1 },
      cancel: ['light2', 'medium', 'cMedium', 'sp1', 'sp2', 'super'] },
    light2: { name: 'Direto', startup: 5, active: 3, recovery: 10, damage: d(40), hitstun: 16, blockstun: 10, kb: 3,
      box: { x: 18, y: 96, w: 58, h: 32 }, eff: 'bh', sfx: 'whoosh', power: 0.8,
      windup: { ba1: 0.6, ba2: 1.8, torso: 0.0 }, strike: { ba1: 1.55, ba2: 0.0, torso: 0.4, fa1: 0.2, fa2: 2.0, fl1: 0.5, fl2: -0.5 },
      cancel: ['light3', 'medium', 'cMedium', 'sp1', 'sp2', 'super'] },
    light3: { name: 'Chute Alto', startup: 7, active: 4, recovery: 15, damage: d(55), hitstun: 20, blockstun: 12, kb: 6,
      box: { x: 15, y: 90, w: 75, h: 45 }, eff: 'ff', sfx: 'whoosh', power: 1,
      windup: { fl1: 0.9, fl2: -1.6, torso: 0.0, fa1: 0.2, fa2: 1.8 }, strike: { fl1: 1.9, fl2: -0.05, torso: -0.35, bl1: -0.15, bl2: 0.0, fa1: -0.3, fa2: 1.2, ba1: 0.6, ba2: 1.6, head: 0.2 },
      cancel: ['sp1', 'sp2', 'super'] },
    medium: { name: 'Chute Lateral', startup: 9, active: 4, recovery: 18, damage: d(80), hitstun: 22, blockstun: 14, kb: 9,
      box: { x: 25, y: 55, w: 80, h: 45 }, eff: 'ff', sfx: 'heavyWhoosh', power: 1.3, vx: [2.5, 2, 0],
      windup: { fl1: 1.3, fl2: -2.1, torso: -0.1, fa1: 0.4, fa2: 2.0 }, strike: { fl1: 1.62, fl2: 0, torso: -0.55, head: 0.25, bl1: -0.2, bl2: 0.0, fa1: 0.2, fa2: 1.6, ba1: -0.6, ba2: 1.2 },
      cancel: ['sp1', 'sp2', 'super'] },
    cLight: { name: 'Soco Baixo', base: 'crouch', startup: 4, active: 3, recovery: 9, damage: d(30), hitstun: 14, blockstun: 9, kb: 2,
      box: { x: 18, y: 52, w: 55, h: 28 }, eff: 'fh', sfx: 'whoosh', power: 0.7,
      windup: { fa1: 1.0, fa2: 1.5 }, strike: { fa1: 1.5, fa2: 0.05, torso: 0.45 },
      cancel: ['cLight', 'cMedium', 'medium', 'sp1', 'sp2', 'super'] },
    cMedium: { name: 'Rasteira', base: 'crouch', startup: 8, active: 5, recovery: 20, damage: d(70), hitstun: 20, blockstun: 12, kb: 3, knockdown: true, level: 'low',
      box: { x: 15, y: 0, w: 90, h: 28 }, eff: 'ff', sfx: 'heavyWhoosh', power: 1.1,
      windup: { fl1: 1.0, fl2: -1.8, torso: 0.4 }, strike: { fl1: 1.6, fl2: -0.02, torso: 0.6, bl1: 0.4, bl2: -2.2, fa1: 1.2, fa2: 0.5, head: -0.1 },
      cancel: ['sp1', 'sp2', 'super'] },
    airLight: { name: 'Joelhada', base: 'jump', air: true, startup: 4, active: 9, recovery: 6, damage: d(42), hitstun: 16, blockstun: 10, kb: 3, level: 'overhead',
      box: { x: 5, y: 25, w: 52, h: 45 }, eff: 'fk', sfx: 'whoosh', power: 0.8,
      windup: { fl1: 1.2, fl2: -2.2 }, strike: { fl1: 1.75, fl2: -2.4, torso: -0.1, fa1: 1.2, fa2: 1.2 } },
    airMedium: { name: 'Chute Voador', base: 'jump', air: true, startup: 7, active: 7, recovery: 10, damage: d(65), hitstun: 20, blockstun: 12, kb: 6, level: 'overhead',
      box: { x: 15, y: -10, w: 70, h: 55 }, eff: 'ff', sfx: 'heavyWhoosh', power: 1.1,
      windup: { fl1: 0.8, fl2: -2.0, torso: 0.2 }, strike: { fl1: 1.15, fl2: 0.0, torso: -0.35, bl1: -0.4, bl2: -1.0, fa1: -0.5, fa2: 1.6, ba1: 0.8, ba2: 1.4 } },
  };
}

// ===== Visual de cada personagem =====
const LOOKS = {
  gojo: {
    scale: 1.1, skin: '#f6dccb', hair: '#f4f8ff', top: '#16172a', pants: '#16172a', shoes: '#0c0c12',
    eye: '#7ee8ff', eyeGlow: true, blindfold: true, outfit: 'uniform', button: '#cfd4e6',
    hairPoly: spikyHair(7, 9, -3.05, -0.3, 1.0, 1.4, 1.85, [[0.95, -0.3], [0.7, -0.2], [0.45, -0.42], [0.1, -0.3], [-0.35, -0.4], [-0.85, 0.05], [-1.05, 0.35]], -0.15),
    hairShine: [[-0.4, -0.9], [0.1, -1.2], [0.45, -0.95], [0.1, -0.8]],
  },
  sukuna: {
    scale: 1.06, skin: '#f2d2bd', hair: '#ff9cb2', top: '#f1ece4', pants: '#e4ddd2', shoes: '#2a2228',
    eye: '#ff2a2a', eyeGlow: true, outfit: 'kimono', wideLegs: true, grin: true, angry: true, obi: '#1d1a24',
    hairUnder: [[-0.2, -0.95], [-0.75, -0.8], [-1.05, -0.3], [-1.08, 0.2], [-0.85, 0.45], [-0.55, 0.0], [-0.35, -0.5]],
    hairUnderColor: '#3a242b',
    hairPoly: spikyHair(13, 8, -3.0, -0.75, 0.92, 1.25, 1.55, [[0.62, -0.62], [0.25, -0.5], [-0.3, -0.62], [-0.9, -0.2]], -0.55),
    marks(ctx, r) {
      ctx.strokeStyle = '#1a0810'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(r * 0.38, r * 0.22); ctx.quadraticCurveTo(r * 0.6, r * 0.34, r * 0.86, r * 0.22); ctx.stroke(); // olho extra
      ctx.fillStyle = '#ff3a3a'; ctx.beginPath(); ctx.arc(r * 0.66, r * 0.26, 1.1, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * 0.1, r * 0.42); ctx.lineTo(r * 0.5, r * 0.5); ctx.moveTo(r * 0.15, r * 0.6); ctx.lineTo(r * 0.45, r * 0.66); ctx.stroke(); // listras
      ctx.beginPath(); ctx.moveTo(r * 0.42, -r * 0.48); ctx.lineTo(r * 0.82, -r * 0.42); ctx.stroke(); // testa
    },
  },
  itadori: {
    scale: 1.0, skin: '#f0cfb5', hair: '#f4a3ac', top: '#1c2342', pants: '#1c2342', shoes: '#d8283a',
    eye: '#7a4a2a', outfit: 'uniform', hood: '#d8283a', button: '#d9b44a',
    hairUnder: [[-0.2, -0.95], [-0.75, -0.8], [-1.05, -0.3], [-1.08, 0.2], [-0.85, 0.45], [-0.55, 0.0], [-0.35, -0.5]],
    hairUnderColor: '#3b2a2d',
    hairPoly: spikyHair(21, 8, -2.75, -0.45, 0.92, 1.25, 1.48, [[0.85, -0.3], [0.6, -0.42], [0.3, -0.3], [0.05, -0.5], [-0.4, -0.55], [-0.85, -0.3]], 0.12),
  },
  megumi: {
    scale: 1.02, skin: '#efd3c0', hair: '#15161e', top: '#1c2342', pants: '#1c2342', shoes: '#111118',
    eye: '#2f6a7a', outfit: 'uniform', button: '#d9b44a',
    hairPoly: spikyHair(99, 12, -3.45, 0.05, 0.95, 1.35, 2.0, [[0.95, -0.05], [0.7, -0.28], [0.75, 0.05], [0.45, -0.35], [0.1, -0.3], [-0.55, -0.2], [-0.95, 0.4]], -0.1),
    hairShine: [[-0.3, -1.0], [0.2, -1.15], [0.1, -0.95]],
  },
  toji: {
    scale: 1.12, skin: '#e6c2a6', hair: '#111114', top: '#141418', pants: '#d9d5cc', shoes: '#18181a',
    eye: '#7fd07a', outfit: 'shirt', wideLegs: true, grin: true,
    hairPoly: spikyHair(57, 9, -3.2, -0.1, 0.95, 1.12, 1.32, [[1.02, 0.05], [0.78, 0.0], [0.7, -0.25], [0.45, -0.05], [0.2, -0.38], [-0.5, -0.25], [-0.97, 0.42]], -0.2),
    marks(ctx, r) {
      ctx.strokeStyle = '#a8705e'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(r * 0.78, r * 0.42); ctx.lineTo(r * 0.64, r * 0.9); ctx.stroke();
    },
  },
};

// ===== Lista de personagens =====
const CHARACTERS = [];

function defineChar(def) {
  const g = genericMoves(def.power, def);
  def.moves = Object.assign(g, def.moves || {});
  for (const k in def.moves) def.moves[k].id = k;
  def.poses = Object.assign({}, BASE_POSES, def.poses || {});
  def.look = LOOKS[def.id];
  CHARACTERS.push(def);
  return def;
}

// ---------- GOJO ----------
defineChar({
  id: 'gojo', name: 'SATORU GOJO', short: 'GOJO', title: 'O Mais Forte', kanji: '五条悟',
  color: '#5ec8ff', aura: '#7fdcff', hp: 1020, speed: 4.5, jump: 16.5, power: 1.08,
  stats: { Poder: 5, Velocidade: 4, Alcance: 5, Técnica: 5 },
  desc: 'Usuário do Ilimitado e dos Seis Olhos. Controla o espaço com Azul, Vermelho e Roxo.',
  quotes: ['Relaxa. Eu sou o mais forte.', 'Foi divertido, mas acabou.', 'Ainda está longe de me alcançar.'],
  poses: {
    stance: { torso: 0.05, head: -0.08, fa1: 0.3, fa2: 1.6, ba1: -0.15, ba2: 0.5, fl1: 0.25, fl2: -0.2, bl1: -0.25, bl2: 0.05 },
    victory: { torso: -0.05, head: -0.15, fa1: 2.7, fa2: 0.5, ba1: -0.2, ba2: 0.6, fl1: 0.15, fl2: -0.1, bl1: -0.15, bl2: 0.05 },
  },
  moves: {
    sp1: { name: 'Técnica Amaldiçoada: Azul', startup: 14, active: 2, recovery: 18, cost: 20, power: 1,
      windup: { fa1: 0.7, fa2: 1.9, ba1: 0.4, ba2: 1.8, torso: 0.0 }, strike: { fa1: 1.55, fa2: -0.45, torso: 0.15, ba1: 0.2, ba2: 1.4 },
      handGlow: '#4fb8ff', sfx: 'blue', noHitbox: true,
      onActive(f, w) { const h = f.jointWorld('fh'); w.spawnProjectile(f, 'blue', { x: h[0] + f.facing * 20, y: h[1] }); },
      onFrame(f, w, fr) { if (fr < 14) f.chargeParticles(w, 'fh', '#6fd0ff'); },
      cancel: ['super'] },
    sp2: { name: 'Inversão: Vermelho', startup: 18, active: 2, recovery: 22, cost: 25, power: 1,
      windup: { fa1: -0.5, fa2: 1.9, torso: -0.2, ba1: 0.8, ba2: 1.6 }, strike: { fa1: 1.57, fa2: 0, torso: 0.35, ba1: -0.4, ba2: 0.8 },
      handGlow: '#ff3a4a', sfx: 'red', noHitbox: true,
      onActive(f, w) { const h = f.jointWorld('fh'); w.spawnProjectile(f, 'red', { x: h[0] + f.facing * 10, y: h[1] }); w.shake(6); },
      onFrame(f, w, fr) { if (fr < 18) f.chargeParticles(w, 'fh', '#ff4455'); },
      cancel: ['super'] },
    sp2down: { name: 'Vazio: Roxo', startup: 42, active: 2, recovery: 30, cost: 50, power: 2,
      windup: { fa1: 1.2, fa2: 1.4, ba1: 1.3, ba2: 1.2, torso: -0.1, fl1: 0.4, fl2: -0.6 }, strike: { fa1: 1.6, fa2: 0.0, ba1: 1.5, ba2: 0.2, torso: 0.3 },
      sfx: 'purple', noHitbox: true, superArmor: true,
      onStart(f, w) { w.flashScreen('#7b3cff', 0.25); w.announce(f, 'VAZIO: ROXO', '虚式「茈」', '#a565ff'); },
      onActive(f, w) { w.spawnProjectile(f, 'purple', { x: f.x + f.facing * 70, y: f.y - 115 * f.ch.look.scale }); w.shake(14); w.flashScreen('#ffffff', 0.5); },
      drawFx(ctx, f, fr) {
        if (fr >= 42) return;
        const k = fr / 42;
        const cx = f.x + f.facing * 55, cy = f.y - 118 * f.ch.look.scale;
        const sep = (1 - easeIn(k)) * 60;
        drawOrb(ctx, cx - f.facing * sep * 0.2, cy - sep, 10 + k * 8, '#3aa8ff', fr);
        drawOrb(ctx, cx + f.facing * sep * 0.2, cy + sep * 0.6, 10 + k * 8, '#ff3344', fr);
        if (k > 0.85) drawOrb(ctx, cx, cy, 30 * (k - 0.85) / 0.15 + 8, '#a35cff', fr);
      } },
  },
  super: 'infiniteVoid',
});

// ---------- SUKUNA ----------
defineChar({
  id: 'sukuna', name: 'RYOMEN SUKUNA', short: 'SUKUNA', title: 'Rei das Maldições', kanji: '両面宿儺',
  color: '#ff3355', aura: '#ff2244', hp: 1000, speed: 4.3, jump: 16, power: 1.1,
  stats: { Poder: 5, Velocidade: 4, Alcance: 4, Técnica: 5 },
  desc: 'O Rei das Maldições. Cortes invisíveis, chamas devastadoras e o Santuário Malevolente.',
  quotes: ['Conheça o seu lugar, verme.', 'Que tédio. Nem serviu de aquecimento.', 'Hahaha! Grite mais!'],
  poses: {
    stance: { torso: 0.0, head: 0.05, fa1: 0.25, fa2: 0.4, ba1: -0.1, ba2: 0.3, fl1: 0.28, fl2: -0.22, bl1: -0.28, bl2: 0.05 },
    victory: { torso: -0.2, head: -0.45, fa1: 0.9, fa2: 1.6, ba1: 0.7, ba2: 1.7, fl1: 0.2, fl2: -0.15, bl1: -0.2, bl2: 0.05 },
  },
  moves: {
    sp1: { name: 'Desmantelar', startup: 10, active: 2, recovery: 16, cost: 15, power: 1,
      windup: { fa1: 2.7, fa2: 0.5, torso: -0.15, ba1: -0.3, ba2: 0.6 }, strike: { fa1: 0.9, fa2: 0.15, torso: 0.35, ba1: -0.2, ba2: 0.4 },
      eff: 'fh', trail: '#ff4466', sfx: 'slash', noHitbox: true,
      onActive(f, w) { w.spawnProjectile(f, 'dismantle', { x: f.x + f.facing * 50, y: f.y - 100 * f.ch.look.scale }); },
      cancel: ['super'] },
    sp2: { name: 'Clivar', startup: 12, active: 12, recovery: 18, cost: 20, power: 1.2,
      damage: 26, hitstun: 22, blockstun: 12, kb: 1.5, multi: 4, interval: 3, finalKb: 9,
      box: { x: 15, y: 30, w: 95, h: 120 }, eff: 'fh', trail: '#ff4466',
      windup: { fa1: 0.4, fa2: 2.2, ba1: 0.3, ba2: 2.3, torso: -0.05 }, strike: { fa1: 1.45, fa2: 0.15, ba1: 1.3, ba2: 0.3, torso: 0.3 },
      sfx: 'slash', hitFx: 'cleave',
      onFrame(f, w, fr) {
        if (fr >= 12 && fr < 24 && fr % 2 === 0) {
          const cx = f.x + f.facing * 65, cy = f.y - 90 * f.ch.look.scale;
          w.fx.add({ type: 'slash', x: cx + rand(-35, 35), y: cy + rand(-50, 50), a: rand(0, Math.PI), len: rand(80, 140), w: 4, color: '#fff', edge: '#ff2244', life: 12, add: true });
          if (fr % 4 === 0) SFX.play('slash');
        }
      },
      cancel: ['super'] },
    sp2down: { name: 'Abrir: Fuga', startup: 30, active: 2, recovery: 26, cost: 40, power: 2,
      windup: { fa1: 1.57, fa2: 0.0, ba1: 1.2, ba2: -2.2, torso: -0.05, head: 0.05 }, strike: { fa1: 1.6, fa2: 0.0, ba1: 0.4, ba2: -0.8, torso: 0.1 },
      sfx: 'fire', noHitbox: true,
      onStart(f, w) { w.announce(f, 'ABRIR: FUGA', '開「竈」', '#ff8a2a'); },
      onActive(f, w) { w.spawnProjectile(f, 'fuga', { x: f.x + f.facing * 60, y: f.y - 118 * f.ch.look.scale }); w.shake(10); },
      drawFx(ctx, f, fr) {
        if (fr >= 30) return;
        const fh = f.jointWorld('fh'), bh = f.jointWorld('bh');
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const k = fr / 30;
        // flecha de fogo se formando
        const g = ctx.createLinearGradient(bh[0], bh[1], fh[0] + f.facing * 30, fh[1]);
        g.addColorStop(0, 'rgba(255,80,0,0)'); g.addColorStop(0.5, `rgba(255,140,30,${0.5 + k * 0.5})`); g.addColorStop(1, '#fff6c0');
        ctx.strokeStyle = g; ctx.lineWidth = 4 + k * 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bh[0], bh[1]); ctx.lineTo(fh[0] + f.facing * 30 * k, fh[1]); ctx.stroke();
        drawFlame(ctx, bh[0], bh[1], 12 + k * 10, fr);
        drawFlame(ctx, fh[0], fh[1], 10 + k * 14, fr + 5);
        ctx.restore();
      },
      onFrame(f, w, fr) { if (fr < 30 && fr % 2 === 0) { const h = f.jointWorld('fh'); w.fx.add({ type: 'dot', x: h[0] + rand(-10, 10), y: h[1] + rand(-10, 10), vy: -rand(1, 3), r: rand(3, 6), color: choice(['#ff8a2a', '#ffcc55', '#ff4422']), add: true, life: 20 }); } } },
  },
  super: 'malevolentShrine',
});

// ---------- ITADORI ----------
defineChar({
  id: 'itadori', name: 'YUJI ITADORI', short: 'ITADORI', title: 'O Receptáculo', kanji: '虎杖悠仁',
  color: '#ff6b3d', aura: '#58a8ff', hp: 1050, speed: 4.9, jump: 17.5, power: 1.05,
  stats: { Poder: 4, Velocidade: 5, Alcance: 2, Técnica: 3 },
  desc: 'Força física absurda. Combina o Punho Divergente e o lendário Kokusen (Black Flash).',
  quotes: ['Eu não vou perder pra ninguém!', 'Isso foi por todo mundo que você machucou.', 'Ainda dá pra continuar? Porque eu dou!'],
  poses: {
    stance: { torso: 0.18, head: -0.12, fa1: 0.6, fa2: 1.9, ba1: 0.35, ba2: 2.1, fl1: 0.4, fl2: -0.45, bl1: -0.35, bl2: 0.05 },
    victory: { torso: 0.0, head: -0.25, fa1: 2.9, fa2: 0.2, ba1: 0.2, ba2: 1.6, fl1: 0.25, fl2: -0.2, bl1: -0.25, bl2: 0.05 },
  },
  moves: {
    sp1: { name: 'Punho Divergente', startup: 11, active: 4, recovery: 16, cost: 10, power: 1.3,
      damage: 60, hitstun: 26, blockstun: 14, kb: 4, box: { x: 15, y: 95, w: 60, h: 36 },
      vx: [8, 3, 0], eff: 'fh', trail: '#58a8ff', handGlow: '#58a8ff',
      windup: { fa1: -0.3, fa2: 1.6, torso: 0.3, ba1: 0.6, ba2: 1.8 }, strike: { fa1: 1.6, fa2: 0, torso: 0.5, ba1: -0.5, ba2: 1.0, fl1: 0.7, fl2: -0.8 },
      sfx: 'heavyWhoosh',
      onFrame(f, w, fr) { if (fr < 11 && fr % 2 === 0) w.fx.add({ type: 'smoke', x: f.x - f.facing * 10, y: f.y - rand(20, 120), vx: -f.facing * 2, r: 8, color: '#58a8ff', alpha: 0.35, life: 18, add: true }); },
      onHit(f, t, w) {
        // impacto atrasado da energia amaldiçoada
        w.schedule(10, () => {
          if (t.state === 'ko') return;
          const p = [t.x, t.y - 90 * t.ch.look.scale];
          w.fx.add({ type: 'ring', x: p[0], y: p[1], r0: 10, r1: 90, color: '#58a8ff', w: 8, life: 18, add: true });
          w.fx.add({ type: 'ring', x: p[0], y: p[1], r0: 10, r1: 60, color: '#ffffff', w: 4, life: 12, add: true });
          w.fx.hitSpark(p[0], p[1], '#58a8ff', 1.2, f.facing);
          w.applyRawHit(f, t, { damage: 45, hitstun: 24, kb: 9, launch: -6, power: 1.2, spark: '#58a8ff' });
        });
      },
      cancel: ['super'] },
    sp2: { name: 'Kokusen (Black Flash)', startup: 13, active: 3, recovery: 18, cost: 20, power: 2,
      damage: 130, hitstun: 30, blockstun: 16, kb: 12, launch: -9, knockdown: true, hitstop: 22,
      box: { x: 15, y: 90, w: 62, h: 40 }, eff: 'fh', trail: '#ff1a2a',
      windup: { fa1: -0.6, fa2: 1.4, torso: -0.15, ba1: 1.0, ba2: 1.5, fl1: 0.45, fl2: -0.5 }, strike: { fa1: 1.62, fa2: 0, torso: 0.55, ba1: -0.6, ba2: 0.8, fl1: 0.8, fl2: -0.9, bl1: -0.5, bl2: 0.1 },
      sfx: 'heavyWhoosh', hitSfx: 'blackFlash', hitFx: 'blackFlash',
      onHit(f, t, w) { f.ce = Math.min(100, f.ce + 25); w.announce(f, 'KOKUSEN!', '黒閃', '#ff2a3a', true); },
      cancel: ['super'] },
  },
  super: 'blackFlashRush',
});

// ---------- MEGUMI ----------
defineChar({
  id: 'megumi', name: 'MEGUMI FUSHIGURO', short: 'MEGUMI', title: 'Técnica das Dez Sombras', kanji: '伏黒恵',
  color: '#7c6cff', aura: '#5a48d0', hp: 960, speed: 4.4, jump: 16.5, power: 0.95,
  stats: { Poder: 3, Velocidade: 4, Alcance: 5, Técnica: 4 },
  desc: 'Invoca shikigamis das sombras. Controla o campo com Cães Divinos e Nue.',
  quotes: ['Eu salvo as pessoas que eu escolho.', 'Sombras... devorem.', 'Ainda não terminei de crescer.'],
  poses: {
    stance: { torso: 0.1, head: -0.05, fa1: 0.4, fa2: 1.7, ba1: 0.1, ba2: 1.2, fl1: 0.3, fl2: -0.3, bl1: -0.3, bl2: 0.05 },
    victory: { torso: 0.05, head: -0.05, fa1: 1.1, fa2: 1.55, ba1: 1.2, ba2: 1.45, fl1: 0.2, fl2: -0.15, bl1: -0.2, bl2: 0.05 },
  },
  moves: {
    sp1: { name: 'Cães Divinos', startup: 14, active: 1, recovery: 20, cost: 15, power: 1,
      windup: { fa1: 1.0, fa2: 1.6, ba1: 1.1, ba2: 1.5, torso: 0.05 }, strike: { fa1: 1.2, fa2: 1.3, ba1: 1.25, ba2: 1.2, torso: 0.15 },
      handGlow: '#7c6cff', sfx: 'howl', noHitbox: true,
      onFrame(f, w, fr) { if (fr < 14) shadowPool(w, f.x + f.facing * 40, f.y, fr); },
      onActive(f, w) {
        w.spawnProjectile(f, 'dog', { x: f.x + f.facing * 40, y: f.y, color: 'white', speed: 9 });
        w.spawnProjectile(f, 'dog', { x: f.x + f.facing * 10, y: f.y, color: 'black', speed: 7.6 });
      },
      cancel: ['super'] },
    sp2: { name: 'Nue', startup: 16, active: 1, recovery: 24, cost: 20, power: 1,
      windup: { fa1: 1.0, fa2: 1.6, ba1: 1.1, ba2: 1.5 }, strike: { fa1: 2.6, fa2: 0.2, torso: -0.1, ba1: 0.3, ba2: 1.2 },
      handGlow: '#ffe066', sfx: 'electric', noHitbox: true,
      onFrame(f, w, fr) { if (fr < 16) shadowPool(w, f.x - f.facing * 20, f.y, fr); },
      onActive(f, w) {
        const o = f.opp;
        w.spawnProjectile(f, 'nue', { x: f.x - f.facing * 60, y: f.y - 260, tx: o.x, ty: o.y - 60 });
      },
      cancel: ['super'] },
  },
  super: 'shadowGarden',
});

// ---------- TOJI ----------
defineChar({
  id: 'toji', name: 'TOJI FUSHIGURO', short: 'TOJI', title: 'O Assassino de Feiticeiros', kanji: '伏黒甚爾',
  color: '#a6ff6b', aura: '#e8f0dd', hp: 1000, speed: 5.3, jump: 17.5, power: 1.12,
  noCE: true, ceGain: 1.6,
  stats: { Poder: 5, Velocidade: 5, Alcance: 4, Técnica: 1 },
  desc: 'Restrição Celestial: sem energia amaldiçoada, mas com físico sobre-humano. Técnicas não gastam energia.',
  quotes: ['Nada pessoal. É só trabalho.', 'Feiticeiros... sempre confiam demais.', 'Esqueça o meu nome.'],
  poses: {
    stance: { torso: 0.22, head: -0.15, fa1: 0.15, fa2: 0.5, ba1: -0.1, ba2: 0.4, fl1: 0.45, fl2: -0.55, bl1: -0.4, bl2: 0.0 },
    victory: { torso: -0.05, head: -0.2, fa1: 0.25, fa2: 0.35, ba1: 2.6, ba2: 1.9, fl1: 0.2, fl2: -0.15, bl1: -0.2, bl2: 0.05 },
  },
  moves: {
    sp1: { name: 'Lança Invertida do Céu', startup: 9, active: 6, recovery: 18, cost: 0, cooldown: 40, power: 1.2,
      damage: 85, hitstun: 22, blockstun: 14, kb: 8, box: { x: 30, y: 95, w: 200, h: 34 },
      weapon: 'spear', throwWeapon: true, eff: 'fh', trail: '#e6eaf5',
      windup: { fa1: 0.2, fa2: 1.9, torso: -0.05, ba1: 0.5, ba2: 1.6 }, strike: { fa1: 1.58, fa2: 0, torso: 0.4, ba1: -0.4, ba2: 0.9, fl1: 0.75, fl2: -0.9 },
      sfx: 'chain', hitFx: 'pierce',
      drawFx(ctx, f, fr) {
        const mv = f.ch.moves.sp1;
        if (fr < mv.startup || fr > mv.startup + mv.active + 6) return;
        const k = fr < mv.startup + 3 ? (fr - mv.startup + 1) / 3 : fr > mv.startup + mv.active ? 1 - (fr - mv.startup - mv.active) / 6 : 1;
        const h = f.jointWorld('fh');
        const L = 170 * k;
        ctx.save();
        ctx.strokeStyle = '#a9a9b8'; ctx.lineWidth = 2;
        for (let i = 0; i < L; i += 7) { ctx.beginPath(); ctx.ellipse(h[0] + f.facing * i, h[1] + Math.sin(i * 0.3) * 1.5, 3.5, 2, 0, 0, TAU); ctx.stroke(); }
        weaponDraw(ctx, 'spear', [h[0] + f.facing * L, h[1]], f.facing > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        ctx.restore();
      },
      cancel: ['super'] },
    sp2: { name: 'Nuvem Brincalhona', startup: 8, active: 20, recovery: 16, cost: 0, cooldown: 50, power: 1.2,
      damage: 30, hitstun: 22, blockstun: 10, kb: 1.5, multi: 4, interval: 5, finalKb: 11, launch: 0, finalLaunch: -7,
      box: { x: -5, y: 40, w: 115, h: 115 }, vx: [2, 3, 0], weapon: 'cloud', eff: 'fh', trail: '#d23a44',
      windup: { fa1: 0.2, fa2: 2.4, torso: -0.1 }, strike: { fa1: 1.4, fa2: 0.6, torso: 0.25, ba1: -0.3, ba2: 1.0 },
      sfx: 'heavyWhoosh',
      onFrame(f, w, fr) {
        if (fr >= 8 && fr < 28 && fr % 4 === 0) {
          SFX.play('whoosh', 0.7);
          const h = f.jointWorld('fh');
          w.fx.add({ type: 'crescent', x: h[0] + f.facing * 10, y: h[1], r: 45, a: rand(0, TAU), color: 'rgba(230,80,90,0.8)', w: 5, life: 10, add: true });
        }
      },
      cancel: ['super'] },
  },
  super: 'sorcererKiller',
});

// ===== Desenhos auxiliares de técnicas =====
function drawOrb(ctx, x, y, r, color, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
  g.addColorStop(0, rgba(color, 0.55)); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, TAU); ctx.fill();
  g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, shade(color, 0.5)); g.addColorStop(1, rgba(color, 0.2));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba(color, 0.8); ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x, y, r * (1.1 + i * 0.25), t * 0.15 * (i % 2 ? -1 : 1) + i, t * 0.15 * (i % 2 ? -1 : 1) + i + 2.2); ctx.stroke();
  }
  ctx.restore();
}
function drawFlame(ctx, x, y, r, t) {
  for (let i = 0; i < 3; i++) {
    const rr = r * (1 - i * 0.28);
    const g = ctx.createRadialGradient(x, y - rr * 0.3, 0, x, y, rr);
    g.addColorStop(0, i === 2 ? '#fffbe0' : i === 1 ? '#ffc040' : '#ff5a10');
    g.addColorStop(1, 'rgba(255,40,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(t * 0.5 + i) * 2, y - rr * 0.2, rr * 0.8, rr * (1.1 + Math.sin(t * 0.7 + i) * 0.15), 0, 0, TAU);
    ctx.fill();
  }
}
function shadowPool(w, x, y, fr) {
  if (fr === 0) w.fx.add({ type: 'custom', x, y, life: 30, layer: 'back', draw: (ctx, p, k) => {
    ctx.globalAlpha = Math.sin(k * Math.PI);
    ctx.fillStyle = '#05030c';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 50, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(124,108,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 52, 10, 0, 0, TAU); ctx.stroke();
  } });
  if (fr % 2 === 0) w.fx.add({ type: 'smoke', x: x + rand(-30, 30), y: y - 4, vy: -rand(0.5, 1.8), r: rand(4, 8), color: '#120a24', alpha: 0.7, life: 24 });
}

function getChar(id) { return CHARACTERS.find(c => c.id === id); }
