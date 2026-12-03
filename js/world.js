// ===== Mundo da luta: simulação, colisões e desenho =====
class World {
  constructor(opts = {}) {
    this.fighters = [];
    this.projectiles = [];
    this.fx = new FX();
    this.frame = 0;
    this.hitstopT = 0;
    this.shakeAmt = 0;
    this.flash = null;
    this.scheduled = [];
    this.afterimages = [];
    this.stage = opts.stage || null;
    this.cine = null;
    this.inputEnabled = true;
    this.ceRegen = true;
    this.training = !!opts.training;
    this.onKO = opts.onKO || (() => {});
    this.banners = [];
    this.lastDomainEnd = -999;
  }

  // ---- utilidades usadas pelos golpes ----
  shake(n) { this.shakeAmt = Math.max(this.shakeAmt, n); }
  flashScreen(color, a) { this.flash = { color, a }; }
  schedule(frames, fn) { this.scheduled.push({ t: this.frame + frames, fn }); }
  spawnProjectile(owner, type, opts) { const p = new Projectile(owner, type, opts); this.projectiles.push(p); return p; }
  afterimage(f, color, alpha = 0.5, life = 16) {
    this.afterimages.push({ look: f.ch.look, pose: Object.assign({}, f.pose), x: f.x, y: f.y, facing: f.facing, color, alpha, life, t: 0 });
  }
  announce(f, text, kanji, color, big) {
    this.banners.push({ text, kanji, color, t: 0, life: big ? 60 : 50, side: f.side, big });
  }

  startSuper(f) {
    if (this.cine || f.ce < 100 || !f.isGrounded() || f.sealT > 0) return false;
    if (!f.opp || f.opp.hidden || f.opp.state === 'ko') return false;
    const def = SUPERS[f.ch.super];
    if (!def) return false;
    f.ce = 0;
    this.cine = new SuperSequence(this, f, def);
    return true;
  }

  // ---- resolução de golpes ----
  comboScale(t) { return Math.max(0.35, 1 - t.comboTaken * 0.09); }

  canBlock(t, level) {
    if (!['idle', 'walk', 'crouch', 'blockstun', 'land'].includes(t.state)) return false;
    if (!t.isGrounded()) return false;
    if (!this.inputEnabled) return false;
    if (!t.holdingBack()) return false;
    const crouch = t.input.held.down;
    if (level === 'low' && !crouch) return false;
    if (level === 'overhead' && crouch) return false;
    return true;
  }

  hit(attacker, target, hd, hx, hy, fromProj) {
    // hd: dados do golpe (move ou projétil)
    if (target.state === 'ko' || target.invuln > 0) return 'none';
    const dir = fromProj ? fromProj.facing : attacker.facing;
    const blocked = !hd.unblockable && this.canBlock(target, hd.level || 'mid');
    if (blocked) {
      const chip = Math.round((hd.chip !== undefined ? hd.chip : (hd.cost || fromProj ? 0.12 : 0)) * hd.damage);
      target.hp = Math.max(this.training ? 1 : 1, target.hp - chip);
      target.crouching = target.input.held.down;
      target.setState('blockstun'); target.stun = hd.blockstun || 10;
      target.vx = dir * (Math.abs(hd.kb || 3) * 0.7 + 1.5);
      if (!fromProj && Math.abs(target.x - (dir > 0 ? STAGE_R : STAGE_L)) < 10) attacker.vx = -dir * 3;
      target.ce = Math.min(100, target.ce + 2 * (target.ch.ceGain || 1));
      this.fx.blockSpark(hx, hy, dir);
      SFX.play('block');
      this.hitstopT = Math.max(this.hitstopT, 5);
      return 'block';
    }
    if (target.ch.armor && target.state === 'attack' && target.move && target.move.armor && !hd.unblockable) {
      // superarmadura: leva dano mas não é interrompido
      this.damage(attacker, target, Math.round(hd.damage * 0.8 * this.adaptK(target, fromProj ? 'p:' + fromProj.type : 'm:' + attacker.ch.id + ':' + hd.id)));
      target.flashT = 8; target.flashColor = '#ffb0b0';
      this.fx.hitSpark(hx, hy, hd.spark || attacker.ch.color, 0.8, dir);
      SFX.play('hit', 0.8);
      this.hitstopT = Math.max(this.hitstopT, 4);
      return 'hit';
    }
    const final = hd.multi ? (attacker.moveHits >= hd.multi) : fromProj ? (fromProj.hitCount >= (hd.hits || 1)) : true;
    let dmg = Math.round(hd.damage * this.comboScale(target) * this.adaptK(target, fromProj ? 'p:' + fromProj.type : 'm:' + attacker.ch.id + ':' + hd.id));
    this.damage(attacker, target, dmg);
    const inCombo = target.state === 'hitstun' || target.state === 'domainStun';
    target.comboTaken++;
    attacker.comboShow = target.comboTaken; attacker.comboShowT = 70;
    if (target.state !== 'ko') {
      target.crouching = target.input.held.down && target.isGrounded() && target.state !== 'attack';
      target.setState('hitstun'); target.stun = hd.hitstun || 15;
      target.move = null; target.trail = [];
      const kb = final && hd.finalKb !== undefined ? hd.finalKb : hd.kb || 3;
      target.vx = dir * kb;
      const launch = final && hd.finalLaunch !== undefined ? hd.finalLaunch : hd.launch;
      if (launch || !target.isGrounded()) {
        target.vy = launch || Math.min(target.vy, -5);
        target.airborne = true; target.y = Math.min(target.y, GROUND - 1);
        target.knockLaunch = true;
      } else target.knockLaunch = false;
      if (hd.knockdown && !target.airborne && final) { target.vy = -4; target.airborne = true; target.y = GROUND - 1; target.knockLaunch = true; }
    }
    target.flashT = 8; target.flashColor = '#ffffff';
    attacker.ce = Math.min(100, attacker.ce + 5 * (attacker.ch.ceGain || 1));
    target.ce = Math.min(100, target.ce + 3 * (target.ch.ceGain || 1));
    const power = hd.power || 1;
    const col = hd.spark || attacker.ch.color;
    this.fx.hitSpark(hx, hy, col, power, dir);
    this.specialHitFx(hd.hitFx, hx, hy, dir, target);
    SFX.play(hd.hitSfx || 'hit', power);
    this.hitstopT = Math.max(this.hitstopT, hd.hitstop || Math.round(4 + power * 4));
    this.shake(3 + power * 4);
    if (inCombo && target.comboTaken >= 2) {
      // nada extra: o HUD mostra o combo
    }
    return 'hit';
  }

  specialHitFx(kind, x, y, dir, target) {
    if (kind === 'blackFlash') {
      this.flashScreen('#000000', 0.85);
      this.invertT = 6;
      for (let i = 0; i < 10; i++) {
        const a = rand(0, TAU), L = rand(60, 180);
        this.fx.add({ type: 'bolt', x, y, x2: x + Math.cos(a) * L, y2: y + Math.sin(a) * L, color: '#000000', glowColor: '#ff1a2a', w: 4, segs: 7, jitter: 14, life: 16 });
        this.fx.add({ type: 'bolt', x, y, x2: x + Math.cos(a) * L * 0.8, y2: y + Math.sin(a) * L * 0.8, color: '#ff2a3a', glowColor: '#ff0010', w: 1.5, segs: 6, jitter: 12, life: 12, add: true });
      }
      this.fx.add({ type: 'ring', x, y, r0: 10, r1: 160, color: '#ff1a2a', w: 10, life: 20, add: true });
      this.shake(18);
    } else if (kind === 'cleave') {
      for (let i = 0; i < 2; i++) this.fx.add({ type: 'slash', x: x + rand(-20, 20), y: y + rand(-30, 30), a: rand(0, Math.PI), len: rand(70, 120), w: 4, color: '#fff', edge: '#ff2244', life: 12, add: true });
    } else if (kind === 'pierce') {
      this.fx.add({ type: 'slash', x, y, a: dir > 0 ? 0 : Math.PI, len: 160, w: 5, color: '#ffffff', edge: '#9ab0ff', life: 14, add: true });
    }
  }

  // Mahoraga: a roda gira e ele se adapta a golpes repetidos (menos dano)
  adaptK(t, key, cap = 4) {
    if (!t.ch.adapt) return 1;
    const n = (t.adapt[key] || 0) + 1;
    t.adapt[key] = n;
    const lvl = Math.min(cap, Math.floor(n / 3)), prev = Math.min(cap, Math.floor((n - 1) / 3));
    if (lvl > prev) {
      t.wheelSpin = 45;
      SFX.play('gong');
      this.fx.add({ type: 'text', x: t.x, y: t.y - 230 * t.ls, text: 'ADAPTAÇÃO ' + (lvl * 15) + '%', size: 22, color: '#ffe9a0', life: 55, vy: -0.6 });
      this.fx.add({ type: 'ring', x: t.x, y: t.y - 200 * t.ls, r0: 10, r1: 70, color: '#ffe9a0', w: 5, life: 22, add: true });
    }
    return 1 - lvl * 0.15;
  }

  damage(attacker, target, dmg) {
    target.hp -= dmg;
    if (this.training && target.side === 1) { if (target.hp < 1) target.hp = 1; }
    if (target.hp <= 0) { target.hp = 0; this.ko(attacker, target); }
  }

  ko(attacker, target) {
    if (target.state === 'ko') return;
    target.setState('ko');
    target.vy = -9; target.vx = attacker.facing * 6; target.airborne = true; target.y = Math.min(target.y, GROUND - 1);
    target.move = null;
    this.onKO(target, attacker);
  }

  // usado por golpes atrasados, domínios e supers
  applyRawHit(attacker, target, o) {
    if (target.state === 'ko') return;
    const c = this.cine;
    if (!o._mirror && c && c.isDomain() && target === c.o && c.extras.length) {
      for (const x of c.extras) if (x.state !== 'ko') this.applyRawHit(attacker, x, Object.assign({}, o, { _mirror: true, silent: true, x: undefined, y: undefined, power: (o.power || 1) * 0.7 }));
    }
    const hx = target.x, hy = target.y - 90 * target.ls;
    this.damage(attacker, target, Math.round(o.damage * this.adaptK(target, 'r:' + attacker.ch.id, 2)));
    target.flashT = 8; target.flashColor = o.flashColor || '#ffffff';
    if (o.keepState) {
      if (target.state !== 'ko') target.comboTaken++;
    } else if (target.state !== 'ko') {
      target.setState('hitstun'); target.stun = o.hitstun || 20; target.move = null;
      target.vx = attacker.facing * (o.kb || 4);
      if (o.launch) { target.vy = o.launch; target.airborne = true; target.y = Math.min(target.y, GROUND - 1); target.knockLaunch = true; }
      target.comboTaken++;
    }
    attacker.comboShow = target.comboTaken; attacker.comboShowT = 70;
    if (!o.noSpark) this.fx.hitSpark(o.x || hx, o.y || hy, o.spark || attacker.ch.color, o.power || 1, attacker.facing);
    if (!o.silent) SFX.play(o.sfx || 'hit', o.power || 1);
    this.shake(3 + (o.power || 1) * 3);
  }

  // ---- atualização ----
  update() {
    this.frame++;
    if (this.flash) { this.flash.a -= 0.05; if (this.flash.a <= 0) this.flash = null; }
    if (this.invertT > 0) this.invertT--;
    this.shakeAmt *= 0.86; if (this.shakeAmt < 0.3) this.shakeAmt = 0;
    for (const b of this.banners) b.t++;
    this.banners = this.banners.filter(b => b.t < b.life);
    for (const a of this.afterimages) a.t++;
    this.afterimages = this.afterimages.filter(a => a.t < a.life);

    if (this.hitstopT > 0) { this.hitstopT--; this.fx.update(); return; }
    if (this.cine) {
      this.cine.update();
      this.fx.update();
      this.runScheduled();
      if (this.cine.done) { this.cine = null; this.lastDomainEnd = this.frame; }
      return;
    }

    for (const f of this.fighters) f.update(this);
    for (let i = 0; i < this.fighters.length; i++)
      for (let j = i + 1; j < this.fighters.length; j++) this.pushApart(this.fighters[i], this.fighters[j]);

    // projéteis
    for (const p of this.projectiles) p.update(this);
    this.projectileClash();
    for (const p of this.projectiles) {
      if (p.dead) continue;
      if (p.hitCount >= (p.def.hits || 1)) continue;
      if (p.t - p.lastHit < (p.def.interval || 1)) continue;
      const pb = p.box();
      let t = null, hb = null;
      for (const c of this.fighters) {
        if (c.team === p.owner.team) continue;
        const cb = c.hurtbox();
        if (cb && boxOverlap(pb, cb)) { t = c; hb = cb; break; }
      }
      if (t) {
        p.hitCount++; p.lastHit = p.t;
        const hx = clamp(p.x, hb.x, hb.x + hb.w), hy = clamp(p.y, hb.y, hb.y + hb.h);
        const r = this.hit(p.owner, t, p.def, hx, hy, p);
        if (r === 'hit') { p.hitSomething = true; if (p.def.onHit) p.def.onHit(p, t, this); }
        if (r === 'block' && !p.def.pierce) { p.hitCount = 99; }
        if (p.hitCount >= (p.def.hits || 1) && !p.def.pierce) p.kill(this);
        else if (p.hitCount >= (p.def.hits || 1) && p.def.pierce) { /* continua atravessando */ }
      }
    }
    this.projectiles = this.projectiles.filter(p => !p.dead);

    // golpes corpo a corpo (resolvidos em conjunto para permitir trocas)
    const results = [];
    for (const f of this.fighters) {
      const hb = f.hitbox();
      if (!hb) continue;
      const m = f.move;
      const multi = m.multi || 1;
      if (!f.hitLog) f.hitLog = new Map();
      for (const t of this.fighters) {
        if (t === f || t.team === f.team) continue;
        const e = f.hitLog.get(t) || { n: 0, last: -99 };
        if (e.n >= multi) continue;
        if (e.n > 0 && f.moveFrame - e.last < (m.interval || 99)) continue;
        const tb = t.hurtbox();
        if (!tb || !boxOverlap(hb, tb)) continue;
        results.push([f, t, m, hb, tb, e]);
      }
    }
    for (const [f, t, m, hb, tb, e] of results) {
      e.n++; e.last = f.moveFrame; f.hitLog.set(t, e);
      f.moveHits = e.n; f.lastHitFrame = f.moveFrame;
      const hx = (Math.max(hb.x, tb.x) + Math.min(hb.x + hb.w, tb.x + tb.w)) / 2;
      const hy = (Math.max(hb.y, tb.y) + Math.min(hb.y + hb.h, tb.y + tb.h)) / 2;
      const r = this.hit(f, t, m, hx, hy, null);
      if (r !== 'none') f.moveHit = true;
      if (r === 'hit' && m.onHit) m.onHit(f, t, this);
    }

    this.runScheduled();
    this.fx.update();
  }

  runScheduled() {
    const due = this.scheduled.filter(s => s.t <= this.frame);
    this.scheduled = this.scheduled.filter(s => s.t > this.frame);
    for (const s of due) s.fn();
  }

  pushApart(a, b) {
    if (a.hidden || b.hidden) return;
    if (a.state === 'ko' || b.state === 'ko' || a.state === 'knockdown' || b.state === 'knockdown') return;
    const minD = 44;
    const dx = b.x - a.x;
    if (Math.abs(dx) < minD && Math.abs(a.y - b.y) < 110) {
      const push = (minD - Math.abs(dx)) / 2;
      const s = dx === 0 ? (a.facing > 0 ? 1 : -1) : Math.sign(dx);
      a.x -= s * push; b.x += s * push;
      const L = (f) => f.bounds ? f.bounds[0] : STAGE_L, R = (f) => f.bounds ? f.bounds[1] : STAGE_R;
      if (a.x < L(a)) { b.x += L(a) - a.x; a.x = L(a); }
      if (b.x < L(b)) { a.x += L(b) - b.x; b.x = L(b); }
      if (a.x > R(a)) { b.x -= a.x - R(a); a.x = R(a); }
      if (b.x > R(b)) { a.x -= b.x - R(b); b.x = R(b); }
    }
  }

  projectileClash() {
    const ps = this.projectiles;
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j];
      if (a.dead || b.dead || a.owner === b.owner) continue;
      if (!boxOverlap(a.box(), b.box())) continue;
      const pa = a.def.priority || 1, pb = b.def.priority || 1;
      const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      this.fx.explosion(x, y, '#ffffff', 0.6);
      SFX.play('explosion');
      this.shake(8);
      if (pa <= pb) a.kill(this);
      if (pb <= pa) b.kill(this);
    }
  }

  // ---- desenho ----
  draw(ctx) {
    ctx.save();
    if (this.shakeAmt > 0) ctx.translate(rand(-1, 1) * this.shakeAmt, rand(-1, 1) * this.shakeAmt);

    const cine = this.cine;
    if (cine && cine.coversStage()) {
      if (cine.revealK() < 1 && this.stage) this.stage.draw(ctx, this.frame, this.scroll || 0);
      cine.drawBg(ctx);
    } else if (this.stage) this.stage.draw(ctx, this.frame, this.scroll || 0);
    if (cine && !cine.coversStage()) cine.drawBg(ctx);

    this.fx.draw(ctx, 'back');
    for (const a of this.afterimages) {
      const k = a.t / a.life;
      drawFighterBody(ctx, a.look, a.pose, a.x, a.y, a.facing, DRAW_SCALE, { silhouette: a.color, alpha: a.alpha * (1 - k) });
    }
    // quem está atacando fica na frente
    const fs = [...this.fighters].sort((p, q) => (p.state === 'attack' || p.state === 'super' ? 1 : 0) - (q.state === 'attack' || q.state === 'super' ? 1 : 0));
    for (const f of fs) f.draw(ctx, this);
    for (const p of this.projectiles) p.draw(ctx);
    this.fx.draw(ctx, 'front');
    if (cine) cine.drawFront(ctx);
    ctx.restore();

    if (this.invertT > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    if (this.flash) {
      ctx.save(); ctx.globalAlpha = clamp(this.flash.a, 0, 1); ctx.fillStyle = this.flash.color; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    // faixas de anúncio de técnicas
    for (const b of this.banners) this.drawBanner(ctx, b);
  }

  drawBanner(ctx, b) {
    const k = b.t / b.life;
    const appear = Math.min(1, b.t / 8);
    const alpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    const y = b.big ? 175 : 150;
    ctx.save();
    ctx.globalAlpha = alpha;
    const x = b.side === 0 ? lerp(-300, 40, easeOut(appear)) : lerp(W + 300, W - 40, easeOut(appear));
    ctx.textAlign = b.side === 0 ? 'left' : 'right';
    ctx.font = `900 ${b.big ? 64 : 22}px 'Noto Serif JP', serif`;
    ctx.fillStyle = rgba(b.color, 0.35);
    ctx.fillText(b.kanji, x, y - (b.big ? 0 : 26));
    ctx.font = `${b.big ? 54 : 34}px 'Bebas Neue', Impact, sans-serif`;
    ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.strokeText(b.text, x, y + 10);
    ctx.fillStyle = b.color; ctx.fillText(b.text, x, y + 10);
    ctx.restore();
  }
}
