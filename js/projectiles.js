// ===== Projéteis / invocações =====
const PROJ = {
  blue: {
    w: 56, h: 56, life: 75, damage: 27, hits: 4, interval: 9, hitstun: 18, blockstun: 10, kb: -1.5, power: 0.9, spark: '#5ec8ff', priority: 1,
    init(p) { p.vx = 5.5 * p.facing; p.r = 6; },
    update(p, w) {
      p.r = Math.min(26, p.r + 2);
      p.vx *= 0.985;
      // puxa o oponente (atração do Azul)
      const o = p.owner.opp;
      if (o && !o.invuln && o.state !== 'knockdown' && Math.abs(o.x - p.x) < 170) {
        o.x += Math.sign(p.x - o.x) * 2.2;
      }
      if (w.frame % 2 === 0) {
        const a = rand(0, TAU), d = rand(40, 80);
        w.fx.add({ type: 'dot', x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, vx: -Math.cos(a) * d / 12, vy: -Math.sin(a) * d / 12, r: rand(2, 4), color: choice(['#8fe0ff', '#ffffff', '#3a8cff']), life: 12, add: true });
        w.fx.add({ type: 'spark', x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, vx: -Math.cos(a) * 6, vy: -Math.sin(a) * 6, color: '#bfefff', len: 18, w: 1.5, life: 10, add: true });
      }
    },
    draw(ctx, p) {
      drawOrb(ctx, p.x, p.y, p.r, '#2f9bff', p.t);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(160,230,255,0.6)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const a = p.t * 0.25 + i * TAU / 6;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.9, a, a + 0.6); ctx.stroke();
      }
      ctx.restore();
    },
    onEnd(p, w) { w.fx.add({ type: 'ring', x: p.x, y: p.y, r0: 30, r1: 2, color: '#8fe0ff', w: 6, life: 12, add: true }); },
  },
  red: {
    w: 46, h: 46, life: 70, damage: 95, hits: 1, hitstun: 26, blockstun: 16, kb: 14, launch: -8, knockdown: true, power: 1.8, spark: '#ff3344', priority: 2,
    init(p) { p.vx = 13 * p.facing; },
    update(p, w) {
      w.fx.add({ type: 'spark', x: p.x - p.facing * 10, y: p.y + rand(-12, 12), vx: -p.facing * rand(4, 9), vy: rand(-1, 1), color: choice(['#ff3344', '#ff8a8a', '#ffffff']), len: 30, w: 3, life: 12, add: true });
    },
    draw(ctx, p) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(p.x - p.facing * 120, 0, p.x, 0);
      g.addColorStop(0, 'rgba(255,0,30,0)'); g.addColorStop(1, 'rgba(255,40,60,0.7)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 20); ctx.lineTo(p.x - p.facing * 120, p.y - 4); ctx.lineTo(p.x - p.facing * 120, p.y + 4); ctx.lineTo(p.x, p.y + 20); ctx.fill();
      ctx.restore();
      drawOrb(ctx, p.x, p.y, 18 + Math.sin(p.t * 0.8) * 2, '#ff2238', p.t);
    },
    onHit(p, t, w) { w.fx.explosion(p.x, p.y, '#ff2238', 0.8); SFX.play('explosion'); w.shake(12); },
  },
  purple: {
    w: 120, h: 120, life: 200, damage: 48, hits: 5, interval: 5, hitstun: 30, blockstun: 22, kb: 3, finalKb: 18, finalLaunch: -10, knockdown: true,
    power: 2.2, spark: '#b06bff', priority: 9, chip: 0.35, pierce: true,
    init(p) { p.vx = 7 * p.facing; },
    update(p, w) {
      if (w.frame % 1 === 0) {
        for (let i = 0; i < 2; i++) {
          const a = rand(0, TAU);
          w.fx.add({ type: 'shard', x: p.x + Math.cos(a) * 65, y: p.y + Math.sin(a) * 65, vx: Math.cos(a) * 3 - p.vx * 0.2, vy: Math.sin(a) * 3, r: rand(3, 7), color: choice(['#d9b3ff', '#7b3cff', '#ffffff']), life: 20, add: true });
        }
      }
      w.shake(2);
      // rastro de destruição no chão
      if (w.frame % 3 === 0) w.fx.add({ type: 'smoke', x: p.x, y: GROUND - 4, vx: rand(-1, 1), vy: -rand(0.5, 2), r: 12, color: '#2a1a3a', alpha: 0.6, life: 40, layer: 'back' });
    },
    draw(ctx, p) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const R = 58 + Math.sin(p.t * 0.4) * 3;
      let g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 2.4);
      g.addColorStop(0, 'rgba(170,90,255,0.6)'); g.addColorStop(1, 'rgba(60,0,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R * 2.4, 0, TAU); ctx.fill();
      g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#e6c8ff'); g.addColorStop(0.7, '#9a4dff'); g.addColorStop(1, 'rgba(80,20,180,0.3)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = p.t * 0.2 * (i % 2 ? 1 : -1) + i * 1.3;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, R * 1.15, R * 0.45, a, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    },
    onEnd(p, w) { w.fx.explosion(p.x, p.y, '#a35cff', 1.4); },
  },
  dismantle: {
    w: 34, h: 90, life: 55, damage: 32, hits: 2, interval: 4, hitstun: 18, blockstun: 10, kb: 3, power: 1, spark: '#ff3355', priority: 1, hitFx: 'cleave',
    init(p) { p.vx = 15 * p.facing; },
    update(p, w) {
      if (w.frame % 2 === 0) w.fx.add({ type: 'crescent', x: p.x, y: p.y, r: 45, a: p.facing > 0 ? 0 : Math.PI, color: 'rgba(255,80,110,0.5)', w: 3, life: 8, add: true });
    },
    draw(ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y); ctx.scale(p.facing, 1);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        ctx.save(); ctx.translate(-i * 18, i * 8); ctx.rotate(-0.2 + i * 0.35);
        ctx.strokeStyle = 'rgba(255,40,70,0.7)'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(-30, 0, 50, -0.9, 0.9); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(-30, 0, 50, -0.9, 0.9); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },
  },
  fuga: {
    w: 90, h: 28, life: 80, damage: 170, hits: 1, hitstun: 34, blockstun: 22, kb: 16, launch: -11, knockdown: true, power: 2.2, spark: '#ff8a2a', priority: 5, chip: 0.3,
    init(p) { p.vx = 15 * p.facing; },
    update(p, w) {
      for (let i = 0; i < 3; i++) {
        w.fx.add({ type: 'dot', x: p.x - p.facing * rand(0, 60), y: p.y + rand(-10, 10), vx: -p.facing * rand(1, 4), vy: -rand(0.5, 2.5), r: rand(4, 9), color: choice(['#ff8a2a', '#ffcc55', '#ff4422', '#fff1b0']), life: randi(14, 24), add: true });
      }
    },
    draw(ctx, p) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.translate(p.x, p.y); ctx.scale(p.facing, 1);
      const g = ctx.createLinearGradient(-110, 0, 40, 0);
      g.addColorStop(0, 'rgba(255,60,0,0)'); g.addColorStop(0.6, 'rgba(255,140,30,0.9)'); g.addColorStop(1, '#fffbe6');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(45, 0); ctx.quadraticCurveTo(0, -22 - Math.sin(p.t) * 4, -110, -6); ctx.lineTo(-110, 6); ctx.quadraticCurveTo(0, 22 + Math.sin(p.t) * 4, 45, 0); ctx.fill();
      // ponta da flecha
      ctx.fillStyle = '#fff8d8';
      ctx.beginPath(); ctx.moveTo(55, 0); ctx.lineTo(30, -12); ctx.lineTo(34, 0); ctx.lineTo(30, 12); ctx.closePath(); ctx.fill();
      drawFlame(ctx, 10, 0, 26, p.t);
      ctx.restore();
    },
    onHit(p, t, w) { fireBurst(w, p.x, p.y); },
    onEnd(p, w) { if (!p.hitSomething) fireBurst(w, p.x, p.y, 0.6); },
  },
  dog: {
    w: 70, h: 46, life: 90, damage: 45, hits: 1, hitstun: 22, blockstun: 12, kb: 6, launch: -4, power: 1.1, spark: '#b8aaff', priority: 1, ground: true,
    init(p, o) { p.vx = o.speed * p.facing; p.y = o.y - 26; p.col = o.color; p.rise = 0; },
    update(p, w) {
      p.rise = Math.min(1, p.rise + 0.1);
      if (w.frame % 3 === 0) w.fx.add({ type: 'smoke', x: p.x - p.facing * 30, y: p.y + 15, vx: -p.facing, vy: -0.6, r: 7, color: '#0d0818', alpha: 0.6, life: 22 });
    },
    draw(ctx, p) { drawDog(ctx, p.x, p.y + 26, p.facing, p.col, p.t, p.rise); },
    onEnd(p, w) { for (let i = 0; i < 8; i++) w.fx.add({ type: 'smoke', x: p.x + rand(-25, 25), y: p.y + rand(-10, 20), vy: -rand(0.5, 2), r: rand(6, 12), color: '#0d0818', alpha: 0.8, life: 26 }); },
  },
  nue: {
    w: 80, h: 60, life: 90, damage: 75, hits: 1, hitstun: 30, blockstun: 14, kb: 5, power: 1.4, spark: '#ffe066', priority: 1, level: 'overhead',
    init(p, o) {
      const dx = o.tx - o.x, dy = o.ty - o.y, L = Math.hypot(dx, dy) || 1;
      p.vx = dx / L * 10; p.vy = dy / L * 10;
    },
    update(p, w) {
      if (Math.random() < 0.3) w.fx.add({ type: 'bolt', x: p.x, y: p.y, x2: p.x + rand(-50, 50), y2: p.y + rand(-50, 50), color: '#fff6a0', glowColor: '#ffd23a', w: 1.5, segs: 5, jitter: 8, life: 5, add: true });
      if (p.y > GROUND - 60 && p.vy > 0) { p.vy = 0; p.vx = 11 * p.facing; }
    },
    draw(ctx, p) { drawNue(ctx, p.x, p.y, p.facing, p.t); },
    onHit(p, t, w) {
      SFX.play('electric');
      for (let i = 0; i < 6; i++) w.fx.add({ type: 'bolt', x: p.x, y: p.y - 30, x2: t.x + rand(-30, 30), y2: t.y - rand(20, 150), color: '#ffffff', glowColor: '#ffd23a', w: 2.5, segs: 9, jitter: 16, life: 10, add: true });
      w.flashScreen('#fff3a0', 0.25);
    },
    onEnd(p, w) { for (let i = 0; i < 8; i++) w.fx.add({ type: 'smoke', x: p.x + rand(-25, 25), y: p.y + rand(-15, 15), vy: -rand(0.5, 2), r: rand(6, 12), color: '#0d0818', alpha: 0.8, life: 26 }); },
  },
};

function fireBurst(w, x, y, s = 1) {
  w.fx.explosion(x, y, '#ff7a1a', 1.2 * s);
  for (let i = 0; i < 40 * s; i++) {
    const a = rand(-Math.PI, 0), sp = rand(2, 9);
    w.fx.add({ type: 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.08, r: rand(5, 12), color: choice(['#ff8a2a', '#ffcc55', '#ff4422', '#fff1b0']), life: randi(25, 50), add: true });
  }
  // pilar de fogo
  w.fx.add({ type: 'custom', x, y: GROUND, life: 50, draw: (ctx, p, k) => {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
    const hgt = 260 * Math.sin(Math.min(1, k * 3) * Math.PI / 2) * s;
    const g = ctx.createLinearGradient(0, p.y, 0, p.y - hgt);
    g.addColorStop(0, 'rgba(255,240,180,0.9)'); g.addColorStop(0.4, 'rgba(255,120,20,0.7)'); g.addColorStop(1, 'rgba(255,40,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y - hgt / 2, 70 * s * (1 - k * 0.5), hgt / 2, 0, 0, TAU); ctx.fill();
  } });
  SFX.play('explosion'); SFX.play('fire');
  w.shake(16);
}

function drawDog(ctx, x, y, facing, col, t, rise = 1) {
  ctx.save();
  ctx.translate(x, y + (1 - rise) * 50);
  ctx.scale(facing * 1.1, 1.1);
  if (rise < 1) { ctx.beginPath(); ctx.rect(-80, -100, 160, 100 - (1 - rise) * 50 + 0); ctx.clip(); }
  const body = col === 'white' ? '#eef0f6' : '#17141f';
  const sh = col === 'white' ? '#a7aac0' : '#05040a';
  const run = t * 0.55;
  ctx.lineCap = 'round';
  const leg = (bx, ph, c) => {
    const a = Math.sin(run + ph) * 0.8;
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.moveTo(bx, -26); ctx.lineTo(bx + Math.sin(a) * 16, -26 + Math.cos(a) * 24); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(bx, -26); ctx.lineTo(bx + Math.sin(a) * 16, -26 + Math.cos(a) * 24); ctx.stroke();
  };
  leg(-18, 0, sh); leg(14, Math.PI, sh);
  // cauda
  ctx.fillStyle = body; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-28, -34); ctx.quadraticCurveTo(-50, -44 + Math.sin(run) * 6, -56, -30); ctx.quadraticCurveTo(-44, -34, -28, -28); ctx.fill(); ctx.stroke();
  // corpo
  ctx.beginPath(); ctx.ellipse(-2, -34, 32, 14, -0.05, 0, TAU); ctx.fill(); ctx.stroke();
  // peito/pescoço
  ctx.beginPath(); ctx.ellipse(24, -42, 13, 15, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
  // cabeça
  ctx.beginPath(); ctx.moveTo(26, -58); ctx.lineTo(54, -50); ctx.lineTo(56, -44); ctx.lineTo(34, -38); ctx.quadraticCurveTo(20, -42, 22, -54); ctx.closePath(); ctx.fill(); ctx.stroke();
  // orelhas
  ctx.beginPath(); ctx.moveTo(28, -57); ctx.lineTo(30, -72); ctx.lineTo(37, -57); ctx.fill(); ctx.stroke();
  // marcas tribais
  ctx.strokeStyle = col === 'white' ? '#2a2440' : '#e8e4ff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-20, -40); ctx.lineTo(-8, -30); ctx.lineTo(4, -40); ctx.stroke();
  // olho
  ctx.fillStyle = col === 'white' ? '#3a2aff' : '#ffd23a';
  ctx.beginPath(); ctx.arc(40, -51, 2, 0, TAU); ctx.fill();
  leg(-10, Math.PI * 0.5, body); leg(22, Math.PI * 1.5, body);
  ctx.restore();
}

function drawNue(ctx, x, y, facing, t) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(facing, 1);
  const flap = Math.sin(t * 0.5);
  const wing = (sgn, c) => {
    ctx.save(); ctx.rotate(sgn * (0.2 + flap * 0.5));
    ctx.fillStyle = c; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -60 * sgn, -80, -40 * sgn);
    for (let i = 0; i < 5; i++) ctx.lineTo(-80 + i * 14, (-40 + i * 9 + (i % 2) * 8) * sgn);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  };
  wing(1, '#1a1726');
  // corpo
  ctx.fillStyle = '#26223a'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 16, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
  // máscara
  ctx.fillStyle = '#e8e2d6';
  ctx.beginPath(); ctx.ellipse(22, -6, 12, 11, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(26, -8, 2.5, 4, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(18, -8, 2.5, 4, 0, 0, TAU); ctx.fill();
  // garras
  ctx.strokeStyle = '#d6b44a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-4, 14); ctx.lineTo(4, 28); ctx.moveTo(6, 14); ctx.lineTo(14, 28); ctx.stroke();
  wing(-1, '#2c2840');
  // aura elétrica
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 70);
  g.addColorStop(0, 'rgba(255,230,100,0.35)'); g.addColorStop(1, 'rgba(255,200,50,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fill();
  ctx.restore();
}

class Projectile {
  constructor(owner, type, opts) {
    const def = PROJ[type];
    this.def = def; this.type = type; this.owner = owner;
    this.facing = owner.facing;
    this.x = opts.x; this.y = opts.y; this.vx = 0; this.vy = 0;
    this.t = 0; this.hitCount = 0; this.lastHit = -99; this.dead = false;
    this.w = def.w; this.h = def.h;
    def.init(this, opts);
  }
  box() { return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h }; }
  update(w) {
    this.t++;
    this.x += this.vx; this.y += this.vy;
    if (this.def.update) this.def.update(this, w);
    if (this.t > this.def.life || this.x < -150 || this.x > W + 150) this.kill(w);
  }
  kill(w) { if (this.dead) return; this.dead = true; if (this.def.onEnd) this.def.onEnd(this, w); }
  draw(ctx) { this.def.draw(ctx, this); }
}
