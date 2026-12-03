// ===== Personagens novos: Yuta, Mahito, Higuruma e Mahoraga =====
// (carregado depois de characters.js, projectiles.js, supers.js e enemies.js)

// ---------- armas extras ----------
WEAPON_EXTRA.soulblade = (ctx, t) => {
  // braço do Mahito transfigurado em lâmina de carne
  ctx.fillStyle = '#d9d2dc'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-2, -6); ctx.quadraticCurveTo(50, -10, 92, -1); ctx.lineTo(96, 1); ctx.quadraticCurveTo(50, 6, -2, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#5a4a60'; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) { const x = 12 + i * 15; ctx.beginPath(); ctx.moveTo(x, -5); ctx.lineTo(x + 3, 4); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(122,208,200,0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(88, 0); ctx.stroke();
};
WEAPON_EXTRA.gavel = (ctx) => {
  // martelo de juiz do Higuruma
  ctx.fillStyle = '#6a3a1e'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2;
  ctx.fillRect(-6, -2.5, 40, 5); ctx.strokeRect(-6, -2.5, 40, 5);
  ctx.fillStyle = '#8a4e28';
  ctx.beginPath(); ctx.rect(30, -12, 14, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9b44a'; ctx.fillRect(30, -12, 14, 3); ctx.fillRect(30, 9, 14, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(32, -9, 4, 18);
};
WEAPON_EXTRA.execsword = (ctx, t) => {
  // espada do executor (Julgamento Mortal)
  ctx.fillStyle = '#2a2018'; ctx.fillRect(-10, -3, 18, 6);
  ctx.fillStyle = '#d9b44a'; ctx.fillRect(6, -10, 5, 20);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, -30, 0, 30);
  g.addColorStop(0, 'rgba(255,220,90,0)'); g.addColorStop(0.5, `rgba(255,220,90,${0.35 + Math.sin(t * 0.3) * 0.15})`); g.addColorStop(1, 'rgba(255,220,90,0)');
  ctx.fillStyle = g; ctx.fillRect(8, -30, 135, 60);
  ctx.restore();
  const g2 = ctx.createLinearGradient(10, 0, 140, 0);
  g2.addColorStop(0, '#fff3c0'); g2.addColorStop(1, '#ffffff');
  ctx.fillStyle = g2; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(11, -8); ctx.lineTo(138, -8); ctx.lineTo(138, 8); ctx.lineTo(11, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c9a74a'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(132, 0); ctx.stroke();
};
WEAPON_EXTRA.exsword = (ctx, t) => {
  // Espada do Extermínio do Mahoraga (presa ao braço, cheia de energia positiva)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(40, 0, 0, 40, 0, 60);
  g.addColorStop(0, `rgba(255,240,180,${0.25 + Math.sin(t * 0.2) * 0.08})`); g.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(40, 0, 70, 22, 0, 0, TAU); ctx.fill();
  ctx.restore();
  const g2 = ctx.createLinearGradient(-20, 0, 90, 0);
  g2.addColorStop(0, '#9a968c'); g2.addColorStop(0.5, '#f4f2ea'); g2.addColorStop(1, '#ffffff');
  ctx.fillStyle = g2; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-22, -7); ctx.lineTo(70, -8); ctx.lineTo(96, 0); ctx.lineTo(70, 8); ctx.lineTo(-22, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(84, 0); ctx.stroke();
  ctx.fillStyle = '#3a3640'; ctx.fillRect(-24, -9, 8, 18);
};

// ---------- visuais ----------
LOOKS.yuta = {
  scale: 1.03, skin: '#f0d6c4', hair: '#191720', top: '#eceef4', pants: '#e2e4ec', shoes: '#1a1a22',
  eye: '#2a2a3a', outfit: 'uniform', button: '#c9a74a',
  hairPoly: spikyHair(31, 10, -3.25, -0.15, 0.95, 1.22, 1.6, [[0.98, -0.05], [0.8, 0.25], [0.68, -0.25], [0.4, -0.1], [0.15, -0.4], [-0.5, -0.3], [-1.0, 0.35]], -0.05),
  hairShine: [[-0.4, -0.9], [0.05, -1.1], [0.0, -0.85]],
  marks(ctx, r) { // olheiras
    ctx.strokeStyle = 'rgba(70,40,70,0.45)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(r * 0.3, r * 0.22); ctx.quadraticCurveTo(r * 0.6, r * 0.32, r * 0.85, r * 0.2); ctx.stroke();
  },
};
LOOKS.mahito = {
  scale: 1.0, skin: '#e8e3ea', hair: '#5f8299', top: '#2a2c38', pants: '#2a2c38', shoes: '#141418',
  eye: '#7ad0c8', eyeGlow: true, outfit: 'shirt', grin: true,
  hairBack: [[-0.95, -0.7], [-1.2, 0.3], [-1.1, 1.5], [-0.7, 2.0], [-0.35, 1.4], [-0.2, 0.6], [0.2, -0.2]],
  hairPoly: spikyHair(44, 7, -3.1, -0.35, 0.95, 1.08, 1.28, [[0.98, -0.1], [0.82, 0.55], [0.6, -0.25], [0.25, -0.5], [-0.6, -0.45], [-1.02, 0.7]], 0),
  hairShine: [[-0.5, -0.85], [0.1, -1.0], [-0.05, -0.8]],
  marks(ctx, r) { // costuras
    ctx.strokeStyle = '#3a2a3a'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r * 0.05, -r * 0.75); ctx.quadraticCurveTo(r * 0.35, -r * 0.1, r * 0.95, r * 0.45); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const k = 0.12 + i * 0.18, x = lerp(r * 0.05, r * 0.95, k), y = lerp(-r * 0.75, r * 0.45, k) - r * 0.08;
      ctx.beginPath(); ctx.moveTo(x - 2.4, y - 1.6); ctx.lineTo(x + 2.4, y + 1.6); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-r * 0.2, r * 0.75); ctx.lineTo(r * 0.3, r * 0.95); ctx.stroke();
  },
};
LOOKS.higuruma = {
  scale: 1.08, skin: '#e8c8ae', hair: '#1b1717', top: '#3b3e4a', pants: '#3b3e4a', shoes: '#121214',
  eye: '#3a2a22', outfit: 'suit', tie: '#2b2e5a', badge: '#d9b44a',
  hairPoly: spikyHair(12, 8, -3.1, -0.45, 0.95, 1.08, 1.24, [[0.88, -0.42], [0.45, -0.62], [-0.3, -0.66], [-0.98, 0.15]], -0.3),
  marks(ctx, r) { // barba por fazer e olheiras
    ctx.fillStyle = 'rgba(40,30,30,0.35)';
    for (let i = 0; i < 14; i++) { const a = 0.2 + i * 0.09; ctx.fillRect(r * (0.15 + Math.cos(a) * 0.75), r * (0.5 + Math.sin(a) * 0.45), 1, 1); }
    ctx.strokeStyle = 'rgba(70,40,40,0.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(r * 0.32, r * 0.22); ctx.quadraticCurveTo(r * 0.6, r * 0.3, r * 0.84, r * 0.18); ctx.stroke();
  },
};
function drawWheel(ctx, x, y, R, ang, glow) {
  // Roda do Dharma do Mahoraga (8 raios com cabos)
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  if (glow) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 2);
    g.addColorStop(0, 'rgba(255,236,160,0.6)'); g.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8, c = Math.cos(a), s = Math.sin(a);
    ctx.lineWidth = 3.4; ctx.strokeStyle = OUTLINE;
    ctx.beginPath(); ctx.moveTo(c * R * 0.3, s * R * 0.3); ctx.lineTo(c * R * 1.45, s * R * 1.45); ctx.stroke();
    ctx.lineWidth = 1.8; ctx.strokeStyle = '#d9c27a';
    ctx.beginPath(); ctx.moveTo(c * R * 0.3, s * R * 0.3); ctx.lineTo(c * R * 1.45, s * R * 1.45); ctx.stroke();
    ctx.fillStyle = '#d9c27a'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(c * R * 1.5, s * R * 1.5, R * 0.16, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.lineWidth = 3.6; ctx.strokeStyle = OUTLINE;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#e8d48e';
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#e8d48e'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, 0, R * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
LOOKS.mahoraga = {
  scale: 1.36, skin: '#ebe7df', hair: '#ebe7df', top: '#ebe7df', pants: '#25212b', shoes: '#dcd7cc',
  eye: '#000', outfit: 'bare', wideLegs: true, hairPoly: [],
  face(ctx, r, opts) {
    // "asas" no lugar dos olhos
    const wing = (y, len, sgn) => {
      ctx.fillStyle = '#f4f1ea'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(r * 0.2, y);
      for (let i = 0; i <= 4; i++) ctx.lineTo(r * (0.3 + i * 0.22), y + sgn * r * (0.12 + (i % 2) * 0.18) - sgn * i * r * 0.05 * len);
      ctx.lineTo(r * 1.25 * len, y - sgn * r * 0.15);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    };
    wing(-r * 0.25, 1.05, -1); wing(-r * 0.05, 0.95, 1);
    ctx.fillStyle = '#1a1418'; ctx.fillRect(r * 0.25, -r * 0.22, r * 0.5, r * 0.12);
    // boca
    ctx.strokeStyle = 'rgba(40,20,20,0.8)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(r * 0.45, r * 0.68); ctx.lineTo(r * 0.85, r * 0.62); ctx.stroke();
    // marcas
    ctx.strokeStyle = '#3a3040'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.7); ctx.lineTo(r * 0.1, -r * 0.4); ctx.stroke();
    // roda acima da cabeça
    const ang = opts.wheel !== undefined ? opts.wheel : (opts.t || 0) * 0.01;
    drawWheel(ctx, -r * 0.1, -r * 2.35, r * 0.78, ang, true);
  },
  bodyMark(ctx, at) {
    // faixa/corda na cintura e músculos
    const w1 = at(0.06, 13), w2 = at(0.06, -13);
    ctx.strokeStyle = '#d8cfb4'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w1[0], w1[1]); ctx.lineTo(w2[0], w2[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.4;
    const m1 = at(0.78, 13), m2 = at(0.62, 2), m3 = at(0.78, -8);
    ctx.beginPath(); ctx.moveTo(m1[0], m1[1]); ctx.quadraticCurveTo(m2[0], m2[1], m3[0], m3[1]); ctx.stroke();
  },
};

// ---------- invocações desenhadas ----------
function drawRika(ctx, x, y, facing, s, t, alpha = 1, reach = 0) {
  // Rika: maldição gigante de Yuta, surgindo atrás dele
  ctx.save();
  ctx.translate(x, y); ctx.scale(facing * s, s);
  ctx.globalAlpha = alpha;
  const bob = Math.sin(t * 0.08) * 4;
  // corpo
  ctx.fillStyle = '#cfc6dc'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -150 + bob, 55, 80, 0.15, 0, TAU); ctx.fill(); ctx.stroke();
  // "cabelo"/espinhos
  ctx.fillStyle = '#2a2034';
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const a = -Math.PI * 0.95 + i * Math.PI * 0.9 / 10; const rr = i % 2 ? 62 : 88; ctx.lineTo(Math.cos(a) * rr + 10, -250 + bob + Math.sin(a) * rr * 0.75); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // cabeça
  ctx.fillStyle = '#ddd5e8';
  ctx.beginPath(); ctx.ellipse(10, -255 + bob, 46, 40, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // olho
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(28, -268 + bob, 12, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff5ab4'; ctx.beginPath(); ctx.arc(31, -268 + bob, 5.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(32, -268 + bob, 2.5, 0, TAU); ctx.fill();
  // sorriso enorme
  ctx.fillStyle = '#2a0a1a';
  ctx.beginPath(); ctx.moveTo(-18, -245 + bob); ctx.quadraticCurveTo(15, -215 + bob, 52, -248 + bob); ctx.quadraticCurveTo(15, -232 + bob, -18, -245 + bob); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f6efe0';
  for (let i = 0; i < 9; i++) { const tx = -12 + i * 7.4, ty = -244 + bob + Math.sin(i / 8 * Math.PI) * 9; ctx.beginPath(); ctx.moveTo(tx - 3, ty); ctx.lineTo(tx, ty + 6); ctx.lineTo(tx + 3, ty); ctx.fill(); }
  // anel no pescoço
  ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(5, -215 + bob, 30, 8, 0, 0, TAU); ctx.stroke();
  // braço gigante
  const ex = 40 + reach * 170, ey = -170 + bob + reach * 50;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -190 + bob); ctx.quadraticCurveTo(70 + reach * 60, -230 + bob, ex, ey); ctx.stroke();
  ctx.strokeStyle = '#cfc6dc'; ctx.lineWidth = 25;
  ctx.beginPath(); ctx.moveTo(30, -190 + bob); ctx.quadraticCurveTo(70 + reach * 60, -230 + bob, ex, ey); ctx.stroke();
  // garras
  ctx.fillStyle = '#2a2034'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const a = -0.7 + i * 0.45;
    ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * 10, ey + Math.sin(a) * 10); ctx.lineTo(ex + Math.cos(a) * 42, ey + Math.sin(a) * 42); ctx.lineTo(ex + Math.cos(a + 0.25) * 12, ey + Math.sin(a + 0.25) * 12); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function drawJudgeman(ctx, x, y, s, t, alpha = 1) {
  // Juiz (shikigami do Higuruma)
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alpha;
  const bob = Math.sin(t * 0.06) * 3;
  ctx.fillStyle = '#16121c'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-50, -140 + bob, 0, -175 + bob); ctx.quadraticCurveTo(50, -140 + bob, 60, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  // capuz
  ctx.fillStyle = '#231c2c';
  ctx.beginPath(); ctx.ellipse(0, -190 + bob, 34, 38, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // máscara
  ctx.fillStyle = '#e9e2cf';
  ctx.beginPath(); ctx.ellipse(0, -186 + bob, 22, 27, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111';
  ctx.fillRect(-11, -198 + bob, 6, 14); ctx.fillRect(5, -198 + bob, 6, 14);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-8, -170 + bob); ctx.lineTo(8, -170 + bob); ctx.stroke();
  // balança
  ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, -120 + bob); ctx.lineTo(0, -80 + bob); ctx.moveTo(-40, -115 + bob); ctx.lineTo(40, -115 + bob); ctx.stroke();
  const tilt = Math.sin(t * 0.05) * 6;
  for (const sx of [-40, 40]) {
    const yy = -95 + bob + (sx < 0 ? tilt : -tilt);
    ctx.beginPath(); ctx.moveTo(sx, -115 + bob); ctx.lineTo(sx - 10, yy); ctx.moveTo(sx, -115 + bob); ctx.lineTo(sx + 10, yy); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx, yy, 12, 4, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.restore();
}
function drawGiantHand(ctx, x, y, ang, s, col = '#ddd6e0') {
  // mão gigante (domínio do Mahito)
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 40, 0, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const fx = -24 + i * 16, L = [48, 58, 54, 44][i];
    ctx.beginPath(); ctx.ellipse(fx, -30 - L / 2, 7, L / 2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(38, 6, 9, 24, -0.9, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#5a4a60'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-20, 5); ctx.quadraticCurveTo(0, 15, 22, 0); ctx.stroke();
  ctx.restore();
}

// ---------- projéteis novos ----------
PROJ.speech = {
  // Fala Amaldiçoada (Yuta copia a técnica do Inumaki)
  w: 80, h: 170, life: 26, damage: 30, hits: 1, hitstun: 62, blockstun: 10, kb: 1, power: 1, spark: '#d2b8ff', priority: 1, unblockable: true,
  init(p) { p.vx = 12 * p.facing; },
  update(p, w) { if (p.t % 3 === 0) w.fx.add({ type: 'crescent', x: p.x, y: p.y, r: 50 + p.t * 1.5, a: p.facing > 0 ? 0 : Math.PI, color: 'rgba(210,184,255,0.8)', w: 4, life: 10, add: true }); },
  draw(ctx, p) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(210,184,255,${0.7 - i * 0.2})`; ctx.lineWidth = 5 - i;
      ctx.beginPath(); ctx.arc(p.x - p.facing * (20 + i * 22), p.y, 45 + i * 18, p.facing > 0 ? -0.9 : Math.PI - 0.9, p.facing > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke();
    }
    ctx.font = "900 34px 'Noto Serif JP', serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(240,225,255,0.9)'; ctx.fillText('止', p.x, p.y);
    ctx.restore();
  },
  onHit(p, t, w) { w.fx.add({ type: 'text', x: t.x, y: t.y - 210, text: 'NÃO SE MEXA!', size: 26, color: '#d2b8ff', life: 50, vy: -0.5 }); },
};
const TRANSFIG_LOOK = {
  scale: 0.85, skin: '#c9bcc8', hair: '#3a2c3c', top: '#b9aab8', pants: '#5a4a5a', shoes: '#2a2230', eye: '#fff', outfit: 'bare', hairPoly: [],
  face(ctx, r) {
    ctx.fillStyle = '#2a0a1a'; ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.35, r * 0.35, r * 0.45, 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.2, -r * 0.3, 3, 0, TAU); ctx.arc(r * 0.7, -r * 0.5, 2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a2a3a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.6); ctx.lineTo(r * 0.3, r * 0.9); ctx.stroke();
  },
};
PROJ.transfig = {
  // humano transfigurado correndo até o alvo
  w: 50, h: 110, life: 110, damage: 65, hits: 1, hitstun: 22, blockstun: 12, kb: 7, launch: -5, power: 1.2, spark: '#7ad0c8', priority: 1,
  init(p) { p.vx = 6.5 * p.facing; p.y = GROUND - 55; },
  update(p, w) { if (w.frame % 5 === 0) w.fx.add({ type: 'smoke', x: p.x - p.facing * 15, y: GROUND - 6, vx: -p.facing, vy: -0.5, r: 5, color: '#4a6a6a', alpha: 0.4, life: 18, layer: 'back' }); },
  draw(ctx, p) {
    const ph = p.t * 0.45;
    const pose = makePose(BASE_POSES.stance, { torso: 0.6, head: -0.4, fa1: 1.6 + Math.sin(ph) * 0.4, fa2: 0.6, ba1: 1.2 - Math.sin(ph) * 0.4, ba2: 0.7, fl1: 0.4 + Math.sin(ph) * 0.7, fl2: -0.6, bl1: -0.4 - Math.sin(ph) * 0.7, bl2: -0.3, by: Math.abs(Math.sin(ph)) * -3 });
    drawFighterBody(ctx, TRANSFIG_LOOK, pose, p.x, GROUND, p.facing, DRAW_SCALE, { t: p.t });
  },
  onEnd(p, w) { for (let i = 0; i < 10; i++) w.fx.add({ type: 'dot', x: p.x + rand(-15, 15), y: p.y + rand(-40, 40), vx: rand(-3, 3), vy: rand(-4, 0), g: 0.3, r: rand(2, 5), color: '#8a7a8a', life: 26 }); },
};
PROJ.spikes = {
  // Polimorfismo da Alma: espinhos que brotam do chão embaixo do inimigo
  w: 0, h: 0, life: 40, damage: 90, hits: 1, hitstun: 28, blockstun: 14, kb: 4, launch: -11, knockdown: true, power: 1.7, spark: '#7ad0c8', priority: 3, level: 'low',
  init(p) { p.y = GROUND - 60; },
  update(p, w) {
    if (p.t < 18 && p.t % 3 === 0) w.fx.add({ type: 'dot', x: p.x + rand(-30, 30), y: GROUND - 2, vy: -rand(0.5, 1.5), r: rand(2, 4), color: '#7ad0c8', alpha: 0.8, life: 14, add: true });
    if (p.t === 18) { p.w = 70; p.h = 120; SFX.play('slash'); w.shake(8); w.fx.dust(p.x, GROUND, 10); }
    if (p.t === 26) { p.w = 0; p.h = 0; }
  },
  draw(ctx, p) {
    ctx.save();
    if (p.t < 18) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(122,208,200,${0.15 + p.t / 18 * 0.35})`;
      ctx.beginPath(); ctx.ellipse(p.x, GROUND + 2, 45, 8, 0, 0, TAU); ctx.fill();
    } else {
      const k = p.t < 22 ? (p.t - 18) / 4 : Math.max(0, 1 - (p.t - 30) / 10);
      ctx.fillStyle = '#d9d2dc'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        const x = p.x - 36 + i * 18, h = [80, 120, 140, 110, 70][i] * k;
        ctx.beginPath(); ctx.moveTo(x - 8, GROUND); ctx.quadraticCurveTo(x - 2, GROUND - h * 0.6, x + (i - 2) * 6, GROUND - h); ctx.quadraticCurveTo(x + 4, GROUND - h * 0.5, x + 8, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  },
};

// ---------- poses de super ----------
Object.assign(SUPER_POSES, {
  yutaSign: { torso: 0.05, head: 0.0, fa1: 1.4, fa2: 1.6, ba1: 1.35, ba2: 1.55, fl1: 0.3, fl2: -0.3, bl1: -0.3, bl2: 0.05 },
  mahitoSign: { torso: 0.0, head: 0.1, fa1: 1.25, fa2: 1.4, ba1: 1.3, ba2: 1.3, fl1: 0.3, fl2: -0.3, bl1: -0.3, bl2: 0.05 },
  higurumaSign: { torso: 0.05, head: -0.05, fa1: 2.2, fa2: 0.9, ba1: 0.2, ba2: 0.6, fl1: 0.25, fl2: -0.2, bl1: -0.25, bl2: 0.05 },
  mahoragaSign: { torso: 0.1, head: -0.25, fa1: 1.2, fa2: 0.4, ba1: 0.6, ba2: 1.9, fl1: 0.55, fl2: -0.7, bl1: -0.5, bl2: 0.0 },
  touch: { torso: 0.45, head: -0.1, fa1: 1.55, fa2: 0.0, ba1: -0.2, ba2: 0.8, fl1: 0.7, fl2: -0.8, bl1: -0.5, bl2: 0.1 },
});

// ---------- fundos de domínio ----------
function paintLove(ctx) {
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#12051e'); g.addColorStop(0.5, '#4a0f3a'); g.addColorStop(0.8, '#a8326a'); g.addColorStop(1, '#2a0a20');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // eclipse
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  g = ctx.createRadialGradient(480, 170, 60, 480, 170, 200);
  g.addColorStop(0, 'rgba(255,120,200,0.9)'); g.addColorStop(0.4, 'rgba(255,80,160,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(480, 170, 200, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#0a0310'; ctx.beginPath(); ctx.arc(480, 170, 70, 0, TAU); ctx.fill();
  // montanhas
  const r = seeded(77);
  ctx.fillStyle = '#1a0618';
  ctx.beginPath(); ctx.moveTo(0, GROUND - 60);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, GROUND - 60 - r() * 90);
  ctx.lineTo(W, GROUND); ctx.lineTo(0, GROUND); ctx.fill();
  // chão
  g = ctx.createLinearGradient(0, GROUND - 20, 0, H);
  g.addColorStop(0, '#2a0a22'); g.addColorStop(1, '#0a0208');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND - 20, W, H);
  // incontáveis katanas cravadas
  for (let i = 0; i < 70; i++) {
    const far = r();
    const x = r() * W, y = GROUND - 20 + far * 70, L = 40 + far * 60, a = (r() - 0.5) * 0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.strokeStyle = `rgba(230,220,240,${0.35 + far * 0.6})`; ctx.lineWidth = 1 + far * 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -L); ctx.stroke();
    ctx.strokeStyle = `rgba(30,10,30,${0.5 + far * 0.5})`; ctx.lineWidth = 2 + far * 3;
    ctx.beginPath(); ctx.moveTo(0, -L); ctx.lineTo(0, -L - 10 - far * 10); ctx.stroke();
    ctx.strokeStyle = `rgba(217,180,74,${0.4 + far * 0.6})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-4 - far * 3, -L); ctx.lineTo(4 + far * 3, -L); ctx.stroke();
    ctx.restore();
  }
}
function paintCourt(ctx) {
  let g = ctx.createRadialGradient(480, 200, 40, 480, 260, 650);
  g.addColorStop(0, '#2a2418'); g.addColorStop(0.5, '#0f0c08'); g.addColorStop(1, '#000');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // painéis de madeira
  ctx.fillStyle = '#2a1a0e';
  ctx.fillRect(120, 150, 720, 250);
  ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 3;
  for (let x = 120; x <= 840; x += 90) { ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, 400); ctx.stroke(); }
  // bancada do juiz
  ctx.fillStyle = '#4a2a14'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
  ctx.fillRect(330, 250, 300, 150); ctx.strokeRect(330, 250, 300, 150);
  ctx.fillStyle = '#5e3820'; ctx.fillRect(320, 240, 320, 18); ctx.strokeRect(320, 240, 320, 18);
  ctx.fillStyle = '#d9b44a'; ctx.beginPath(); ctx.arc(480, 320, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a2a14'; ctx.font = "900 26px 'Noto Serif JP', serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('法', 480, 321);
  // mesas laterais
  ctx.fillStyle = '#3a2210';
  ctx.fillRect(60, 360, 200, 60); ctx.strokeRect(60, 360, 200, 60);
  ctx.fillRect(700, 360, 200, 60); ctx.strokeRect(700, 360, 200, 60);
  // grade
  ctx.strokeStyle = '#5e3820'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(W, 430); ctx.stroke();
  for (let x = 10; x < W; x += 30) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(x, GROUND); ctx.stroke(); }
  // chão
  g = ctx.createLinearGradient(0, GROUND, 0, H);
  g.addColorStop(0, '#3a2412'); g.addColorStop(1, '#0a0604');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND, W, H - GROUND);
  // holofote
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,220,140,0.18)'); g.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(430, 0); ctx.lineTo(530, 0); ctx.lineTo(720, H); ctx.lineTo(240, H); ctx.fill();
  ctx.restore();
}
function paintSoul(ctx) {
  let g = ctx.createRadialGradient(480, 260, 30, 480, 260, 600);
  g.addColorStop(0, '#1e3a3c'); g.addColorStop(0.5, '#0c1a1e'); g.addColorStop(1, '#030608');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = seeded(13);
  // paredes de mãos
  for (let i = 0; i < 26; i++) {
    const t = i / 26, a = Math.PI + t * Math.PI;
    const x = 480 + Math.cos(a) * 520, y = 330 + Math.sin(a) * 380;
    drawGiantHand(ctx, x, y, a + Math.PI / 2 + (r() - 0.5) * 0.4, 1.1 + r() * 0.7, `rgb(${150 + r() * 40},${150 + r() * 30},${165 + r() * 30})`);
  }
  for (let i = 0; i < 12; i++) drawGiantHand(ctx, r() * W, r() * 200, r() * TAU, 0.6 + r() * 0.4, 'rgba(120,130,140,0.6)');
  // chão de carne
  g = ctx.createLinearGradient(0, GROUND - 20, 0, H);
  g.addColorStop(0, '#2a3a3c'); g.addColorStop(1, '#060a0c');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND - 6, W, H);
  ctx.strokeStyle = 'rgba(122,208,200,0.25)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(r() * W, GROUND + r() * 60); ctx.quadraticCurveTo(r() * W, GROUND + r() * 60, r() * W, GROUND + r() * 60); ctx.stroke(); }
}

// ---------- supers ----------
Object.assign(SUPERS, {
  authenticLove: {
    type: 'domain', label: 'EXPANSÃO DE DOMÍNIO', name: 'AMOR MÚTUO AUTÊNTICO', kanji: '真贋相愛', color: '#ff7ad8', signPose: 'yutaSign', duration: 235,
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (mt < 195 && mt % 13 === 6) {
        // katana voando até o alvo
        const sx = rand(60, W - 60), sy = rand(60, 260);
        const tx = o.x + rand(-20, 20), ty = o.y - rand(50, 150);
        SFX.play('whoosh');
        w.fx.add({ type: 'custom', x: sx, y: sy, life: 10, sx, sy, tx, ty, draw: (ctx, p, k) => {
          const x = lerp(p.sx, p.tx, k), y = lerp(p.sy, p.ty, k), a = Math.atan2(p.ty - p.sy, p.tx - p.sx);
          ctx.strokeStyle = 'rgba(255,150,220,0.5)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 60, y - Math.sin(a) * 60); ctx.lineTo(x, y); ctx.stroke();
          weaponDraw(ctx, 'katana', [x - Math.cos(a) * 70, y - Math.sin(a) * 70], Math.PI / 2 - a, 0);
        } });
        w.schedule(10, () => {
          if (o.state === 'ko') return;
          w.applyRawHit(f, o, { damage: 14, keepState: true, power: 0.8, spark: '#ff7ad8', x: tx, y: ty, sfx: 'slash' });
        });
      }
      if (mt === 196) { f.superPose = SUPER_POSES.windup; SFX.play('howl'); w.announce(f, 'RIKA!', '里香', '#ff7ad8', true); }
      if (mt === 212) {
        f.superPose = SUPER_POSES.slashDown;
        w.applyRawHit(f, o, { damage: 95, hitstun: 30, kb: 12, launch: -11, power: 2.2, spark: '#ff7ad8' });
        w.fx.explosion(o.x, o.y - 100, '#ff7ad8', 1.1);
        w.flashScreen('#ffffff', 0.7);
      }
    },
    drawBg(ctx, s, t) {
      ctx.drawImage(cachedBg('love', paintLove), 0, 0);
      // Rika surge atrás do Yuta
      const mt = s.mt;
      const a = s.phase === 'outro' ? 1 - s.ot / T_OUT : Math.min(1, Math.max(0, (mt - 20) / 30));
      const reach = mt > 196 ? Math.min(1, (mt - 196) / 14) : 0;
      if (a > 0) drawRika(ctx, s.f.x - s.f.facing * 70, GROUND + 10, s.f.facing, 1.05, t, a * 0.95, reach);
    },
  },

  selfEmbodiment: {
    type: 'domain', label: 'EXPANSÃO DE DOMÍNIO', name: 'AUTOENCARNAÇÃO DA PERFEIÇÃO', kanji: '自閉円頓裹', color: '#7ad0c8', signPose: 'mahitoSign', duration: 235,
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (mt < 190 && mt % 16 === 8) {
        // mão gigante golpeia
        const side = choice([-1, 1]);
        const sx = o.x + side * 200, sy = rand(40, 200);
        SFX.play('heavyWhoosh');
        w.fx.add({ type: 'custom', x: sx, y: sy, life: 14, side, ox: o.x, oy: o.y - 110, draw: (ctx, p, k) => {
          const kk = Math.min(1, k * 1.8);
          const x = lerp(p.x, p.ox - p.side * 30, kk), y = lerp(p.y, p.oy, kk);
          ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
          drawGiantHand(ctx, x, y, -p.side * Math.PI / 2, 1.3);
        } });
        w.schedule(8, () => {
          if (o.state === 'ko') return;
          w.applyRawHit(f, o, { damage: 18, keepState: true, power: 1, spark: '#7ad0c8', flashColor: '#7ad0c8' });
        });
      }
      if (mt === 196) {
        w.afterimage(f, '#7ad0c8', 0.6);
        f.x = clamp(o.x - f.facing * 62, STAGE_L, STAGE_R); f.superPose = SUPER_POSES.touch;
        SFX.play('blue');
      }
      if (mt === 206) {
        w.announce(f, 'TRANSFIGURAÇÃO INERTE', '無為転変', '#7ad0c8', true);
        w.applyRawHit(f, o, { damage: 90, hitstun: 30, kb: 9, launch: -11, power: 2.2, spark: '#7ad0c8' });
        for (let i = 0; i < 24; i++) w.fx.add({ type: 'dot', x: o.x, y: o.y - 100, vx: rand(-7, 7), vy: rand(-8, 2), g: 0.3, r: rand(3, 6), color: choice(['#7ad0c8', '#ddd6e0', '#5f8299']), life: 34 });
        w.flashScreen('#7ad0c8', 0.6);
      }
    },
    drawBg(ctx, s, t) {
      ctx.drawImage(cachedBg('soul', paintSoul), 0, 0);
      // a alma do alvo à mostra
      const o = s.o;
      if (o.state === 'domainStun') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(o.x, o.y - 100, 0, o.x, o.y - 100, 90);
        g.addColorStop(0, `rgba(122,208,200,${0.4 + Math.sin(t * 0.2) * 0.15})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y - 100, 90, 0, TAU); ctx.fill();
        ctx.restore();
      }
    },
  },

  deadlyJudgment: {
    type: 'domain', label: 'EXPANSÃO DE DOMÍNIO', name: 'JULGAMENTO MORTAL', kanji: '誅伏賜死', color: '#ffd23a', signPose: 'higurumaSign', duration: 235,
    begin(s) { s.data.stamp = -1; },
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (mt === 20) { SFX.play('gong'); w.announce(f, 'O JULGAMENTO COMEÇOU', '審判', '#ffd23a'); }
      if (mt === 55 || mt === 70) {
        // golpes de martelo
        w.afterimage(f, '#ffd23a', 0.5);
        f.x = clamp(o.x - f.facing * 75, STAGE_L, STAGE_R); f.superPose = mt === 55 ? SUPER_POSES.slashUp : SUPER_POSES.slashDown;
        w.applyRawHit(f, o, { damage: 22, keepState: true, power: 1.2, spark: '#ffd23a' });
      }
      if (mt === 100) { s.data.stamp = mt; SFX.play('gong'); w.shake(12); }
      if (mt === 128) {
        // confisco da técnica amaldiçoada
        for (const x of [o, ...s.extras]) { x.sealT = 600; x.ce = 0; }
        SFX.play('chain');
        w.fx.add({ type: 'text', x: o.x, y: o.y - 230, text: 'TÉCNICA CONFISCADA!', size: 30, color: '#ffd23a', life: 70, vy: -0.4 });
        w.flashScreen('#ffd23a', 0.4);
      }
      if (mt === 160) { f.weaponOverride = 'execsword'; f.superPose = SUPER_POSES.windup; SFX.play('domain'); }
      if (mt === 186) { w.afterimage(f, '#ffd23a', 0.6); f.x = clamp(o.x - f.facing * 80, STAGE_L, STAGE_R); f.superPose = SUPER_POSES.slashDown; SFX.play('slash'); }
      if (mt === 190) {
        w.announce(f, 'PENA DE MORTE', '死刑', '#ffd23a', true);
        w.fx.add({ type: 'slash', x: o.x, y: o.y - 100, a: 1.1, len: 520, w: 16, color: '#ffffff', edge: '#ffd23a', life: 26, add: true });
        w.applyRawHit(f, o, { damage: 150, hitstun: 30, kb: 10, launch: -11, power: 2.6, spark: '#ffd23a' });
        w.flashScreen('#ffffff', 0.8); w.shake(20);
      }
    },
    drawBg(ctx, s, t) {
      ctx.drawImage(cachedBg('court', paintCourt), 0, 0);
      const a = s.phase === 'outro' ? 1 - s.ot / T_OUT : Math.min(1, s.mt / 25);
      drawJudgeman(ctx, 480, 305, 0.82, t, a);
    },
    drawFront(ctx, s, t) {
      if (s.phase !== 'main' || s.data.stamp < 0) return;
      const k = s.mt - s.data.stamp;
      if (k > 75) return;
      // veredito
      ctx.save();
      ctx.globalAlpha = k > 60 ? (75 - k) / 15 : 1;
      ctx.translate(W / 2, 150);
      ctx.fillStyle = 'rgba(240,228,200,0.95)'; ctx.strokeStyle = '#4a2a14'; ctx.lineWidth = 3;
      ctx.fillRect(-170, -50, 340, 100); ctx.strokeRect(-170, -50, 340, 100);
      ctx.fillStyle = '#4a2a14'; ctx.textAlign = 'center';
      ctx.font = "700 20px 'Rajdhani', sans-serif"; ctx.fillText('VEREDITO DO TRIBUNAL', 0, -20);
      const sc = k < 8 ? lerp(3, 1, easeOut(k / 8)) : 1;
      ctx.save(); ctx.rotate(-0.12); ctx.scale(sc, sc);
      ctx.strokeStyle = '#c4122a'; ctx.lineWidth = 4; ctx.strokeRect(-105, -6, 210, 46);
      ctx.fillStyle = '#c4122a'; ctx.font = "44px 'Bebas Neue', Impact, sans-serif"; ctx.fillText('CULPADO', 0, 33);
      ctx.restore();
      ctx.restore();
    },
  },

  divineExtermination: {
    type: 'rush', label: 'GENERAL DIVINO', name: 'EXTERMÍNIO DIVINO', kanji: '八握剣異戒神将魔虚羅', color: '#ffe9a0', signPose: 'mahoragaSign', duration: 160,
    activate(s) { s.f.wheelSpin = 80; SFX.play('gong'); },
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (!s.rushDash(26)) return;
      const k = mt - s.data.t0;
      const hits = [4, 15, 26, 37, 48];
      if (hits.includes(k)) {
        const i = hits.indexOf(k);
        w.afterimage(f, '#ffe9a0', 0.5);
        const side = i % 2 ? -1 : 1;
        f.x = clamp(o.x - side * 75, STAGE_L, STAGE_R); f.facing = side;
        f.superPose = i % 2 ? SUPER_POSES.slashUp : SUPER_POSES.slashDown;
        const hx = o.x + rand(-15, 15), hy = o.y - rand(60, 150);
        w.fx.add({ type: 'slash', x: hx, y: hy, a: rand(-0.9, 0.9), len: 240, w: 7, color: '#fff', edge: '#ffd86a', life: 14, add: true });
        w.applyRawHit(f, o, { damage: 26, keepState: true, power: 1.3, spark: '#ffe9a0', x: hx, y: hy, sfx: 'slash' });
      }
      if (k === 60) {
        // a roda gira: adaptação concluída
        f.wheelSpin = 50; f.superPose = SUPER_POSES.mahoragaSign; f.facing = o.x >= f.x ? 1 : -1;
        const heal = Math.min(100, f.maxHp - f.hp); f.hp += heal;
        if (heal > 0) w.fx.add({ type: 'text', x: f.x, y: f.y - 240, text: '+' + heal + ' VIDA', size: 22, color: '#9aff9a', life: 50, vy: -0.6 });
        w.announce(f, 'ADAPTAÇÃO', '適応', '#ffe9a0');
        SFX.play('gong');
        w.fx.add({ type: 'ring', x: f.x, y: f.y - 230, r0: 10, r1: 160, color: '#ffe9a0', w: 8, life: 26, add: true });
      }
      if (k === 84) { f.superPose = SUPER_POSES.windup; SFX.play('domain'); w.fx.add({ type: 'ring', x: f.x, y: f.y - 110, r0: 160, r1: 5, color: '#ffe9a0', w: 6, life: 20, add: true }); }
      if (k === 96) {
        f.superPose = SUPER_POSES.slashDown;
        w.fx.add({ type: 'slash', x: o.x, y: o.y - 110, a: 0.9, len: 620, w: 20, color: '#ffffff', edge: '#ffd86a', life: 30, add: true });
        w.fx.add({ type: 'slash', x: o.x, y: o.y - 110, a: -0.9 + Math.PI, len: 520, w: 12, color: '#ffffff', edge: '#ffd86a', life: 26, add: true });
        w.applyRawHit(f, o, { damage: 160, hitstun: 30, kb: 14, launch: -12, power: 2.6, spark: '#ffe9a0', sfx: 'explosion' });
        w.fx.explosion(o.x, o.y - 110, '#ffe9a0', 1.2);
        w.invertT = 8; w.hitstopT = 16; w.flashScreen('#ffffff', 0.8); w.shake(22);
        w.announce(f, 'EXTERMÍNIO', '魔虚羅', '#ffe9a0', true);
      }
      if (k === 124) s.ending = true;
    },
    drawBg(ctx, s, t) {
      if (s.phase !== 'main' && s.phase !== 'outro') return;
      const k = s.phase === 'outro' ? 1 - s.ot / T_OUT : Math.min(1, s.mt / 10);
      ctx.save();
      ctx.fillStyle = `rgba(14,12,6,${0.72 * k})`; ctx.fillRect(-20, -20, W + 40, H + 40);
      ctx.globalAlpha = k * 0.5;
      drawWheel(ctx, W / 2, 200, 120, t * 0.02, true);
      ctx.restore();
    },
  },
});

// ---------- YUTA ----------
defineChar({
  id: 'yuta', name: 'YUTA OKKOTSU', short: 'YUTA', title: 'Feiticeiro de Grau Especial', kanji: '乙骨憂太',
  color: '#ff7ad8', aura: '#d24aff', hp: 1000, speed: 4.6, jump: 16.5, power: 1.06, weapon: 'katana',
  stats: { Poder: 5, Velocidade: 4, Alcance: 4, Técnica: 5 },
  desc: 'Katana carregada de energia, a maldição Rika e técnicas copiadas como a Fala Amaldiçoada.',
  quotes: ['Rika... vamos juntos.', 'Eu não vou deixar você machucar mais ninguém.', 'Desculpa. Fui com tudo.'],
  poses: {
    stance: { torso: 0.15, head: -0.05, fa1: 1.05, fa2: 1.05, ba1: 0.85, ba2: 1.4, fl1: 0.45, fl2: -0.5, bl1: -0.4, bl2: 0.05 },
    victory: { torso: 0.0, head: 0.1, fa1: 0.25, fa2: 0.25, ba1: 0.2, ba2: 0.5, fl1: 0.2, fl2: -0.15, bl1: -0.2, bl2: 0.05 },
  },
  moves: {
    light1: { name: 'Corte Rápido', startup: 5, active: 3, recovery: 9, damage: 37, hitstun: 15, blockstun: 10, kb: 2.5,
      box: { x: 20, y: 85, w: 80, h: 45 }, eff: 'fh', sfx: 'slash', power: 0.8, trail: '#ff9ae0',
      windup: { fa1: 2.4, fa2: 0.6, torso: 0.0 }, strike: { fa1: 1.0, fa2: 0.1, torso: 0.35 },
      cancel: ['light2', 'medium', 'cMedium', 'sp1', 'sp2', 'super'] },
    light2: { name: 'Corte Ascendente', startup: 5, active: 3, recovery: 10, damage: 41, hitstun: 16, blockstun: 10, kb: 3,
      box: { x: 20, y: 80, w: 82, h: 60 }, eff: 'fh', sfx: 'slash', power: 0.85, trail: '#ff9ae0',
      windup: { fa1: 0.4, fa2: 0.3, torso: 0.3 }, strike: { fa1: 2.5, fa2: 0.2, torso: -0.1 },
      cancel: ['light3', 'medium', 'cMedium', 'sp1', 'sp2', 'super'] },
    sp1: { name: 'Corte Amaldiçoado', startup: 9, active: 5, recovery: 16, cost: 10, power: 1.3,
      damage: 75, hitstun: 24, blockstun: 14, kb: 7, box: { x: 10, y: 60, w: 110, h: 80 },
      vx: [11, 4, 0], eff: 'fh', trail: '#ff7ad8', handGlow: '#ff7ad8',
      windup: { fa1: 2.6, fa2: 0.4, torso: -0.1, ba1: 0.5, ba2: 1.2 }, strike: { fa1: 0.9, fa2: 0.05, torso: 0.55, fl1: 0.8, fl2: -0.9, bl1: -0.5, bl2: 0.1 },
      sfx: 'slash',
      onActive(f, w) { const h = f.jointWorld('fh'); w.fx.add({ type: 'crescent', x: h[0] + f.facing * 30, y: h[1] - 10, r: 60, a: f.facing > 0 ? 0 : Math.PI, color: 'rgba(255,122,216,0.9)', w: 8, life: 14, add: true }); },
      cancel: ['super'] },
    sp2: { name: 'Rika!', startup: 15, active: 8, recovery: 20, cost: 20, power: 1.9,
      damage: 110, hitstun: 26, blockstun: 16, kb: 12, launch: -8, knockdown: true, hitstop: 14,
      box: { x: 40, y: 30, w: 170, h: 150 }, eff: 'fh', sfx: 'howl',
      windup: { fa1: 0.6, fa2: 0.6, torso: -0.05, ba1: 1.2, ba2: 1.0 }, strike: { fa1: 1.4, fa2: 0.2, torso: 0.2, ba1: 1.5, ba2: 0.1 },
      drawFx(ctx, f, fr) {
        const end = 15 + 8 + 20;
        const a = fr < 8 ? fr / 8 : fr > end - 8 ? Math.max(0, (end - fr) / 8) : 1;
        const reach = fr < 15 ? 0 : fr < 21 ? (fr - 15) / 6 : fr < 30 ? 1 : Math.max(0, 1 - (fr - 30) / 10);
        drawRika(ctx, f.x - f.facing * 50, f.y + 8, f.facing, 0.75, fr, a * 0.95, reach);
      },
      cancel: ['super'] },
    sp2down: { name: 'Fala Amaldiçoada', startup: 12, active: 1, recovery: 22, cost: 25, power: 1, noHitbox: true,
      windup: { fa1: 0.4, fa2: 1.6, torso: -0.15, head: -0.2 }, strike: { fa1: 0.5, fa2: 1.4, torso: 0.15, head: 0.15 },
      sfx: 'electric',
      onStart(f, w) { w.announce(f, '"NÃO SE MEXA!"', '呪言', '#d2b8ff'); },
      onActive(f, w) { w.spawnProjectile(f, 'speech', { x: f.x + f.facing * 50, y: f.y - 100 * f.ls }); w.shake(6); } },
  },
  super: 'authenticLove',
});

// ---------- MAHITO ----------
defineChar({
  id: 'mahito', name: 'MAHITO', short: 'MAHITO', title: 'Maldição Especial', kanji: '真人',
  color: '#7ad0c8', aura: '#4aa8a0', hp: 1060, speed: 4.8, jump: 17, power: 1.12,
  stats: { Poder: 4, Velocidade: 5, Alcance: 4, Técnica: 5 },
  desc: 'Manipula a forma da alma. Transforma o corpo em lâminas e cria humanos transfigurados.',
  quotes: ['A alma vem antes do corpo.', 'Que divertido! Vamos de novo!', 'Eu sou a maldição que nasceu do ódio humano.'],
  poses: {
    stance: { torso: 0.05, head: 0.12, fa1: 0.3, fa2: 0.7, ba1: -0.1, ba2: 0.5, fl1: 0.3, fl2: -0.3, bl1: -0.3, bl2: 0.05 },
    victory: { torso: -0.15, head: -0.3, fa1: 2.7, fa2: 0.4, ba1: 2.6, ba2: 0.5, fl1: 0.2, fl2: -0.15, bl1: -0.2, bl2: 0.05 },
  },
  moves: {
    sp1: { name: 'Transfiguração: Lâmina', startup: 11, active: 6, recovery: 18, cost: 12, power: 1.3,
      damage: 90, hitstun: 24, blockstun: 14, kb: 8, box: { x: 30, y: 92, w: 165, h: 34 },
      weapon: 'soulblade', eff: 'fh', trail: '#7ad0c8',
      windup: { fa1: 0.2, fa2: 1.9, torso: -0.05 }, strike: { fa1: 1.58, fa2: 0, torso: 0.4, ba1: -0.4, ba2: 0.9, fl1: 0.75, fl2: -0.9 },
      sfx: 'slash', hitFx: 'pierce',
      cancel: ['super'] },
    sp2: { name: 'Humano Transfigurado', startup: 14, active: 1, recovery: 22, cost: 18, power: 1, noHitbox: true,
      windup: { fa1: 1.0, fa2: 1.4, ba1: 1.1, ba2: 1.3 }, strike: { fa1: 1.6, fa2: 0.1, torso: 0.2, ba1: 0.4, ba2: 1.0 },
      handGlow: '#7ad0c8', sfx: 'howl',
      onActive(f, w) { w.spawnProjectile(f, 'transfig', { x: f.x + f.facing * 50, y: f.y }); for (let i = 0; i < 10; i++) w.fx.add({ type: 'smoke', x: f.x + f.facing * 50 + rand(-20, 20), y: f.y - rand(10, 100), vy: -rand(0.5, 2), r: rand(5, 10), color: '#4a6a6a', alpha: 0.6, life: 22 }); },
      cancel: ['super'] },
    sp2down: { name: 'Polimorfismo da Alma', startup: 12, active: 1, recovery: 24, cost: 28, power: 1, noHitbox: true,
      windup: { fa1: 0.6, fa2: 1.6, torso: 0.2 }, strike: { fa1: 1.5, fa2: 0.3, torso: 0.7, head: 0.2, ba1: 1.2, ba2: 0.4 },
      handGlow: '#7ad0c8', sfx: 'heavyWhoosh',
      onActive(f, w) { const o = f.opp; w.spawnProjectile(f, 'spikes', { x: o && !o.hidden ? o.x : f.x + f.facing * 200, y: GROUND - 60 }); } },
  },
  super: 'selfEmbodiment',
});

// ---------- HIGURUMA ----------
defineChar({
  id: 'higuruma', name: 'HIROMI HIGURUMA', short: 'HIGURUMA', title: 'O Advogado', kanji: '日車寛見',
  color: '#ffd23a', aura: '#e0b84a', hp: 1010, speed: 4.4, jump: 16, power: 1.08, weapon: 'gavel',
  stats: { Poder: 4, Velocidade: 3, Alcance: 4, Técnica: 5 },
  desc: 'Ex-advogado. Usa o martelo da justiça e, no seu domínio, confisca a técnica do inimigo.',
  quotes: ['O tribunal está em sessão.', 'Culpado. Não há o que discutir.', 'A justiça não salva ninguém... mas eu sigo em frente.'],
  poses: {
    stance: { torso: 0.1, head: -0.05, fa1: 0.75, fa2: 1.0, ba1: 0.15, ba2: 0.5, fl1: 0.32, fl2: -0.32, bl1: -0.32, bl2: 0.05 },
    victory: { torso: 0.0, head: -0.1, fa1: 2.4, fa2: 0.6, ba1: 0.15, ba2: 0.5, fl1: 0.2, fl2: -0.15, bl1: -0.2, bl2: 0.05 },
  },
  moves: {
    sp1: { name: 'Martelada', startup: 12, active: 4, recovery: 18, cost: 10, power: 1.4, level: 'overhead',
      damage: 85, hitstun: 24, blockstun: 14, kb: 7, box: { x: 20, y: 20, w: 100, h: 130 }, weaponScale: 1.8,
      eff: 'fh', trail: '#ffd23a',
      windup: { fa1: 3.0, fa2: 0.6, torso: -0.2 }, strike: { fa1: 1.2, fa2: 0.1, torso: 0.5, head: 0.2 },
      sfx: 'heavyWhoosh',
      onActive(f, w) { w.shake(6); w.fx.dust(f.x + f.facing * 80, GROUND, 8, f.facing); },
      cancel: ['super'] },
    sp2: { name: 'Martelo Gigante', startup: 17, active: 6, recovery: 22, cost: 20, power: 1.9,
      damage: 112, hitstun: 26, blockstun: 16, kb: 13, launch: -8, knockdown: true, hitstop: 14,
      box: { x: 30, y: 30, w: 175, h: 120 }, weaponScale: 3.2, eff: 'fh', trail: '#ffd23a',
      windup: { fa1: -0.6, fa2: 0.8, torso: -0.3, ba1: 1.0, ba2: 1.2 }, strike: { fa1: 1.75, fa2: 0.05, torso: 0.45, fl1: 0.7, fl2: -0.8, bl1: -0.5, bl2: 0.1 },
      sfx: 'heavyWhoosh', hitSfx: 'explosion',
      cancel: ['super'] },
    sp2down: { name: 'Sentença: Confisco', startup: 16, active: 4, recovery: 22, cost: 35, power: 1.2,
      damage: 45, hitstun: 26, blockstun: 12, kb: 5, box: { x: 15, y: 60, w: 90, h: 90 },
      eff: 'fh', handGlow: '#ffd23a',
      windup: { fa1: 2.0, fa2: 0.8, torso: -0.05 }, strike: { fa1: 1.55, fa2: 0.0, torso: 0.3 },
      sfx: 'gong',
      drawFx(ctx, f, fr) { if (fr < 40) drawJudgeman(ctx, f.x - f.facing * 60, f.y, 0.6, fr, Math.min(1, fr / 8) * (fr > 32 ? (40 - fr) / 8 : 1)); },
      onHit(f, t, w) {
        t.sealT = 240; t.ce = Math.max(0, t.ce - 30);
        w.fx.add({ type: 'text', x: t.x, y: t.y - 220, text: 'CONFISCADO!', size: 26, color: '#ffd23a', life: 55, vy: -0.5 });
        SFX.play('chain');
      },
      cancel: ['super'] },
  },
  super: 'deadlyJudgment',
});

// ---------- MAHORAGA (personagem premium) ----------
defineChar({
  id: 'mahoraga', name: 'MAHORAGA', short: 'MAHORAGA', title: 'O General Divino', kanji: '魔虚羅',
  color: '#ffe9a0', aura: '#fff3c0', hp: 1180, speed: 4.0, jump: 15, power: 1.2, armor: true, adapt: true, wheel: true, weapon: 'exsword',
  premium: { price: 'R$ 19,90' },
  stats: { Poder: 5, Velocidade: 3, Alcance: 4, Técnica: 5 },
  desc: 'O shikigami mais forte das Dez Sombras. A roda gira e ele se ADAPTA: golpes repetidos causam cada vez menos dano nele.',
  quotes: ['...', '(a roda gira)', 'Adaptação concluída.'],
  poses: {
    stance: { torso: 0.18, head: -0.05, fa1: 0.75, fa2: 1.0, ba1: 0.35, ba2: 1.3, fl1: 0.48, fl2: -0.55, bl1: -0.42, bl2: 0.02 },
    victory: { torso: -0.05, head: -0.3, fa1: 2.6, fa2: 0.3, ba1: 0.4, ba2: 1.2, fl1: 0.3, fl2: -0.25, bl1: -0.3, bl2: 0.05 },
  },
  moves: {
    sp1: { name: 'Espada do Extermínio', startup: 12, active: 5, recovery: 19, cost: 15, power: 1.9, armor: true,
      damage: 118, hitstun: 26, blockstun: 16, kb: 10, launch: -6, knockdown: true, hitstop: 14,
      box: { x: 20, y: 50, w: 135, h: 100 }, eff: 'fh', trail: '#ffe9a0', sfx: 'slash',
      windup: { fa1: 2.8, fa2: 0.5, torso: -0.2, ba1: 0.5, ba2: 1.2 }, strike: { fa1: 0.9, fa2: 0.05, torso: 0.55, fl1: 0.8, fl2: -0.9, bl1: -0.5, bl2: 0.1 },
      onActive(f, w) {
        const h = f.jointWorld('fh');
        w.fx.add({ type: 'slash', x: h[0] + f.facing * 50, y: h[1] - 20, a: f.facing * 0.9, len: 220, w: 9, color: '#fff', edge: '#ffd86a', life: 14, add: true });
      },
      cancel: ['super'] },
    sp2: { name: 'Impacto do General', startup: 20, active: 4, recovery: 24, cost: 22, power: 1.8, armor: true,
      damage: 95, hitstun: 26, blockstun: 16, kb: 9, launch: -9, knockdown: true,
      box: { x: 15, y: 0, w: 95, h: 90 }, eff: 'fh', sfx: 'heavyWhoosh',
      windup: { fa1: 2.9, fa2: 0.2, ba1: 2.8, ba2: 0.2, torso: -0.3 }, strike: { fa1: 1.2, fa2: 0.1, ba1: 1.1, ba2: 0.1, torso: 0.75, head: 0.3 },
      onActive(f, w) { w.spawnProjectile(f, 'shock', { x: f.x + f.facing * 70, y: GROUND - 30 }); w.shake(14); SFX.play('explosion'); w.fx.dust(f.x + f.facing * 60, GROUND, 16, f.facing); },
      cancel: ['super'] },
    sp2down: { name: 'Giro da Roda', startup: 10, active: 30, recovery: 12, cost: 30, power: 1, noHitbox: true,
      windup: { torso: 0.0, head: -0.3, fa1: 1.0, fa2: 1.0, ba1: 0.8, ba2: 1.0 }, strike: { torso: -0.1, head: -0.45, fa1: 1.4, fa2: 0.6, ba1: 1.3, ba2: 0.6 },
      sfx: 'gong',
      onStart(f, w) { f.wheelSpin = 50; w.announce(f, 'ADAPTAÇÃO', '適応', '#ffe9a0'); },
      onFrame(f, w, fr) {
        if (fr >= 10 && fr < 40 && fr % 3 === 0) {
          const heal = Math.min(9, f.maxHp - f.hp); f.hp += heal;
          w.fx.add({ type: 'dot', x: f.x + rand(-30, 30), y: f.y - rand(20, 200), vy: -rand(1, 2.5), r: rand(3, 6), color: '#fff3c0', alpha: 0.8, life: 24, add: true });
        }
        if (fr === 10) w.fx.add({ type: 'ring', x: f.x, y: f.y - 230, r0: 10, r1: 120, color: '#ffe9a0', w: 6, life: 24, add: true });
      } },
  },
  super: 'divineExtermination',
});
