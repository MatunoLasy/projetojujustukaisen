// ===== Esqueleto procedural e desenho dos lutadores =====
const DIM = { torso: 44, neck: 5, head: 14, ua: 22, fa: 21, th: 27, sh: 27 };

// Resolve as posições das juntas (espaço local: x para frente, y para baixo, origem nos pés)
function solvePose(p) {
  const d = DIM;
  const leg = (a1, a2, off) => {
    const k = [off + Math.sin(a1) * d.th, Math.cos(a1) * d.th];
    const f = [k[0] + Math.sin(a1 + a2) * d.sh, k[1] + Math.cos(a1 + a2) * d.sh];
    return { k, f };
  };
  const fl = leg(p.fl1, p.fl2, 2), bl = leg(p.bl1, p.bl2, -3);
  const depth = Math.max(fl.f[1], bl.f[1], 10);
  const hip = [p.bx, -depth + p.by];
  const up = [Math.sin(p.torso), -Math.cos(p.torso)];
  const sh = [hip[0] + up[0] * d.torso, hip[1] + up[1] * d.torso];
  const neck = [sh[0] + up[0] * d.neck, sh[1] + up[1] * d.neck];
  const ha = p.torso + p.head;
  const head = [neck[0] + Math.sin(ha) * d.head * 0.95, neck[1] - Math.cos(ha) * d.head * 0.95];
  const arm = (a1, a2, off) => {
    const s = [sh[0] + off, sh[1] + 3];
    const e = [s[0] + Math.sin(a1) * d.ua, s[1] + Math.cos(a1) * d.ua];
    const h = [e[0] + Math.sin(a1 + a2) * d.fa, e[1] + Math.cos(a1 + a2) * d.fa];
    return { s, e, h };
  };
  const fa = arm(p.fa1, p.fa2, 2), ba = arm(p.ba1, p.ba2, -3);
  const pts = {
    hip, sh, neck, head, headAng: ha,
    fs: fa.s, fe: fa.e, fh: fa.h, bs: ba.s, be: ba.e, bh: ba.h,
    fhip: [hip[0] + 2, hip[1]], bhip: [hip[0] - 3, hip[1]],
    fk: [hip[0] + fl.k[0], hip[1] + fl.k[1]], ff: [hip[0] + fl.f[0], hip[1] + fl.f[1]],
    bk: [hip[0] + bl.k[0], hip[1] + bl.k[1]], bf: [hip[0] + bl.f[0], hip[1] + bl.f[1]],
    faAng: p.fa1 + p.fa2, baAng: p.ba1 + p.ba2, flAng: p.fl1 + p.fl2, blAng: p.bl1 + p.bl2,
    torsoAng: p.torso,
  };
  if (p.rot) {
    const c = Math.cos(p.rot), s = Math.sin(p.rot), py = -8;
    for (const k in pts) {
      const v = pts[k];
      if (Array.isArray(v)) { const x = v[0], y = v[1] - py; pts[k] = [x * c - y * s, x * s + y * c + py]; }
    }
    pts.headAng += p.rot; pts.torsoAng += p.rot;
    pts.faAng += p.rot; pts.baAng += p.rot; pts.flAng += p.rot; pts.blAng += p.rot;
  }
  return pts;
}

const OUTLINE = '#0b0910';

function limb(ctx, a, b, w, color, hi) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = w + 3.2;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  if (hi) {
    // sombreamento cel: faixa escura de um lado e brilho do outro
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * w * 0.28, ny = dx / L * w * 0.28;
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = w * 0.35;
    ctx.beginPath(); ctx.moveTo(a[0] - nx, a[1] - ny); ctx.lineTo(b[0] - nx, b[1] - ny); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = w * 0.22;
    ctx.beginPath(); ctx.moveTo(a[0] + nx, a[1] + ny); ctx.lineTo(b[0] + nx, b[1] + ny); ctx.stroke();
  }
}
function taper(ctx, a, b, w1, w2, color) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  ctx.fillStyle = color; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(a[0] + nx * w1, a[1] + ny * w1); ctx.lineTo(b[0] + nx * w2, b[1] + ny * w2);
  ctx.lineTo(b[0] - nx * w2, b[1] - ny * w2); ctx.lineTo(a[0] - nx * w1, a[1] - ny * w1);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
function circle(ctx, c, r, fill, stroke = OUTLINE, lw = 1.6) {
  ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, TAU);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function poly(ctx, pts, s, fill, stroke = OUTLINE, lw = 1.4) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0] * s, p[1] * s) : ctx.moveTo(p[0] * s, p[1] * s)));
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

// Gera cabelo espetado procedural (pontos em unidades do raio da cabeça)
function spikyHair(seed, n, a0, a1, rin, rmin, rmax, front, sweep = 0) {
  const r = seeded(seed);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = lerp(a0, a1, t);
    const ao = (a0 + a1) / 2;
    const tip = lerp(rmin, rmax, r());
    pts.push([Math.cos(a - 0.12) * rin, Math.sin(a - 0.12) * rin]);
    const bend = (a - ao) * 0.25;
    pts.push([Math.cos(a + bend) * tip + sweep * (tip - rin), Math.sin(a + bend) * tip]);
  }
  return pts.concat(front);
}

// armas extras registradas por outros arquivos (personagens novos)
const WEAPON_EXTRA = {};

function weaponDraw(ctx, kind, h, ang, t, scale = 1) {
  // ang: ângulo do antebraço (0 = para baixo)
  ctx.save();
  ctx.translate(h[0], h[1]);
  ctx.rotate(-ang + Math.PI / 2);
  if (scale !== 1) ctx.scale(scale, scale);
  if (WEAPON_EXTRA[kind]) { WEAPON_EXTRA[kind](ctx, t); ctx.restore(); return; }
  if (kind === 'spear') {
    // Lança Invertida do Céu (adaga de dois gumes)
    ctx.fillStyle = '#2a2530'; ctx.fillRect(-4, -2.5, 12, 5);
    ctx.fillStyle = '#c9a74a'; ctx.fillRect(7, -6, 3, 12);
    const g = ctx.createLinearGradient(10, 0, 48, 0);
    g.addColorStop(0, '#d8dde8'); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(40, -3); ctx.lineTo(50, 0); ctx.lineTo(40, 3); ctx.lineTo(10, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a8fa0'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(44, 0); ctx.stroke();
    // corrente
    ctx.strokeStyle = '#9a9aa8'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(-6 - i * 5, Math.sin(i + t * 0.2) * 3 + i * 2, 3, 2, 0, 0, TAU); ctx.stroke(); }
  } else if (kind === 'katana') {
    ctx.fillStyle = '#222'; ctx.fillRect(-8, -2.5, 16, 5);
    ctx.fillStyle = '#c9a74a'; ctx.fillRect(7, -5, 3, 10);
    ctx.fillStyle = '#eef2f8'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(10, -2.5); ctx.quadraticCurveTo(60, -6, 95, -2); ctx.lineTo(98, 1); ctx.quadraticCurveTo(60, -1, 10, 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (kind === 'cloud') {
    // Nuvem Brincalhona: bastão de três seções girando
    const spin = t * 0.6;
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const seg = (x1, y1, x2, y2) => {
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = '#b3242f'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = '#e0c25a'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x2 - (x2 - x1) * 0.1, y2 - (y2 - y1) * 0.1); ctx.lineTo(x2, y2); ctx.stroke();
    };
    seg(-14, 0, 22, 0);
    const a1 = spin, a2 = -spin * 1.3;
    const p1 = [22 + Math.cos(a1) * 34, Math.sin(a1) * 34];
    seg(22, 0, p1[0], p1[1]);
    seg(-14, 0, -14 + Math.cos(a2 + Math.PI) * 34, Math.sin(a2 + Math.PI) * 34);
  }
  ctx.restore();
}

// opts: { alpha, tint, eyesOpen, weapon, t, silhouette }
function drawFighterBody(ctx, look, pose, x, y, facing, scale, opts = {}) {
  const P = solvePose(pose);
  const t = opts.t || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale * look.scale, scale * look.scale);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

  const sil = opts.silhouette; // cor sólida (afterimage)
  const C = (c) => (sil || c);
  const kim = look.outfit === 'kimono';
  const shirt = look.outfit === 'shirt' || look.outfit === 'bare';

  const armW = shirt ? 11 : 10, foreW = shirt ? 9.5 : 9;
  const legW = look.wideLegs ? 14.5 : 12, shinW = look.wideLegs ? 13.5 : 10.5;
  const topBack = C(shade(look.top, -0.35)), topCol = C(look.top);
  const pantsBack = C(shade(look.pants, -0.3)), pantsCol = C(look.pants);
  const skin = C(look.skin), skinBack = C(shade(look.skin, -0.2));

  // capuz do Itadori (atrás do pescoço)
  if (look.hood && !sil) {
    ctx.fillStyle = look.hood; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(P.neck[0] - 6, P.neck[1] + 4, 10, 7, P.torsoAng - 0.6, 0, TAU); ctx.fill(); ctx.stroke();
  }

  // ---- braço de trás
  const sleeveBack = shirt ? skinBack : topBack;
  if (kim) { limb(ctx, P.bs, P.be, 13, sleeveBack); limb(ctx, P.be, P.bh, 13.5, sleeveBack); }
  else { limb(ctx, P.bs, P.be, armW, sleeveBack); limb(ctx, P.be, P.bh, foreW, shirt ? skinBack : topBack); }
  circle(ctx, P.bh, 4.8, skinBack);
  if (opts.weaponBack) weaponDraw(ctx, opts.weaponBack, P.bh, P.baAng, t);

  // ---- perna de trás
  limb(ctx, P.bhip, P.bk, legW, pantsBack);
  limb(ctx, P.bk, P.bf, shinW, pantsBack);
  drawShoe(ctx, P.bf, P.blAng, C(shade(look.shoes, -0.3)));

  // ---- tronco
  drawTorso(ctx, look, P, C, sil);

  // ---- perna da frente
  limb(ctx, P.fhip, P.fk, legW, pantsCol, !sil);
  limb(ctx, P.fk, P.ff, shinW, pantsCol, !sil);
  drawShoe(ctx, P.ff, P.flAng, C(look.shoes));
  if (kim && !sil) { // faixa da hakama
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(P.fk[0], P.fk[1]); ctx.lineTo(P.ff[0], P.ff[1] - 4); ctx.stroke();
  }

  // ---- cabeça
  drawHead(ctx, look, P, C, sil, opts);

  // ---- braço da frente
  const sleeve = shirt ? skin : topCol;
  if (kim) { limb(ctx, P.fs, P.fe, 13.5, sleeve, !sil); limb(ctx, P.fe, P.fh, 14, sleeve, !sil); }
  else { limb(ctx, P.fs, P.fe, armW + 0.5, sleeve, !sil); limb(ctx, P.fe, P.fh, foreW + 0.5, shirt ? skin : topCol, !sil); }
  if (look.cuffs && !sil && !kim) { // punho branco do uniforme
    const k = 0.82; const cp = [lerp(P.fe[0], P.fh[0], k), lerp(P.fe[1], P.fh[1], k)];
    ctx.fillStyle = look.cuffs; ctx.beginPath(); ctx.arc(cp[0], cp[1], 4.3, 0, TAU); ctx.fill();
  }
  circle(ctx, P.fh, 5.3, skin);
  if (opts.handGlow && !sil) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(P.fh[0], P.fh[1], 0, P.fh[0], P.fh[1], 22);
    g.addColorStop(0, opts.handGlow); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(P.fh[0], P.fh[1], 22, 0, TAU); ctx.fill();
    ctx.restore();
  }
  if (opts.weapon) weaponDraw(ctx, opts.weapon, P.fh, P.faAng, t, opts.weaponScale || 1);

  if (opts.flash) { // brilho branco ao ser atingido
    ctx.globalCompositeOperation = 'source-atop';
  }
  ctx.restore();
  return P;
}

function drawShoe(ctx, f, ang, color) {
  ctx.save();
  ctx.translate(f[0], f[1]);
  ctx.rotate(-ang * 0.6);
  ctx.fillStyle = color; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(4, -1, 8.5, 4.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawTorso(ctx, look, P, C, sil) {
  const a = P.torsoAng;
  const n = [Math.cos(a), Math.sin(a)];
  const shoulderW = look.outfit === 'shirt' || look.outfit === 'bare' ? 17 : 15, hipW = look.outfit === 'shirt' || look.outfit === 'bare' ? 11 : 12;
  const s = P.sh, h = P.hip;
  const q = [
    [s[0] + n[0] * shoulderW, s[1] + n[1] * shoulderW],
    [s[0] - n[0] * shoulderW, s[1] - n[1] * shoulderW],
    [h[0] - n[0] * hipW, h[1] - n[1] * hipW],
    [h[0] + n[0] * hipW, h[1] + n[1] * hipW],
  ];
  ctx.fillStyle = C(look.top); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(q[0][0], q[0][1]);
  ctx.quadraticCurveTo(s[0] + n[0] * (shoulderW + 3) + Math.sin(a) * -4, s[1] + n[1] * (shoulderW + 3) - 4, q[1][0], q[1][1]);
  ctx.lineTo(q[2][0], q[2][1]); ctx.lineTo(q[3][0], q[3][1]);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (sil) return;

  const up = [Math.sin(a), -Math.cos(a)];
  const at = (k, side) => [lerp(h[0], s[0], k) + n[0] * side, lerp(h[1], s[1], k) + n[1] * side];

  // sombreamento nas costas
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.moveTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]);
  ctx.lineTo(at(0, -2)[0], at(0, -2)[1]); ctx.lineTo(at(1, -5)[0], at(1, -5)[1]); ctx.closePath(); ctx.fill();
  ctx.restore();

  if (look.outfit === 'uniform') {
    // gola alta
    const c = at(0.98, 2);
    ctx.fillStyle = shade(look.top, -0.25);
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(a);
    ctx.fillRect(-7, -8, 14, 8); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.strokeRect(-7, -8, 14, 8);
    ctx.restore();
    // botão em espiral dourado
    const b = at(0.8, 9);
    circle(ctx, b, 2.8, look.button || '#d9b44a', OUTLINE, 1);
    ctx.strokeStyle = 'rgba(80,50,0,0.8)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(b[0], b[1], 1.4, 0, 4.5); ctx.stroke();
    // linha do zíper/frente
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.2;
    const z1 = at(0.92, 10), z2 = at(0.05, 8);
    ctx.beginPath(); ctx.moveTo(z1[0], z1[1]); ctx.lineTo(z2[0], z2[1]); ctx.stroke();
    // cinto
    const w1 = at(0.06, hipW), w2 = at(0.06, -hipW);
    ctx.strokeStyle = shade(look.top, -0.5); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w1[0], w1[1]); ctx.lineTo(w2[0], w2[1]); ctx.stroke();
  } else if (look.outfit === 'kimono') {
    // gola em V preta
    const p1 = at(0.98, 10), p2 = at(0.5, 6), p3 = at(0.98, -2);
    ctx.strokeStyle = '#1b1b22'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.stroke();
    // obi (faixa)
    const o1 = at(0.12, 12), o2 = at(0.12, -12);
    ctx.strokeStyle = look.obi || '#22202b'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(o1[0], o1[1]); ctx.lineTo(o2[0], o2[1]); ctx.stroke();
    // cachecol escuro
    const sc = at(1.02, 0);
    ctx.fillStyle = '#2b2533';
    ctx.beginPath(); ctx.ellipse(sc[0], sc[1], 13, 6, a, 0, TAU); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.stroke();
  } else if (look.outfit === 'shirt') {
    // camiseta justa: linhas de músculo
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5;
    const m1 = at(0.75, 12), m2 = at(0.62, 2), m3 = at(0.75, -6);
    ctx.beginPath(); ctx.moveTo(m1[0], m1[1]); ctx.quadraticCurveTo(m2[0], m2[1], m3[0], m3[1]); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const k = 0.25 + i * 0.12; const l1 = at(k, 9), l2 = at(k, 1);
      ctx.beginPath(); ctx.moveTo(l1[0], l1[1]); ctx.lineTo(l2[0], l2[1]); ctx.stroke();
    }
    // pescoço à mostra
    const nk = at(1.0, 2);
    ctx.fillStyle = look.skin;
    ctx.beginPath(); ctx.ellipse(nk[0], nk[1], 6, 4, a, 0, TAU); ctx.fill();
    // cinto
    const w1 = at(0.04, hipW), w2 = at(0.04, -hipW);
    ctx.strokeStyle = '#151515'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w1[0], w1[1]); ctx.lineTo(w2[0], w2[1]); ctx.stroke();
  } else if (look.outfit === 'suit') {
    // terno: camisa branca em V, gravata e lapelas
    const p1 = at(0.98, 12), p2 = at(0.5, 7), p3 = at(0.98, 1);
    ctx.fillStyle = '#f2f0ea';
    ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill();
    const t1 = at(0.95, 7), t2 = at(0.56, 7);
    ctx.strokeStyle = look.tie || '#7a1a22'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.stroke();
    ctx.strokeStyle = shade(look.top, -0.45); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.stroke();
    const b = at(0.35, 9); circle(ctx, b, 1.8, shade(look.top, -0.5), null);
    const b2 = at(0.22, 9); circle(ctx, b2, 1.8, shade(look.top, -0.5), null);
    if (look.badge) { const bp = at(0.78, 3); circle(ctx, bp, 2.4, look.badge, OUTLINE, 0.8); }
  } else if (look.outfit === 'bare') {
    // corpo de maldição: costelas e marcas
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const k = 0.45 + i * 0.12; const l1 = at(k, 13), l2 = at(k - 0.05, 0);
      ctx.beginPath(); ctx.moveTo(l1[0], l1[1]); ctx.quadraticCurveTo(at(k + 0.03, 7)[0], at(k + 0.03, 7)[1], l2[0], l2[1]); ctx.stroke();
    }
    if (look.bodyMark) look.bodyMark(ctx, at);
  }
}

function drawHead(ctx, look, P, C, sil, opts) {
  const r = DIM.head;
  ctx.save();
  ctx.translate(P.head[0], P.head[1]);
  ctx.rotate(P.headAng);
  // pescoço
  ctx.fillStyle = C(shade(look.skin, -0.15));
  ctx.fillRect(-4, r * 0.6, 8, 8);
  if (look.hairBack) poly(ctx, look.hairBack, r, C(shade(look.hair, -0.25)));
  // rosto
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.arc(0, 0, r, Math.PI, Math.PI * 0.05, false);
  ctx.quadraticCurveTo(r * 0.95, r * 0.9, r * 0.35, r * 1.08);
  ctx.quadraticCurveTo(-r * 0.4, r * 1.1, -r * 0.85, r * 0.5);
  ctx.closePath();
  ctx.fillStyle = C(look.skin); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
  if (!sil) {
    // sombra na parte de trás do rosto
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(80,30,30,0.12)'; ctx.fillRect(-r * 1.2, -r, r * 0.95, r * 2.4);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.35, r * 0.4, 0, TAU); ctx.fill();
    ctx.restore();
    if (look.face) { look.face(ctx, r, opts); drawHair(ctx, look, r, C, sil); ctx.restore(); return; }
    // orelha
    ctx.fillStyle = shade(look.skin, -0.1); ctx.strokeStyle = 'rgba(60,30,30,0.6)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(-r * 0.3, r * 0.12, 2.4, 3.4, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
    // nariz
    ctx.strokeStyle = 'rgba(90,40,40,0.55)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(r * 0.93, r * 0.12); ctx.lineTo(r * 1.02, r * 0.32); ctx.lineTo(r * 0.9, r * 0.36); ctx.stroke();
    const blind = look.blindfold && !opts.eyesOpen;
    const ex = r * 0.55, ey = -r * 0.03;
    if (!blind) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(ex + 1, ey + 0.6, 3.4, 3.0, 0, 0, TAU); ctx.fill();
      if (look.eyeGlow || opts.eyesOpen) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(ex + 2, ey + 1, 0, ex + 2, ey + 1, 10);
        g.addColorStop(0, rgba(look.eye, 0.85)); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex + 2, ey + 1, 10, 0, TAU); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = look.eye;
      ctx.beginPath(); ctx.ellipse(ex + 1.9, ey + 0.9, 2.1, 2.7, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#0a0608';
      ctx.beginPath(); ctx.ellipse(ex + 2.2, ey + 1.0, 1.0, 1.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(ex + 1.2, ey - 0.4, 0.8, 0, TAU); ctx.fill();
      // cílios
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - 3, ey - 1.6); ctx.quadraticCurveTo(ex + 1, ey - 3.6, ex + 4.8, ey - 1.4); ctx.stroke();
      // sobrancelha
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      if (look.angry) { ctx.moveTo(ex - 3.5, ey - 7.5); ctx.lineTo(ex + 5, ey - 4.6); }
      else { ctx.moveTo(ex - 3.5, ey - 6.6); ctx.quadraticCurveTo(ex + 1, ey - 8, ex + 5, ey - 6.4); }
      ctx.stroke();
    }
    // boca
    ctx.strokeStyle = 'rgba(50,15,15,0.8)'; ctx.lineWidth = 1.3;
    ctx.beginPath();
    if (look.grin) { ctx.moveTo(r * 0.45, r * 0.66); ctx.quadraticCurveTo(r * 0.7, r * 0.72, r * 0.9, r * 0.56); }
    else { ctx.moveTo(r * 0.55, r * 0.7); ctx.lineTo(r * 0.82, r * 0.68); }
    ctx.stroke();
    if (look.marks) look.marks(ctx, r);
    if (blind) {
      ctx.fillStyle = '#121216'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, -r * 0.45); ctx.lineTo(r * 1.05, -r * 0.42); ctx.lineTo(r * 1.0, r * 0.16); ctx.lineTo(-r * 1.0, r * 0.1);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.moveTo(-r * 0.9, -r * 0.3); ctx.lineTo(r * 0.95, -r * 0.27); ctx.stroke();
    }
  }
  drawHair(ctx, look, r, C, sil);
  ctx.restore();
}

function drawHair(ctx, look, r, C, sil) {
  if (look.hairUnder) poly(ctx, look.hairUnder, r, C(look.hairUnderColor || '#2a1e22'));
  if (look.hairPoly && look.hairPoly.length) poly(ctx, look.hairPoly, r, C(look.hair));
  if (!sil && look.hairShine) {
    ctx.save(); ctx.globalAlpha = 0.35;
    poly(ctx, look.hairShine, r, '#ffffff', null);
    ctx.restore();
  }
}

// Retrato (busto) para HUD, cartas e cut-ins
function drawPortrait(ctx, ch, cx, cy, size, opts = {}) {
  const pose = makePose(ch.poses.stance, opts.pose || { fa1: 0.35, fa2: 1.9, ba1: 0.15, ba2: 1.6, torso: 0.05, head: 0 });
  const P = solvePose(pose);
  const s = size / 60;
  ctx.save();
  ctx.translate(cx, cy);
  drawFighterBody(ctx, ch.look, pose, -(opts.facing || 1) * P.head[0] * s * ch.look.scale, -P.head[1] * s * ch.look.scale, opts.facing || 1, s, opts);
  ctx.restore();
}
