// ===== Sistema de partículas e efeitos visuais =====
class FX {
  constructor() { this.list = []; }
  add(p) {
    p.t = 0;
    p.life = p.life || 30;
    p.layer = p.layer || 'front';
    if (p.vx === undefined) p.vx = 0;
    if (p.vy === undefined) p.vy = 0;
    this.list.push(p);
    return p;
  }
  clear() { this.list.length = 0; }
  update() {
    for (const p of this.list) {
      p.t++;
      p.x += p.vx; p.y += p.vy;
      if (p.g) p.vy += p.g;
      if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
      if (p.update) p.update(p);
    }
    this.list = this.list.filter(p => p.t < p.life);
    if (this.list.length > 1400) this.list.splice(0, this.list.length - 1400);
  }
  draw(ctx, layer) {
    for (const p of this.list) {
      if (p.layer !== layer) continue;
      const k = p.t / p.life; // 0 -> 1
      ctx.save();
      if (p.add) ctx.globalCompositeOperation = 'lighter';
      switch (p.type) {
        case 'spark': {
          const len = (p.len || 14) * (1 - k);
          const sp = Math.hypot(p.vx, p.vy) || 1;
          ctx.strokeStyle = p.color; ctx.lineWidth = (p.w || 3) * (1 - k * 0.7); ctx.lineCap = 'round';
          ctx.globalAlpha = 1 - k;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx / sp * len, p.y - p.vy / sp * len); ctx.stroke();
          break;
        }
        case 'dot': {
          const r = (p.r || 4) * (p.grow ? (1 + k * p.grow) : (1 - k));
          ctx.globalAlpha = (p.alpha || 1) * (1 - k);
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.1, r), 0, TAU); ctx.fill();
          break;
        }
        case 'glow': {
          const r = (p.r || 30) * (p.grow ? (1 + k * p.grow) : 1);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, p.color); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = (p.alpha || 1) * (1 - k);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
          break;
        }
        case 'smoke': {
          const r = (p.r || 10) * (1 + k * (p.grow || 1.5));
          ctx.globalAlpha = (p.alpha || 0.5) * (1 - k);
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
          break;
        }
        case 'ring': {
          const r = lerp(p.r0 || 5, p.r1 || 80, easeOut(k));
          ctx.globalAlpha = (p.alpha || 1) * (1 - k);
          ctx.strokeStyle = p.color; ctx.lineWidth = (p.w || 4) * (1 - k) + 0.5;
          ctx.beginPath();
          if (p.squash) ctx.ellipse(p.x, p.y, r, r * p.squash, 0, 0, TAU); else ctx.arc(p.x, p.y, r, 0, TAU);
          ctx.stroke();
          break;
        }
        case 'slash': {
          // Corte: linha afilada que aparece rápido e some
          const grow = Math.min(1, k * 4);
          const fade = k < 0.25 ? 1 : 1 - (k - 0.25) / 0.75;
          const len = p.len * grow;
          const cx = p.x, cy = p.y, ca = Math.cos(p.a), sa = Math.sin(p.a);
          const x1 = cx - ca * p.len / 2, y1 = cy - sa * p.len / 2;
          const x2 = x1 + ca * len, y2 = y1 + sa * len;
          const w = (p.w || 6) * fade;
          const nx = -sa * w, ny = ca * w;
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          ctx.globalAlpha = fade;
          ctx.fillStyle = p.edge || '#ff2a3a';
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(mx + nx * 1.6, my + ny * 1.6); ctx.lineTo(x2, y2); ctx.lineTo(mx - nx * 1.6, my - ny * 1.6); ctx.closePath(); ctx.fill();
          ctx.fillStyle = p.color || '#fff';
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(mx + nx * 0.6, my + ny * 0.6); ctx.lineTo(x2, y2); ctx.lineTo(mx - nx * 0.6, my - ny * 0.6); ctx.closePath(); ctx.fill();
          break;
        }
        case 'crescent': {
          ctx.globalAlpha = 1 - k;
          ctx.translate(p.x, p.y); ctx.rotate(p.a || 0);
          ctx.strokeStyle = p.color; ctx.lineWidth = (p.w || 5) * (1 - k * 0.5);
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(0, 0, p.r || 30, -1.1, 1.1); ctx.stroke();
          break;
        }
        case 'bolt': {
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = p.glowColor || p.color; ctx.lineWidth = (p.w || 3) * 3; ctx.lineJoin = 'round';
          ctx.globalAlpha = (1 - k) * 0.35;
          lightningPath(ctx, p.x, p.y, p.x2, p.y2, p.segs || 8, p.jitter || 12); ctx.stroke();
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = p.color; ctx.lineWidth = p.w || 3;
          lightningPath(ctx, p.x, p.y, p.x2, p.y2, p.segs || 8, p.jitter || 12); ctx.stroke();
          break;
        }
        case 'shard': {
          ctx.globalAlpha = 1 - k;
          ctx.translate(p.x, p.y); ctx.rotate((p.a || 0) + p.t * (p.spin || 0.2));
          ctx.fillStyle = p.color;
          const s = p.r || 5;
          ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.6, s); ctx.lineTo(-s * 0.6, s * 0.7); ctx.closePath(); ctx.fill();
          break;
        }
        case 'text': {
          const sc = p.t < 8 ? easeOutBack(p.t / 8) : 1;
          ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
          ctx.translate(p.x, p.y); ctx.scale(sc, sc);
          ctx.font = `${p.weight || 900} ${p.size || 28}px ${p.font || "'Bebas Neue', Impact, sans-serif"}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 5; ctx.strokeStyle = p.stroke || '#000'; ctx.strokeText(p.text, 0, 0);
          ctx.fillStyle = p.color || '#fff'; ctx.fillText(p.text, 0, 0);
          break;
        }
        case 'custom': p.draw(ctx, p, k); break;
      }
      ctx.restore();
    }
  }

  // ===== Efeitos prontos =====
  hitSpark(x, y, color, power = 1, dir = 1) {
    this.add({ type: 'glow', x, y, r: 40 * power, color: rgba(color, 0.9), life: 10, add: true });
    this.add({ type: 'glow', x, y, r: 16 * power, color: 'rgba(255,255,255,1)', life: 6, add: true });
    this.add({ type: 'ring', x, y, r0: 6, r1: 48 * power, color, w: 5, life: 14, add: true });
    const n = Math.floor(10 + 8 * power);
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, Math.PI) * 0.9 + (dir > 0 ? 0 : Math.PI);
      const sp = rand(4, 13) * power;
      this.add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: Math.random() < 0.4 ? '#fff' : color, len: rand(10, 26) * power, w: rand(2, 4), life: randi(10, 20), drag: 0.86, add: true });
    }
    // Estrela de impacto (estilo mangá)
    this.add({ type: 'custom', x, y, life: 7, a0: rand(0, TAU), pw: power, draw: (ctx, p, k) => {
      ctx.translate(p.x, p.y); ctx.rotate(p.a0);
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = '#fff';
      const R = 55 * p.pw * (0.6 + k);
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU, r = i % 2 ? R * 0.25 : R * (i % 4 ? 0.7 : 1);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill();
    } });
  }
  blockSpark(x, y, dir) {
    this.add({ type: 'glow', x, y, r: 30, color: 'rgba(140,200,255,0.9)', life: 8, add: true });
    for (let i = 0; i < 8; i++) {
      const a = rand(-0.9, 0.9) + (dir > 0 ? Math.PI : 0);
      this.add({ type: 'spark', x, y, vx: Math.cos(a) * rand(3, 8), vy: Math.sin(a) * rand(3, 8), color: '#bfe3ff', len: 12, w: 2, life: 12, drag: 0.85, add: true });
    }
    this.add({ type: 'custom', x, y, life: 10, dir, draw: (ctx, p, k) => {
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#9fd4ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x + p.dir * -6, p.y, 22 + k * 8, p.dir > 0 ? Math.PI - 1.2 : -1.2, p.dir > 0 ? Math.PI + 1.2 : 1.2); ctx.stroke();
    } });
  }
  dust(x, y, n = 6, dir = 0) {
    for (let i = 0; i < n; i++) {
      this.add({ type: 'smoke', x: x + rand(-10, 10), y: y - rand(0, 6), vx: rand(-1.5, 1.5) + dir * rand(0.5, 2.5), vy: rand(-1.2, -0.2), r: rand(4, 8), color: '#c9bba6', alpha: 0.45, life: randi(18, 32), layer: 'back', drag: 0.94 });
    }
  }
  explosion(x, y, color, size = 1) {
    this.add({ type: 'glow', x, y, r: 120 * size, color: rgba(color, 0.9), life: 22, add: true });
    this.add({ type: 'glow', x, y, r: 50 * size, color: '#ffffff', life: 12, add: true });
    this.add({ type: 'ring', x, y, r0: 10, r1: 160 * size, color, w: 10, life: 24, add: true });
    this.add({ type: 'ring', x, y, r0: 10, r1: 110 * size, color: '#fff', w: 4, life: 16, add: true });
    for (let i = 0; i < 30 * size; i++) {
      const a = rand(0, TAU), sp = rand(3, 16) * size;
      this.add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: Math.random() < 0.3 ? '#fff' : color, len: rand(15, 40), w: rand(2, 5), life: randi(14, 30), drag: 0.9, add: true });
    }
    for (let i = 0; i < 10 * size; i++) {
      this.add({ type: 'smoke', x: x + rand(-20, 20), y: y + rand(-20, 20), vx: rand(-2, 2), vy: rand(-2, 0.5), r: rand(10, 20) * size, color: 'rgba(40,30,40,1)', alpha: 0.5, life: randi(30, 50), grow: 2 });
    }
  }
}
