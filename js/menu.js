// ===== Menus, fundo animado e prévias =====

// ---------- Fundo animado do menu ----------
class MenuBG {
  constructor(canvas) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.t = 0; this.accent = '#7c4dff'; this.accentTarget = '#7c4dff'; this.acc = hexToRgb('#7c4dff');
    this.parts = Array.from({ length: 90 }, () => this.newPart(true));
    this.bolts = [];
  }
  newPart(init) {
    return { x: rand(0, W), y: init ? rand(0, H) : H + 20, vy: -rand(0.3, 1.4), vx: rand(-0.3, 0.3), r: rand(1, 4), ph: rand(0, TAU), hue: Math.random() };
  }
  setAccent(hex) { this.accentTarget = hex; }
  update() {
    this.t++;
    const tgt = hexToRgb(this.accentTarget);
    this.acc = this.acc.map((v, i) => lerp(v, tgt[i], 0.05));
    for (const p of this.parts) {
      p.x += p.vx + Math.sin(this.t * 0.01 + p.ph) * 0.3; p.y += p.vy;
      if (p.y < -20) Object.assign(p, this.newPart(false));
    }
    if (Math.random() < 0.012) this.bolts.push({ x: rand(100, W - 100), t: 0 });
    this.bolts.forEach(b => b.t++);
    this.bolts = this.bolts.filter(b => b.t < 10);
  }
  draw() {
    const ctx = this.ctx, t = this.t;
    const [r, g, b] = this.acc.map(Math.round);
    const acc = (a) => `rgba(${r},${g},${b},${a})`;
    let gr = ctx.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#06040c'); gr.addColorStop(0.6, '#0e0818'); gr.addColorStop(1, '#170a1a');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    // brilho central
    gr = ctx.createRadialGradient(640, 260, 10, 640, 260, 420);
    gr.addColorStop(0, acc(0.35)); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    // selo giratório
    ctx.save();
    ctx.translate(640, 260);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = acc(0.35); ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.rotate(t * 0.002 * (i % 2 ? -1 : 1) + i);
      ctx.beginPath(); ctx.arc(0, 0, 150 + i * 55, 0, TAU); ctx.stroke();
      const n = 12 + i * 6;
      for (let k = 0; k < n; k++) {
        ctx.save(); ctx.rotate(k / n * TAU);
        ctx.beginPath(); ctx.moveTo(150 + i * 55 - 6, 0); ctx.lineTo(150 + i * 55 + 6, 0); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.save(); ctx.rotate(-t * 0.003);
    ctx.font = "900 26px 'Noto Serif JP', serif"; ctx.fillStyle = acc(0.4); ctx.textAlign = 'center';
    const ring = '呪術廻戦領域展開術式反転';
    for (let k = 0; k < ring.length; k++) {
      ctx.save(); ctx.rotate(k / ring.length * TAU); ctx.fillText(ring[k], 0, -235); ctx.restore();
    }
    ctx.restore();
    ctx.font = "900 220px 'Noto Serif JP', serif"; ctx.fillStyle = acc(0.12 + Math.sin(t * 0.03) * 0.04);
    ctx.textBaseline = 'middle'; ctx.fillText('呪', 0, 10);
    ctx.restore();
    // partículas de energia
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of this.parts) {
      const a = 0.4 + Math.sin(t * 0.05 + p.ph) * 0.3;
      ctx.fillStyle = p.hue < 0.7 ? acc(a) : `rgba(255,60,90,${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      ctx.fillStyle = p.hue < 0.7 ? acc(a * 0.15) : `rgba(255,60,90,${a * 0.15})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, TAU); ctx.fill();
    }
    // raios
    for (const bo of this.bolts) {
      ctx.strokeStyle = `rgba(255,255,255,${1 - bo.t / 10})`; ctx.lineWidth = 2;
      lightningPath(ctx, bo.x, 0, bo.x + rand(-80, 80), rand(150, 300), 10, 25); ctx.stroke();
      ctx.strokeStyle = acc(0.6 * (1 - bo.t / 10)); ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.restore();
    // fumaça no chão
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const x = ((t * (0.4 + i * 0.1) + i * 260) % (W + 400)) - 200;
      const gg = ctx.createRadialGradient(x, H, 10, x, H, 260);
      gg.addColorStop(0, acc(0.18)); gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.fillRect(x - 260, H - 260, 520, 260);
    }
    ctx.restore();
    // vinheta
    gr = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 650);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.75)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  }
}

// ---------- Prévia animada de personagem (usa um mini-mundo) ----------
class CharPreview {
  constructor(canvas, side) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.side = side; this.ch = null; this.t = 0; this.zoom = 330;
  }
  setChar(ch, demo = true) {
    if (this.ch === ch) return;
    this.ch = ch; this.demo = demo; this.hold = false;
    const w = new World({});
    w.ceRegen = false;
    this.input = { held: {}, pressed: {}, poll() {} };
    const dummyIn = { held: {}, pressed: {}, poll() {} };
    const fx = this.side === 0 ? 220 : 740;
    this.f = new Fighter(ch, this.side, this.input);
    this.dummy = new Fighter(ch, 1 - this.side, dummyIn);
    this.f.reset(fx, this.side === 0 ? 1 : -1);
    this.dummy.reset(this.side === 0 ? 2000 : -1000, 1);
    this.dummy.hidden = true;
    this.f.opp = this.dummy; this.dummy.opp = this.f;
    w.fighters = [this.f, this.dummy];
    this.w = w; this.t = 0; this.step = 0;
    this.f.setState('intro');
    for (let i = 0; i < 6; i++) w.fx.add({ type: 'ring', x: fx, y: GROUND - 90, r0: 10 + i * 10, r1: 200, color: ch.color, w: 4, life: 20 + i * 3, add: true });
  }
  update() {
    if (!this.f) return;
    this.t++;
    const inp = this.input;
    for (const b of BUTTONS) { inp.pressed[b] = false; inp.held[b] = false; }
    if (this.t === 50 && !this.hold) this.f.setState('idle');
    if (this.demo && !this.hold && this.t > 60 && this.f.actionable() && this.t % 45 === 0) {
      const seq = ['light', 'medium', 'sp1', 'light', 'sp2', 'medium'];
      inp.pressed[seq[this.step % seq.length]] = true;
      this.step++;
    }
    this.f.ce = 50;
    this.w.update();
    this.f.x = lerp(this.f.x, this.side === 0 ? 220 : 740, 0.08);
  }
  draw() {
    const ctx = this.ctx, cw = this.c.width, chh = this.c.height;
    ctx.clearRect(0, 0, cw, chh);
    if (!this.f) return;
    const s = chh / this.zoom;
    ctx.save();
    ctx.translate(cw / 2, chh - 20 * s);
    ctx.scale(s, s);
    ctx.translate(-(this.side === 0 ? 260 : 700), -GROUND);
    // chão brilhante
    const g = ctx.createRadialGradient(this.f.x, GROUND, 5, this.f.x, GROUND, 160);
    g.addColorStop(0, rgba(this.ch.color, 0.5)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(this.f.x, GROUND, 160, 30, 0, 0, TAU); ctx.fill();
    this.w.draw(ctx);
    ctx.restore();
  }
}

// ---------- Vitrine do menu principal ----------
class Showcase {
  constructor(canvas) {
    this.prev = new CharPreview(canvas, 0);
    this.idx = 0; this.t = 0;
    this.prev.setChar(CHARACTERS[0], true);
  }
  update() {
    this.t++;
    if (this.t % 330 === 0) { this.idx = (this.idx + 1) % CHARACTERS.length; this.prev.setChar(CHARACTERS[this.idx], true); }
    this.prev.update();
  }
  draw() { this.prev.draw(); }
  get ch() { return CHARACTERS[this.idx]; }
}

// ---------- Desenho de retratos em canvas pequenos ----------
function paintCard(canvas, ch, hover) {
  const ctx = canvas.getContext('2d');
  const cw = canvas.width, chh = canvas.height;
  ctx.clearRect(0, 0, cw, chh);
  const g = ctx.createLinearGradient(0, 0, 0, chh);
  g.addColorStop(0, shade(ch.color, -0.55)); g.addColorStop(1, '#07050c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, cw, chh);
  ctx.save();
  ctx.font = `900 ${chh * 0.55}px 'Noto Serif JP', serif`; ctx.fillStyle = rgba(ch.color, 0.18); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ch.kanji[0], cw / 2, chh * 0.45);
  ctx.restore();
  drawPortrait(ctx, ch, cw * 0.5, chh * 0.38, chh * 0.62, { pose: { fa1: 0.35, fa2: 1.9, ba1: 0.15, ba2: 1.6, torso: 0.05, head: 0.05 } });
}

function paintStageThumb(canvas, st) {
  const ctx = canvas.getContext('2d');
  const bg = cachedBg('stage_' + st.id, st.painter);
  ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
}
