// ===== Expansões de Domínio e Técnicas Máximas =====
const T_ACT = 40, T_CUT = 105, T_OUT = 24;

const SUPER_POSES = {
  gojoSign: { torso: 0.0, head: -0.1, fa1: 2.0, fa2: 1.1, ba1: -0.15, ba2: 0.5, fl1: 0.15, fl2: -0.1, bl1: -0.15, bl2: 0.05 },
  sukunaSign: { torso: 0.05, head: 0.05, fa1: 1.15, fa2: 1.45, ba1: 1.2, ba2: 1.35, fl1: 0.3, fl2: -0.3, bl1: -0.3, bl2: 0.05 },
  megumiSign: { torso: 0.1, head: 0.0, fa1: 1.05, fa2: 1.6, ba1: 1.15, ba2: 1.5, fl1: 0.35, fl2: -0.4, bl1: -0.3, bl2: 0.05 },
  power: { torso: 0.25, head: -0.2, fa1: 0.4, fa2: 2.4, ba1: 0.5, ba2: 2.3, fl1: 0.55, fl2: -0.7, bl1: -0.5, bl2: 0.0 },
  punch: { torso: 0.5, head: -0.2, fa1: 1.6, fa2: 0, ba1: -0.5, ba2: 1.0, fl1: 0.8, fl2: -0.9, bl1: -0.5, bl2: 0.1 },
  punch2: { torso: 0.45, head: -0.2, ba1: 1.6, ba2: 0, fa1: 0.2, fa2: 2.0, fl1: 0.6, fl2: -0.7, bl1: -0.5, bl2: 0.1 },
  kick: { torso: -0.4, head: 0.2, fl1: 1.9, fl2: 0, bl1: -0.2, bl2: 0, fa1: -0.3, fa2: 1.2, ba1: 0.6, ba2: 1.6 },
  windup: { torso: -0.25, head: -0.1, fa1: -0.8, fa2: 1.3, ba1: 1.1, ba2: 1.4, fl1: 0.5, fl2: -0.6, bl1: -0.4, bl2: 0.0 },
  slashUp: { torso: 0.2, head: -0.1, fa1: 2.6, fa2: 0.2, ba1: -0.4, ba2: 0.8, fl1: 0.7, fl2: -0.9, bl1: -0.5, bl2: 0.0 },
  slashDown: { torso: 0.5, head: -0.2, fa1: 0.9, fa2: 0.2, ba1: -0.5, ba2: 0.8, fl1: 0.8, fl2: -1.0, bl1: -0.6, bl2: 0.0 },
  sheathe: { torso: 0.15, head: 0.1, fa1: 0.3, fa2: 0.3, ba1: 0.4, ba2: 1.5, fl1: 0.35, fl2: -0.35, bl1: -0.3, bl2: 0.05 },
};

class SuperSequence {
  constructor(w, f, def) {
    this.w = w; this.f = f; this.o = f.opp; this.def = def;
    this.t = 0; this.phase = 'activate'; this.mt = 0; this.ot = 0; this.done = false; this.data = {};
    // outros inimigos (modo ondas): o domínio pega todo mundo
    this.extras = def.type === 'domain' ? w.fighters.filter(x => x !== f && x !== this.o && x.team !== f.team && x.state !== 'ko' && !x.hidden && x.x > -40 && x.x < W + 40) : [];
    f.setState('super'); f.move = null; f.trail = []; f.vx = 0;
    f.superPose = SUPER_POSES[def.signPose] || SUPER_POSES.power;
    f.superGlow = def.color;
    w.projectiles.forEach(p => p.kill(w));
    w.projectiles = [];
    SFX.play('domain');
    w.flashScreen(def.color, 0.6);
    w.shake(10);
    if (def.activate) def.activate(this);
  }
  isDomain() { return this.def.type === 'domain'; }
  coversStage() { return this.isDomain() && (this.phase === 'main' || this.phase === 'outro'); }
  revealK() {
    if (this.phase === 'main') return easeInOut(Math.min(1, this.mt / 34));
    if (this.phase === 'outro') return 1 - easeInOut(Math.min(1, this.ot / T_OUT));
    return 0;
  }

  update() {
    const w = this.w, f = this.f, o = this.o;
    this.t++;
    f.updatePose(w);
    if (this.phase === 'activate') {
      if (this.t % 2 === 0) {
        for (let i = 0; i < 3; i++) {
          const a = rand(0, TAU), d = rand(60, 160);
          const cx = f.x, cy = f.y - 90 * f.ls;
          w.fx.add({ type: 'spark', x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: -Math.cos(a) * 7, vy: -Math.sin(a) * 7, color: this.def.color, len: 22, w: 2, life: 14, add: true });
        }
      }
      if (this.t === 1) w.fx.add({ type: 'ring', x: f.x, y: f.y - 90 * f.ls, r0: 200, r1: 10, color: this.def.color, w: 6, life: 30, add: true });
      if (this.t >= T_ACT) { this.phase = 'cutin'; SFX.play('announce'); }
    } else if (this.phase === 'cutin') {
      if (this.t >= T_ACT + T_CUT) {
        this.phase = 'main'; this.mt = 0;
        w.shake(16); w.flashScreen('#ffffff', 0.8);
        if (this.isDomain()) {
          for (const x of [o, ...this.extras]) {
            x.setState('domainStun'); x.move = null; x.trail = []; x.vx = 0; x.vy = 0;
            if (x.airborne) { x.y = GROUND; x.airborne = false; }
          }
          SFX.startMusic('domain');
          w.fx.add({ type: 'ring', x: f.x, y: f.y - 90, r0: 20, r1: 900, color: this.def.color, w: 30, life: 34, add: true });
        }
        if (this.def.begin) this.def.begin(this);
      }
    } else if (this.phase === 'main') {
      this.mt++;
      if (this.isDomain() || this.data.locked) { if (o.state !== 'ko' && o.state !== 'hitstun') o.updatePose(w); }
      if (o.state === 'hitstun' || o.state === 'ko' || o.state === 'blockstun') o.update(w);
      for (const x of this.extras) { if (x.state === 'hitstun' || x.state === 'ko') x.update(w); else x.updatePose(w); }
      if (this.def.update) this.def.update(this, this.mt);
      if (this.mt >= this.def.duration || this.ending || (o.state === 'ko' && !o.airborne && this.mt > 20)) { this.phase = 'outro'; this.ot = 0; }
    } else if (this.phase === 'outro') {
      this.ot++;
      if (o.state !== 'domainStun') o.update(w); else o.updatePose(w);
      for (const x of this.extras) { if (x.state !== 'domainStun') x.update(w); else x.updatePose(w); }
      if (this.ot >= T_OUT) this.finish();
    }
  }

  finish() {
    const f = this.f, o = this.o, w = this.w;
    this.done = true;
    f.superPose = null; f.superGlow = null; f.eyesOpen = false; f.hidden = false; f.weaponOverride = null;
    f.y = GROUND; f.vy = 0; f.airborne = false;
    f.x = clamp(f.x, STAGE_L, STAGE_R);
    if (f.state === 'super') f.setState('idle');
    for (const x of [o, ...this.extras]) if (x.state === 'domainStun') x.setState('knockdown');
    if (this.isDomain() && o.state !== 'ko') SFX.startMusic('fight');
    if (this.isDomain()) w.flashScreen('#ffffff', 0.5);
    if (this.def.end) this.def.end(this);
  }

  // Investida (Itadori / Toji): verifica bloqueio ao chegar no alvo
  rushDash(speed) {
    const f = this.f, o = this.o, w = this.w;
    if (this.data.contact) return true;
    const dx = o.x - f.x;
    f.facing = dx >= 0 ? 1 : -1;
    f.superPose = BASE_POSES.dash;
    f.x += f.facing * speed;
    if (w.frame % 2 === 0) w.afterimage(f, this.def.color, 0.5, 14);
    if (Math.abs(o.x - f.x) < 70 || this.mt > 40) {
      f.x = o.x - f.facing * 62;
      this.data.contact = true;
      const blocked = w.canBlock(o, 'mid') && o.state !== 'hitstun';
      if (blocked) {
        o.setState('blockstun'); o.stun = 26; o.vx = f.facing * 8; o.crouching = o.input.held.down;
        o.hp = Math.max(1, o.hp - 50);
        w.fx.blockSpark(o.x - f.facing * 20, o.y - 100, f.facing);
        w.fx.add({ type: 'text', x: o.x, y: o.y - 200, text: 'BLOQUEADO!', size: 30, color: '#9fd4ff', life: 50 });
        SFX.play('block'); w.shake(8);
        f.superPose = SUPER_POSES.punch;
        this.ending = true;
        return false;
      }
      o.setState('domainStun'); o.move = null; o.vx = 0; o.vy = 0;
      if (o.airborne) { o.y = GROUND; o.airborne = false; }
      this.data.locked = true;
      this.data.t0 = this.mt;
    }
    return this.data.contact;
  }

  drawBg(ctx) {
    const w = this.w;
    if (this.phase === 'activate' || this.phase === 'cutin') {
      const k = this.phase === 'activate' ? this.t / T_ACT : 1;
      ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.55 * k})`; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.restore();
      return;
    }
    if (this.isDomain()) {
      const r = this.revealK() * 1300;
      ctx.save();
      ctx.beginPath(); ctx.arc(this.f.x, this.f.y - 90, Math.max(1, r), 0, TAU); ctx.clip();
      this.def.drawBg(ctx, this, w.frame);
      ctx.restore();
      // anel na borda da expansão
      if (this.revealK() < 1) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = this.def.color; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(this.f.x, this.f.y - 90, r, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    } else if (this.def.drawBg) this.def.drawBg(ctx, this, w.frame);
  }

  drawFront(ctx) {
    if (this.phase === 'cutin') drawCutin(ctx, this, this.t - T_ACT);
    else if ((this.phase === 'main' || this.phase === 'outro') && this.def.drawFront) this.def.drawFront(ctx, this, this.w.frame);
    if (this.phase === 'main' && this.mt < 50 && this.isDomain()) {
      // título do domínio no canto
      const a = this.mt < 40 ? 1 : 1 - (this.mt - 40) / 10;
      ctx.save(); ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.font = "900 46px 'Noto Serif JP', serif"; ctx.fillStyle = rgba(this.def.color, 0.9);
      ctx.fillText(this.def.kanji, W / 2, 150);
      ctx.restore();
    }
  }
}

// ===== Cut-in cinematográfico =====
function drawCutin(ctx, s, tc) {
  const def = s.def, f = s.f;
  const inK = easeOut(Math.min(1, tc / 12));
  const outK = tc > T_CUT - 12 ? (tc - (T_CUT - 12)) / 12 : 0;
  const open = inK * (1 - easeIn(outK));
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${0.45 * open})`; ctx.fillRect(0, 0, W, H);
  const cy = 250, hh = 130 * open;
  ctx.beginPath();
  ctx.moveTo(0, cy - hh + 40); ctx.lineTo(W, cy - hh - 30); ctx.lineTo(W, cy + hh - 30); ctx.lineTo(0, cy + hh + 40); ctx.closePath();
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, shade(def.color, -0.35)); g.addColorStop(0.5, '#08060c'); g.addColorStop(1, '#000');
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  // linhas de velocidade
  const r = seeded(7);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const y = cy - 150 + r() * 300, len = 80 + r() * 300;
    const x = ((r() * W * 2 - tc * (25 + r() * 25)) % (W + len)) + W;
    ctx.strokeStyle = rgba(def.color, 0.15 + r() * 0.3); ctx.lineWidth = 1 + r() * 3;
    ctx.beginPath(); ctx.moveTo(x - W, y); ctx.lineTo(x - W + len, y - len * 0.07); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  // kanji gigante ao fundo
  ctx.font = "900 150px 'Noto Serif JP', serif"; ctx.textAlign = 'right';
  ctx.fillStyle = rgba(def.color, 0.13);
  ctx.fillText(def.kanji, W - 20 + tc * 0.6, cy + 60);
  // retrato
  const px = lerp(-200, 230, easeOutBack(Math.min(1, tc / 16))) - tc * 0.25;
  drawPortrait(ctx, f.ch, px, cy - 40, 210, { pose: SUPER_POSES[def.signPose] || SUPER_POSES.power, eyesOpen: def.eyes, t: tc, handGlow: def.color });
  ctx.restore();
  // borda luminosa
  ctx.strokeStyle = def.color; ctx.lineWidth = 3; ctx.globalAlpha = open;
  ctx.beginPath(); ctx.moveTo(0, cy - hh + 40); ctx.lineTo(W, cy - hh - 30); ctx.moveTo(0, cy + hh + 40); ctx.lineTo(W, cy + hh - 30); ctx.stroke();
  // textos
  const tx = lerp(W + 400, W - 50, easeOut(Math.min(1, Math.max(0, tc - 6) / 14))) - tc * 0.4;
  ctx.textAlign = 'right';
  ctx.font = "700 26px 'Rajdhani', sans-serif";
  ctx.fillStyle = '#ffffff';
  ctx.fillText(def.label, tx, cy - 50);
  ctx.font = "78px 'Bebas Neue', Impact, sans-serif";
  ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.strokeText(def.name, tx, cy + 20);
  const tg = ctx.createLinearGradient(0, cy - 40, 0, cy + 20);
  tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, def.color);
  ctx.fillStyle = tg; ctx.fillText(def.name, tx, cy + 20);
  ctx.font = "900 30px 'Noto Serif JP', serif"; ctx.fillStyle = def.color;
  ctx.fillText(def.kanji, tx, cy + 64);
  ctx.restore();
}

// ===== Fundos pré-renderizados =====
const BG_CACHE = {};
function cachedBg(key, painter) {
  if (!BG_CACHE[key]) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    painter(c.getContext('2d'));
    BG_CACHE[key] = c;
  }
  return BG_CACHE[key];
}

function paintShrine(ctx) {
  // céu de sangue
  let g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, '#0d0002'); g.addColorStop(0.55, '#4a0010'); g.addColorStop(1, '#b0142a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // lua
  g = ctx.createRadialGradient(480, 150, 30, 480, 150, 220);
  g.addColorStop(0, 'rgba(255,60,60,0.6)'); g.addColorStop(1, 'rgba(255,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(480, 150, 70, 0, TAU); ctx.fill();
  ctx.fillStyle = '#c0202e'; ctx.beginPath(); ctx.arc(500, 140, 66, 0, TAU); ctx.fill();
  // pilhas de crânios
  const r = seeded(666);
  for (let i = 0; i < 260; i++) {
    const side = i % 2 ? 1 : -1;
    const x = 480 + side * (170 + Math.pow(r(), 0.8) * 330);
    const hgt = Math.max(0, 140 - Math.abs(x - 480) * 0.22) * r();
    const y = GROUND - 10 - hgt;
    const s = 7 + r() * 6;
    ctx.fillStyle = `rgb(${150 + r() * 60},${110 + r() * 40},${100 + r() * 30})`;
    ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a0006';
    ctx.beginPath(); ctx.arc(x - s * 0.35, y, s * 0.25, 0, TAU); ctx.arc(x + s * 0.35, y, s * 0.25, 0, TAU); ctx.fill();
  }
  // santuário
  ctx.save();
  ctx.translate(480, GROUND - 10);
  ctx.fillStyle = '#120206';
  // base / boca
  ctx.fillRect(-150, -110, 300, 110);
  ctx.fillStyle = '#3a0010'; ctx.fillRect(-120, -95, 240, 80);
  ctx.fillStyle = '#e8dcc8';
  for (let i = 0; i < 12; i++) {
    const x = -115 + i * 20;
    ctx.beginPath(); ctx.moveTo(x, -95); ctx.lineTo(x + 10, -70); ctx.lineTo(x + 20, -95); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, -15); ctx.lineTo(x + 10, -38); ctx.lineTo(x + 20, -15); ctx.fill();
  }
  ctx.fillStyle = '#120206';
  // pilares
  for (const x of [-140, -90, 80, 130]) ctx.fillRect(x, -230, 12, 130);
  // telhados
  const roof = (y, w, h) => {
    ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(-w * 0.6, y - h * 0.3, -w * 0.3, y - h); ctx.lineTo(w * 0.3, y - h); ctx.quadraticCurveTo(w * 0.6, y - h * 0.3, w, y);
    ctx.quadraticCurveTo(w * 1.05, y - 18, w * 1.12, y - 26); ctx.lineTo(w * 0.9, y + 8); ctx.lineTo(-w * 0.9, y + 8); ctx.lineTo(-w * 1.12, y - 26); ctx.quadraticCurveTo(-w * 1.05, y - 18, -w, y); ctx.fill();
  };
  roof(-225, 230, 60);
  ctx.fillRect(-110, -320, 220, 90);
  roof(-310, 180, 55);
  // olhos do santuário
  ctx.fillStyle = '#ff2a3a';
  ctx.fillRect(-60, -290, 30, 6); ctx.fillRect(30, -290, 30, 6);
  // chifres de boi
  ctx.fillStyle = '#d8ccb6';
  ctx.beginPath(); ctx.moveTo(-40, -365); ctx.quadraticCurveTo(-110, -380, -130, -440); ctx.quadraticCurveTo(-90, -395, -30, -380); ctx.fill();
  ctx.beginPath(); ctx.moveTo(40, -365); ctx.quadraticCurveTo(110, -380, 130, -440); ctx.quadraticCurveTo(90, -395, 30, -380); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -370, 38, 26, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#120206';
  ctx.beginPath(); ctx.arc(-14, -372, 8, 0, TAU); ctx.arc(14, -372, 8, 0, TAU); ctx.fill();
  ctx.restore();
  // água de sangue
  g = ctx.createLinearGradient(0, GROUND, 0, H);
  g.addColorStop(0, '#3a000a'); g.addColorStop(1, '#0a0002');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.strokeStyle = 'rgba(255,60,80,0.25)'; ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) { const y = GROUND + 4 + i * 5; ctx.beginPath(); ctx.moveTo(r() * 300, y); ctx.lineTo(300 + r() * 660, y); ctx.stroke(); }
}

function paintVoid(ctx) {
  const g = ctx.createRadialGradient(480, 220, 20, 480, 220, 700);
  g.addColorStop(0, '#16305e'); g.addColorStop(0.35, '#061028'); g.addColorStop(1, '#000004');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = seeded(42);
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = `rgba(${200 + r() * 55},${220 + r() * 35},255,${r() * 0.8})`;
    ctx.fillRect(r() * W, r() * H, r() * 2 + 0.5, r() * 2 + 0.5);
  }
  // nebulosas
  for (let i = 0; i < 6; i++) {
    const x = r() * W, y = r() * H * 0.8, rad = 100 + r() * 200;
    const gg = ctx.createRadialGradient(x, y, 0, x, y, rad);
    gg.addColorStop(0, `rgba(${80 + r() * 100},${120 + r() * 100},255,0.15)`); gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);
  }
}

function paintGarden(ctx) {
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#030208'); g.addColorStop(0.6, '#120a28'); g.addColorStop(1, '#05030c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = seeded(9);
  // pilares de sombra
  for (let i = 0; i < 18; i++) {
    const x = r() * W, wdt = 20 + r() * 50, top = 60 + r() * 250;
    const gg = ctx.createLinearGradient(0, top, 0, GROUND);
    gg.addColorStop(0, 'rgba(10,5,25,0)'); gg.addColorStop(1, 'rgba(0,0,0,0.9)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.moveTo(x - wdt, GROUND);
    ctx.bezierCurveTo(x - wdt * 0.5, GROUND - 100, x + wdt, top + 80, x, top);
    ctx.bezierCurveTo(x + wdt * 0.3, top + 90, x + wdt * 1.2, GROUND - 80, x + wdt, GROUND); ctx.fill();
  }
  g = ctx.createLinearGradient(0, GROUND - 30, 0, H);
  g.addColorStop(0, '#000000'); g.addColorStop(1, '#0d0620');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND - 6, W, H);
}

// ===== Definições =====
const SUPERS = {
  infiniteVoid: {
    type: 'domain', label: 'EXPANSÃO DE DOMÍNIO', name: 'VAZIO INFINITO', kanji: '無量空処', color: '#5ec8ff', signPose: 'gojoSign', eyes: true, duration: 235,
    activate(s) { s.f.eyesOpen = true; },
    begin(s) { s.data.stars = Array.from({ length: 160 }, () => ({ a: rand(0, TAU), d: rand(0, 600), sp: rand(0.6, 1.6) })); },
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (mt < 200 && mt % 18 === 9) {
        w.applyRawHit(f, o, { damage: 22, keepState: true, noSpark: true, silent: true, flashColor: '#cfefff' });
        SFX.play('blue');
        for (let i = 0; i < 14; i++) {
          const a = rand(0, TAU);
          w.fx.add({ type: 'spark', x: o.x + Math.cos(a) * 200, y: o.y - 140 + Math.sin(a) * 200, vx: -Math.cos(a) * 16, vy: -Math.sin(a) * 16, color: choice(['#ffffff', '#9fe4ff']), len: 50, w: 1.5, life: 12, add: true });
        }
        w.fx.add({ type: 'text', x: o.x + rand(-40, 40), y: o.y - 180 - rand(0, 40), text: choice(['∞', '情報', '無限', '∞∞']), size: 22, font: "'Noto Serif JP', serif", color: '#bfefff', life: 30, vy: -1 });
      }
      if (mt === 200) { w.afterimage(f, '#5ec8ff', 0.6); f.x = clamp(o.x - f.facing * 70, STAGE_L, STAGE_R); f.superPose = SUPER_POSES.windup; SFX.play('heavyWhoosh'); }
      if (mt === 212) {
        f.superPose = SUPER_POSES.punch;
        w.applyRawHit(f, o, { damage: 80, hitstun: 30, kb: 11, launch: -11, power: 2, spark: '#5ec8ff' });
        w.fx.explosion(o.x, o.y - 100, '#5ec8ff', 1);
        w.flashScreen('#ffffff', 0.7);
      }
    },
    drawBg(ctx, s, t) {
      ctx.drawImage(cachedBg('void', paintVoid), 0, 0);
      const cx = 480, cy = 220;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      // estrelas em fluxo
      for (const st of s.data.stars || []) {
        st.d += st.sp * (st.d * 0.03 + 0.8);
        if (st.d > 750) st.d = rand(0, 20);
        const x1 = cx + Math.cos(st.a) * st.d, y1 = cy + Math.sin(st.a) * st.d;
        const L = st.d * 0.08;
        ctx.strokeStyle = `rgba(200,235,255,${Math.min(1, st.d / 300)})`; ctx.lineWidth = 1 + st.d / 400;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(st.a) * L, y1 - Math.sin(st.a) * L); ctx.stroke();
      }
      // horizonte de eventos
      const pulse = Math.sin(t * 0.05) * 6;
      let g = ctx.createRadialGradient(cx, cy, 90, cx, cy, 240 + pulse);
      g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(0.35, 'rgba(220,245,255,0.9)'); g.addColorStop(0.5, 'rgba(110,190,255,0.5)'); g.addColorStop(1, 'rgba(0,40,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 240 + pulse, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, 118, 0, TAU); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, 300, 40, -0.15, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,200,255,0.5)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(cx, cy, 330, 48, -0.15, t * 0.01, t * 0.01 + 4); ctx.stroke();
      // chão espelhado
      g = ctx.createLinearGradient(0, GROUND, 0, H);
      g.addColorStop(0, 'rgba(150,210,255,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.restore();
    },
    drawFront(ctx, s, t) {
      const o = s.o;
      if (s.phase !== 'main' || o.state !== 'domainStun') return;
      // sobrecarga de informação (glitch)
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = `rgba(${choice(['150,230,255', '255,255,255', '90,140,255'])},${rand(0.1, 0.35)})`;
        ctx.fillRect(o.x - 60 + rand(-20, 20), o.y - rand(0, 190), rand(40, 140), rand(2, 7));
      }
      ctx.restore();
    },
  },

  malevolentShrine: {
    type: 'domain', label: 'EXPANSÃO DE DOMÍNIO', name: 'SANTUÁRIO MALEVOLENTE', kanji: '伏魔御廚子', color: '#ff2244', signPose: 'sukunaSign', duration: 235,
    begin(s) { s.data.marks = []; },
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (mt < 205 && mt % 3 === 0) {
        const x = rand(0, W), y = rand(30, GROUND);
        w.fx.add({ type: 'slash', x, y, a: rand(0, Math.PI), len: rand(150, 520), w: rand(3, 6), color: '#fff', edge: '#ff1a3a', life: 14, add: true });
        if (s.data.marks.length < 60) s.data.marks.push({ x, y, a: rand(0, Math.PI), len: rand(30, 90) });
        if (mt % 6 === 0) SFX.play('slash');
      }
      if (mt < 205 && mt % 8 === 4) {
        const hx = o.x + rand(-25, 25), hy = o.y - rand(30, 160);
        w.fx.add({ type: 'slash', x: hx, y: hy, a: rand(0, Math.PI), len: 130, w: 5, color: '#fff', edge: '#ff1a3a', life: 10, add: true });
        w.applyRawHit(f, o, { damage: 9, keepState: true, power: 0.6, spark: '#ff2244', x: hx, y: hy, silent: true, flashColor: '#ff6a7a' });
        for (let i = 0; i < 3; i++) w.fx.add({ type: 'dot', x: hx, y: hy, vx: rand(-4, 4), vy: rand(-5, 1), g: 0.3, r: rand(2, 4), color: '#b0001a', life: 30 });
      }
      if (mt === 212) {
        const hx = o.x, hy = o.y - 100;
        w.fx.add({ type: 'slash', x: hx, y: hy, a: 0.75, len: 460, w: 10, color: '#fff', edge: '#ff0022', life: 26, add: true });
        w.fx.add({ type: 'slash', x: hx, y: hy, a: -0.75 + Math.PI, len: 460, w: 10, color: '#fff', edge: '#ff0022', life: 26, add: true });
        w.applyRawHit(f, o, { damage: 70, hitstun: 30, kb: 9, launch: -10, power: 2.2, spark: '#ff2244' });
        w.flashScreen('#ff0022', 0.5);
      }
    },
    drawBg(ctx, s, t) {
      ctx.drawImage(cachedBg('shrine', paintShrine), 0, 0);
      // marcas de corte permanentes
      ctx.save(); ctx.strokeStyle = 'rgba(255,200,200,0.35)'; ctx.lineWidth = 1.5;
      for (const m of s.data.marks || []) {
        ctx.beginPath(); ctx.moveTo(m.x - Math.cos(m.a) * m.len, m.y - Math.sin(m.a) * m.len); ctx.lineTo(m.x + Math.cos(m.a) * m.len, m.y + Math.sin(m.a) * m.len); ctx.stroke();
      }
      // névoa vermelha
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, GROUND - 80, 0, GROUND + 10);
      g.addColorStop(0, 'rgba(255,0,30,0)'); g.addColorStop(1, `rgba(255,30,60,${0.25 + Math.sin(t * 0.08) * 0.08})`);
      ctx.fillStyle = g; ctx.fillRect(0, GROUND - 80, W, 90);
      ctx.restore();
    },
  },

  shadowGarden: {
    type: 'domain', label: 'EXPANSÃO DE DOMÍNIO', name: 'JARDIM DAS SOMBRAS QUIMÉRICAS', kanji: '嵌合暗翳庭', color: '#8a7aff', signPose: 'megumiSign', duration: 235,
    begin(s) { s.data.ripples = []; s.data.eyes = Array.from({ length: 22 }, () => ({ x: rand(20, W - 20), y: rand(120, GROUND - 40), ph: rand(0, TAU) })); },
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (mt % 6 === 0) s.data.ripples.push({ x: rand(0, W), t: 0 });
      s.data.ripples.forEach(r => r.t++);
      s.data.ripples = s.data.ripples.filter(r => r.t < 60);
      if (mt < 200 && mt % 25 === 5) {
        // cão de sombra salta do chão
        const side = choice([-1, 1]);
        const sx = o.x + side * 160;
        SFX.play('howl');
        w.fx.add({ type: 'custom', x: sx, y: GROUND, life: 14, side, tx: o.x, layer: 'front', draw: (ctx, p, k) => {
          const x = lerp(p.x, p.tx, k), y = GROUND - Math.sin(k * Math.PI) * 110 - 30;
          drawDog(ctx, x, y + 40, -p.side, choice(['white', 'black']), w.frame, 1);
        } });
        w.schedule(13, () => {
          if (o.state === 'ko') return;
          w.applyRawHit(f, o, { damage: 26, keepState: true, power: 1, spark: '#8a7aff', flashColor: '#8a7aff' });
          for (let i = 0; i < 10; i++) w.fx.add({ type: 'smoke', x: o.x + rand(-30, 30), y: o.y - rand(20, 120), vy: -rand(0.5, 2), r: rand(6, 12), color: '#0a0518', alpha: 0.8, life: 26 });
        });
      }
      if (mt === 208) {
        SFX.play('explosion');
        w.fx.add({ type: 'custom', x: o.x, y: GROUND, life: 40, draw: (ctx, p, k) => {
          const h = 320 * Math.sin(Math.min(1, k * 2.5) * Math.PI / 2) * (1 - Math.max(0, k - 0.6) / 0.4);
          ctx.fillStyle = '#05020c'; ctx.strokeStyle = '#8a7aff'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(p.x - 120, GROUND);
          for (let i = 0; i <= 12; i++) { const xx = p.x - 120 + i * 20; ctx.lineTo(xx, GROUND - h * (0.6 + 0.4 * Math.sin(i * 1.7 + k * 10)) * Math.sin(i / 12 * Math.PI)); }
          ctx.lineTo(p.x + 120, GROUND); ctx.closePath(); ctx.fill(); ctx.stroke();
        } });
        w.schedule(8, () => { w.applyRawHit(f, o, { damage: 72, hitstun: 30, kb: 6, launch: -13, power: 2, spark: '#8a7aff' }); });
      }
    },
    drawBg(ctx, s, t) {
      ctx.drawImage(cachedBg('garden', paintGarden), 0, 0);
      ctx.save();
      // olhos nas sombras
      ctx.globalCompositeOperation = 'lighter';
      for (const e of s.data.eyes || []) {
        const a = Math.max(0, Math.sin(t * 0.04 + e.ph));
        ctx.fillStyle = `rgba(255,220,120,${a * 0.9})`;
        ctx.beginPath(); ctx.ellipse(e.x - 5, e.y, 3, 1.6 * a + 0.2, 0, 0, TAU); ctx.ellipse(e.x + 5, e.y, 3, 1.6 * a + 0.2, 0, 0, TAU); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      // ondulações no chão líquido
      for (const r of s.data.ripples || []) {
        const k = r.t / 60;
        ctx.strokeStyle = `rgba(138,122,255,${(1 - k) * 0.6})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(r.x, GROUND + 15, 20 + k * 90, 3 + k * 10, 0, 0, TAU); ctx.stroke();
      }
      // tentáculos de sombra prendendo o alvo
      const o = s.o;
      if (o.state === 'domainStun') {
        for (let i = 0; i < 5; i++) {
          const bx = o.x + (i - 2) * 16;
          const top = o.y - 50 - i % 3 * 30 - Math.sin(t * 0.1 + i) * 10;
          ctx.strokeStyle = '#000'; ctx.lineWidth = 9 - i % 2 * 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(bx, GROUND + 4);
          ctx.bezierCurveTo(bx + 30 * Math.sin(t * 0.07 + i), GROUND - 40, bx - 30, top + 30, o.x + Math.sin(i * 2) * 20, top);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(138,122,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
        }
      }
      ctx.restore();
    },
  },

  blackFlashRush: {
    type: 'rush', label: 'TÉCNICA MÁXIMA', name: 'KOKUSEN ININTERRUPTO', kanji: '黒閃', color: '#ff2a3a', signPose: 'power', duration: 140,
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (!s.rushDash(30)) return;
      const k = mt - s.data.t0;
      const hits = [4, 13, 22, 31, 40, 49];
      if (hits.includes(k)) {
        const i = hits.indexOf(k);
        w.afterimage(f, '#58a8ff', 0.5);
        const side = i % 2 ? -1 : 1;
        f.x = clamp(o.x - side * 60, STAGE_L, STAGE_R); f.facing = side;
        f.superPose = [SUPER_POSES.punch, SUPER_POSES.kick, SUPER_POSES.punch2][i % 3];
        w.applyRawHit(f, o, { damage: 18, keepState: true, power: 1.1, spark: '#58a8ff' });
      }
      if (k === 60) { f.superPose = SUPER_POSES.windup; f.facing = o.x >= f.x ? 1 : -1; SFX.play('heavyWhoosh'); w.fx.add({ type: 'ring', x: f.x, y: f.y - 100, r0: 120, r1: 5, color: '#ff1a2a', w: 5, life: 20, add: true }); }
      if (k === 78) {
        f.superPose = SUPER_POSES.punch;
        const hx = o.x - f.facing * 15, hy = o.y - 110;
        w.applyRawHit(f, o, { damage: 140, hitstun: 30, kb: 15, launch: -12, power: 2.4, spark: '#ff1a2a', sfx: 'blackFlash' });
        w.specialHitFx('blackFlash', hx, hy, f.facing, o);
        w.invertT = 10;
        w.hitstopT = 20;
        w.announce(f, 'KOKUSEN!', '黒閃', '#ff2a3a', true);
      }
      if (k === 105) s.ending = true;
    },
    drawBg(ctx, s, t) {
      if (s.phase !== 'main' && s.phase !== 'outro') return;
      const k = s.phase === 'outro' ? 1 - s.ot / T_OUT : Math.min(1, s.mt / 10);
      ctx.save();
      ctx.fillStyle = `rgba(10,0,4,${0.7 * k})`; ctx.fillRect(-20, -20, W + 40, H + 40);
      const o = s.o, cx = o.x, cy = o.y - 100;
      ctx.globalAlpha = k;
      const r = seeded(Math.floor(t / 2));
      for (let i = 0; i < 50; i++) {
        const a = r() * TAU, d1 = 120 + r() * 100, d2 = 700;
        ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,0.18)' : 'rgba(255,40,60,0.35)'; ctx.lineWidth = 1 + r() * 4;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * d1, cy + Math.sin(a) * d1); ctx.lineTo(cx + Math.cos(a) * d2, cy + Math.sin(a) * d2); ctx.stroke();
      }
      ctx.restore();
    },
  },

  sorcererKiller: {
    type: 'rush', label: 'RESTRIÇÃO CELESTIAL', name: 'ASSASSINO DE FEITICEIROS', kanji: '天与呪縛', color: '#c8ff9a', signPose: 'power', duration: 150,
    activate(s) { s.f.weaponOverride = 'katana'; },
    update(s, mt) {
      const w = s.w, f = s.f, o = s.o;
      if (!s.rushDash(34)) return;
      const k = mt - s.data.t0;
      if (k < 60 && k % 7 === 0) {
        w.afterimage(f, '#c8ff9a', 0.55);
        const side = choice([-1, 1]);
        f.x = clamp(o.x - side * rand(55, 85), STAGE_L, STAGE_R); f.facing = side;
        f.y = GROUND - (Math.random() < 0.3 ? rand(30, 80) : 0);
        f.superPose = choice([SUPER_POSES.slashUp, SUPER_POSES.slashDown]);
        const hx = o.x + rand(-15, 15), hy = o.y - rand(50, 150);
        w.fx.add({ type: 'slash', x: hx, y: hy, a: rand(-0.8, 0.8) + (Math.random() < 0.5 ? 0 : Math.PI / 2), len: 200, w: 5, color: '#fff', edge: '#9aff6a', life: 12, add: true });
        w.applyRawHit(f, o, { damage: 20, keepState: true, power: 1, spark: '#e8ffd8', x: hx, y: hy, sfx: 'slash' });
      }
      if (k === 64) {
        w.afterimage(f, '#c8ff9a', 0.6);
        f.y = GROUND;
        const side = o.x < W / 2 ? -1 : 1;
        f.x = clamp(o.x + side * 150, STAGE_L, STAGE_R); f.facing = -side;
        f.superPose = SUPER_POSES.slashDown;
        w.fx.add({ type: 'slash', x: W / 2, y: o.y - 100, a: 0.02, len: W * 1.3, w: 7, color: '#ffffff', edge: '#9aff6a', life: 40, add: true });
        SFX.play('slash');
      }
      if (k === 70) f.superPose = SUPER_POSES.sheathe;
      if (k === 84) {
        w.applyRawHit(f, o, { damage: 120, hitstun: 30, kb: 8, launch: -12, power: 2.2, spark: '#e8ffd8' });
        w.fx.add({ type: 'slash', x: o.x, y: o.y - 100, a: 0.02, len: 500, w: 14, color: '#ffffff', edge: '#ff2a3a', life: 24, add: true });
        w.flashScreen('#ffffff', 0.6);
        w.shake(18);
      }
      if (k === 110) s.ending = true;
    },
    drawBg(ctx, s, t) {
      if (s.phase !== 'main' && s.phase !== 'outro') return;
      const k = s.phase === 'outro' ? 1 - s.ot / T_OUT : Math.min(1, s.mt / 10);
      ctx.save();
      ctx.fillStyle = `rgba(6,8,6,${0.72 * k})`; ctx.fillRect(-20, -20, W + 40, H + 40);
      ctx.globalAlpha = k;
      const r = seeded(Math.floor(t / 2));
      for (let i = 0; i < 40; i++) {
        const y = r() * H, x = r() * W, L = 100 + r() * 400;
        ctx.strokeStyle = `rgba(220,255,200,${0.08 + r() * 0.2})`; ctx.lineWidth = 1 + r() * 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y); ctx.stroke();
      }
      ctx.restore();
    },
  },
};
