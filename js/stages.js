// ===== Cenários =====
function roofShape(ctx, cx, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.55, y);
  ctx.quadraticCurveTo(cx - w * 0.35, y - h * 0.15, cx - w * 0.25, y - h);
  ctx.lineTo(cx + w * 0.25, y - h);
  ctx.quadraticCurveTo(cx + w * 0.35, y - h * 0.15, cx + w * 0.55, y);
  ctx.quadraticCurveTo(cx + w * 0.6, y - 4, cx + w * 0.64, y - 10);
  ctx.lineTo(cx + w * 0.5, y + 6); ctx.lineTo(cx - w * 0.5, y + 6);
  ctx.lineTo(cx - w * 0.64, y - 10);
  ctx.quadraticCurveTo(cx - w * 0.6, y - 4, cx - w * 0.55, y);
  ctx.fill();
}

function paintSchool(ctx) {
  // céu de pôr do sol
  let g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, '#2a1846'); g.addColorStop(0.35, '#7a3a6a'); g.addColorStop(0.65, '#e0765a'); g.addColorStop(1, '#ffc27a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sol
  g = ctx.createRadialGradient(650, 300, 10, 650, 300, 260);
  g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.15, 'rgba(255,200,120,0.8)'); g.addColorStop(1, 'rgba(255,120,80,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // montanhas
  const r = seeded(3);
  const mountains = (base, amp, col, seed) => {
    const rr = seeded(seed);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.006 + seed)) * amp - rr() * 12);
    ctx.lineTo(W, H); ctx.fill();
  };
  mountains(300, 90, '#6a3a6a', 1);
  mountains(340, 60, '#4a2a52', 5);
  // floresta distante
  ctx.fillStyle = '#2c1a36';
  for (let x = -10; x < W + 20; x += 14) {
    const h = 30 + r() * 40;
    ctx.beginPath(); ctx.moveTo(x - 12, 380); ctx.lineTo(x, 380 - h); ctx.lineTo(x + 12, 380); ctx.fill();
  }
  ctx.fillRect(0, 378, W, 30);
  // prédios da escola (templos)
  const building = (cx, w, h, y) => {
    ctx.fillStyle = '#3a2228';
    ctx.fillRect(cx - w / 2, y - h, w, h);
    // janelas iluminadas
    for (let i = 0; i < Math.floor(w / 26); i++) {
      ctx.fillStyle = r() < 0.6 ? 'rgba(255,190,110,0.85)' : 'rgba(40,20,30,1)';
      ctx.fillRect(cx - w / 2 + 10 + i * 26, y - h + 14, 14, 18);
    }
    roofShape(ctx, cx, y - h, w * 1.1, 34, '#231418');
    ctx.fillStyle = '#5a2a2a'; ctx.fillRect(cx - w / 2, y - h - 2, w, 4);
  };
  building(140, 180, 60, 400);
  building(140, 120, 40, 340);
  building(820, 200, 70, 405);
  building(820, 130, 40, 335);
  // torii
  ctx.save(); ctx.translate(480, 0);
  ctx.fillStyle = '#b8262a';
  ctx.fillRect(-95, 260, 14, 160); ctx.fillRect(81, 260, 14, 160);
  ctx.fillRect(-110, 282, 220, 10);
  ctx.fillStyle = '#1e1014';
  ctx.beginPath(); ctx.moveTo(-135, 258); ctx.quadraticCurveTo(0, 268, 135, 258); ctx.lineTo(128, 248); ctx.quadraticCurveTo(0, 254, -128, 248); ctx.fill();
  ctx.fillStyle = '#b8262a'; ctx.fillRect(-122, 258, 244, 10);
  ctx.fillStyle = '#1e1014'; ctx.fillRect(-12, 266, 24, 18);
  ctx.restore();
  // árvores de bordo
  const tree = (x, y, s) => {
    ctx.fillStyle = '#2a1414'; ctx.fillRect(x - 5 * s, y - 60 * s, 10 * s, 60 * s);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = choiceSeeded(r, ['#d2452e', '#e86a36', '#a82a2a', '#f08a40']);
      ctx.beginPath(); ctx.arc(x + (r() - 0.5) * 90 * s, y - 70 * s - r() * 60 * s, (16 + r() * 16) * s, 0, TAU); ctx.fill();
    }
  };
  tree(40, 440, 1.3); tree(300, 430, 0.9); tree(660, 430, 0.9); tree(930, 445, 1.4);
  // chão de pedra
  g = ctx.createLinearGradient(0, GROUND - 40, 0, H);
  g.addColorStop(0, '#8a6a5a'); g.addColorStop(1, '#4a3430');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND - 40, W, H);
  ctx.strokeStyle = 'rgba(40,20,20,0.35)'; ctx.lineWidth = 1.5;
  for (let y = GROUND - 40, i = 0; y < H; y += 14 + i * 3, i++) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (i % 2) * 30; x < W; x += 60 + i * 10) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 14 + i * 3); ctx.stroke(); }
  }
  g = ctx.createLinearGradient(0, GROUND - 40, 0, GROUND);
  g.addColorStop(0, 'rgba(255,180,120,0.35)'); g.addColorStop(1, 'rgba(255,180,120,0)');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND - 40, W, 40);
}
function choiceSeeded(r, arr) { return arr[Math.floor(r() * arr.length)]; }

function paintShibuya(ctx) {
  let g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, '#05060f'); g.addColorStop(0.6, '#141a3a'); g.addColorStop(1, '#3a2050');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = seeded(11);
  // prédios distantes
  for (let layer = 0; layer < 3; layer++) {
    const col = ['#121633', '#0d1028', '#080a1a'][layer];
    let x = -20;
    while (x < W + 40) {
      const w = 40 + r() * 80, h = 120 + r() * 200 + layer * 30;
      ctx.fillStyle = col; ctx.fillRect(x, GROUND - 40 - h, w, h);
      for (let wy = GROUND - 40 - h + 8; wy < GROUND - 50; wy += 12) for (let wx = x + 5; wx < x + w - 6; wx += 9) {
        if (r() < 0.35) { ctx.fillStyle = choiceSeeded(r, ['rgba(255,220,150,0.7)', 'rgba(150,200,255,0.6)', 'rgba(255,255,255,0.5)']); ctx.fillRect(wx, wy, 4, 6); }
      }
      x += w + r() * 10;
    }
  }
  // telões
  const screen = (x, y, w, h, c1, c2, txt) => {
    const gg = ctx.createLinearGradient(x, y, x + w, y + h);
    gg.addColorStop(0, c1); gg.addColorStop(1, c2);
    ctx.fillStyle = '#000'; ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    ctx.fillStyle = gg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = "bold 22px 'Noto Serif JP', serif"; ctx.textAlign = 'center';
    ctx.fillText(txt, x + w / 2, y + h / 2 + 8);
  };
  screen(90, 150, 140, 80, '#ff2a8a', '#6a1aff', '渋谷');
  screen(700, 120, 170, 90, '#1affd5', '#1a5aff', 'ハロウィン');
  screen(430, 200, 100, 60, '#ffb020', '#ff3a3a', '109');
  // passarela/estação
  ctx.fillStyle = '#0a0c18'; ctx.fillRect(0, GROUND - 120, W, 18);
  for (let x = 30; x < W; x += 140) ctx.fillRect(x, GROUND - 105, 10, 70);
  // rua
  g = ctx.createLinearGradient(0, GROUND - 40, 0, H);
  g.addColorStop(0, '#1d1d2a'); g.addColorStop(1, '#0a0a12');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND - 40, W, H);
  // faixa de pedestres
  ctx.fillStyle = 'rgba(230,230,240,0.75)';
  for (let x = -20; x < W; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, GROUND + 8); ctx.lineTo(x + 34, GROUND + 8); ctx.lineTo(x + 44, H); ctx.lineTo(x + 6, H); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, GROUND - 40, W, 3);
}

function paintTemple(ctx) {
  let g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, '#020610'); g.addColorStop(0.7, '#0e1e30'); g.addColorStop(1, '#22384a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = seeded(77);
  for (let i = 0; i < 150; i++) { ctx.fillStyle = `rgba(255,255,255,${r() * 0.7})`; ctx.fillRect(r() * W, r() * 300, 1.5, 1.5); }
  // lua
  g = ctx.createRadialGradient(760, 110, 30, 760, 110, 200);
  g.addColorStop(0, 'rgba(220,240,255,0.5)'); g.addColorStop(1, 'rgba(120,160,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#eef4ff'; ctx.beginPath(); ctx.arc(760, 110, 52, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(180,200,230,0.5)';
  ctx.beginPath(); ctx.arc(745, 100, 10, 0, TAU); ctx.arc(775, 125, 7, 0, TAU); ctx.fill();
  // pagode
  ctx.save(); ctx.translate(250, 0);
  for (let i = 0; i < 5; i++) {
    const y = 400 - i * 52, w = 200 - i * 28;
    ctx.fillStyle = '#0a121c'; ctx.fillRect(-w * 0.35, y - 40, w * 0.7, 40);
    ctx.fillStyle = 'rgba(255,170,80,0.5)'; ctx.fillRect(-8, y - 30, 16, 18);
    roofShape(ctx, 0, y - 40, w, 22, '#060a12');
  }
  ctx.fillStyle = '#060a12'; ctx.fillRect(-3, 400 - 5 * 52 - 60, 6, 60);
  ctx.restore();
  // árvores
  for (let i = 0; i < 12; i++) {
    const x = 480 + r() * 480, h = 120 + r() * 120;
    ctx.fillStyle = '#050a10';
    ctx.beginPath(); ctx.moveTo(x - 40, GROUND - 30); ctx.lineTo(x, GROUND - 30 - h); ctx.lineTo(x + 40, GROUND - 30); ctx.fill();
  }
  // escadaria e chão
  g = ctx.createLinearGradient(0, GROUND - 40, 0, H);
  g.addColorStop(0, '#3a4652'); g.addColorStop(1, '#121820');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND - 40, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let y = GROUND - 30; y < H; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // lanternas de pedra
  for (const x of [80, 880]) {
    ctx.fillStyle = '#1a222c';
    ctx.fillRect(x - 6, GROUND - 90, 12, 60); ctx.fillRect(x - 20, GROUND - 40, 40, 10);
    ctx.fillRect(x - 16, GROUND - 120, 32, 30);
    roofShape(ctx, x, GROUND - 120, 50, 16, '#111820');
  }
}

const STAGES = [
  { id: 'school', name: 'ESCOLA JUJUTSU DE TÓQUIO', sub: 'Pôr do sol', painter: paintSchool,
    anim(ctx, t, s) {
      // folhas caindo
      for (const l of s.leaves) {
        l.x += l.vx + Math.sin(t * 0.02 + l.ph) * 0.5; l.y += l.vy;
        if (l.y > GROUND + 20) { l.y = -10; l.x = rand(0, W); }
        if (l.x > W + 10) l.x = -10;
        ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(t * 0.05 + l.ph);
        ctx.fillStyle = l.c; ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.5, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
    },
    init(s) { s.leaves = Array.from({ length: 30 }, () => ({ x: rand(0, W), y: rand(0, H), vx: rand(0.3, 1), vy: rand(0.5, 1.2), ph: rand(0, TAU), c: choice(['#e8603a', '#d2452e', '#f08a40']) })); } },
  { id: 'shibuya', noMirror: true, name: 'SHIBUYA', sub: 'Noite de Halloween', painter: paintShibuya,
    anim(ctx, t, s) {
      // brilho dos telões piscando
      if (!s.scroll) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const fl = 0.15 + Math.sin(t * 0.13) * 0.05 + (Math.random() < 0.03 ? 0.2 : 0);
      ctx.fillStyle = `rgba(255,42,138,${fl})`; ctx.fillRect(60, 120, 200, 140);
      ctx.fillStyle = `rgba(26,255,213,${fl * 0.8})`; ctx.fillRect(670, 90, 230, 150);
      // reflexo no asfalto molhado
      ctx.fillStyle = `rgba(255,42,138,${fl * 0.5})`; ctx.fillRect(110, GROUND, 100, 70);
      ctx.fillStyle = `rgba(26,255,213,${fl * 0.4})`; ctx.fillRect(730, GROUND, 110, 70);
      ctx.restore();
      }
      // chuva
      ctx.strokeStyle = 'rgba(170,190,255,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (const d of s.rain) {
        d.y += 14; d.x -= 2;
        if (d.y > H) { d.y = rand(-50, 0); d.x = rand(0, W + 100); }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 3, d.y - 14);
      }
      ctx.stroke();
    },
    init(s) { s.rain = Array.from({ length: 120 }, () => ({ x: rand(0, W + 100), y: rand(0, H) })); } },
  { id: 'temple', name: 'TEMPLO AMALDIÇOADO', sub: 'Lua cheia', painter: paintTemple,
    anim(ctx, t, s) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      // lanternas acesas
      for (const x of (s.scroll ? [] : [80, 880])) {
        const gg = ctx.createRadialGradient(x, GROUND - 105, 2, x, GROUND - 105, 60);
        gg.addColorStop(0, `rgba(255,180,90,${0.6 + Math.sin(t * 0.2 + x) * 0.1})`); gg.addColorStop(1, 'rgba(255,120,40,0)');
        ctx.fillStyle = gg; ctx.fillRect(x - 60, GROUND - 165, 120, 120);
      }
      // espíritos/vagalumes
      for (const f of s.wisps) {
        f.x += Math.sin(t * 0.01 + f.ph) * 0.4; f.y += Math.cos(t * 0.013 + f.ph) * 0.3;
        const a = 0.5 + Math.sin(t * 0.05 + f.ph) * 0.5;
        ctx.fillStyle = `rgba(150,255,200,${a * 0.8})`; ctx.beginPath(); ctx.arc(f.x, f.y, 2, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(150,255,200,${a * 0.15})`; ctx.beginPath(); ctx.arc(f.x, f.y, 8, 0, TAU); ctx.fill();
      }
      ctx.restore();
      // névoa
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const x = ((t * (0.3 + i * 0.15) + i * 300) % (W + 400)) - 200;
        const gg = ctx.createRadialGradient(x, GROUND - 20, 10, x, GROUND - 20, 220);
        gg.addColorStop(0, 'rgba(180,200,230,0.12)'); gg.addColorStop(1, 'rgba(180,200,230,0)');
        ctx.fillStyle = gg; ctx.fillRect(x - 220, GROUND - 120, 440, 200);
      }
      ctx.restore();
    },
    init(s) { s.wisps = Array.from({ length: 25 }, () => ({ x: rand(0, W), y: rand(150, GROUND - 20), ph: rand(0, TAU) })); } },
];

class Stage {
  constructor(def) {
    this.def = def;
    this.bg = cachedBg('stage_' + def.id, def.painter);
    def.init(this);
  }
  draw(ctx, t, scroll = 0) {
    this.scroll = scroll;
    if (!scroll) ctx.drawImage(this.bg, 0, 0);
    else {
      // rolagem lateral: fundo com paralaxe e chão na velocidade do jogador
      const sky = GROUND - 40;
      this.tile(ctx, 0, sky, scroll * 0.35, !this.def.noMirror); // Shibuya não espelha (letreiros com texto)
      this.tile(ctx, sky, H - sky, scroll);
    }
    this.def.anim(ctx, t, this);
  }
  tile(ctx, y, h, off, mirror = true) {
    // ladrilhos espelhados para emendar sem costura
    if (!mirror) {
      const x0 = ((off % W) + W) % W - W;
      for (let x = x0; x < W; x += W) ctx.drawImage(this.bg, 0, y, W, h, x, y, W, h);
      return;
    }
    const P = W * 2;
    const x0 = (((off % P) + P) % P) - P;
    for (let x = x0, i = 0; x < W; x += W, i++) {
      if (i % 2 === 0) ctx.drawImage(this.bg, 0, y, W, h, x, y, W, h);
      else { ctx.save(); ctx.translate(x + W, 0); ctx.scale(-1, 1); ctx.drawImage(this.bg, 0, y, W, h, 0, y, W, h); ctx.restore(); }
    }
  }
}
