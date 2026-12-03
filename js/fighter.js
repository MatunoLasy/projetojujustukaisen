// ===== Lutador =====
const DRAW_SCALE = 1.25;
const GRAVITY = 0.85;

class Fighter {
  constructor(ch, side, input) {
    this.ch = ch; this.side = side; this.input = input; this.team = side;
    this.opp = null;
    this.reset(side === 0 ? 260 : 700, side === 0 ? 1 : -1);
  }
  get ls() { return this.ch.look.scale; }
  get S() { return DRAW_SCALE * this.ch.look.scale; }

  reset(x, facing) {
    this.x = x; this.y = GROUND; this.vx = 0; this.vy = 0;
    this.facing = facing;
    this.hp = this.ch.hp; this.maxHp = this.ch.hp; this.ghostHp = this.hp;
    this.ce = this.ce === undefined ? 0 : this.ce;
    this.state = 'idle'; this.stateTime = 0;
    this.move = null; this.moveFrame = 0;
    this.stun = 0; this.airborne = false;
    this.pose = makePose(this.ch.poses.stance);
    this.P = solvePose(this.pose);
    this.buf = {}; this.lastDir = { dir: 0, frame: -99 };
    this.cooldowns = {};
    this.trail = [];
    this.comboTaken = 0; this.comboShow = 0; this.comboShowT = 0;
    this.flashT = 0; this.invuln = 0;
    this.walkPhase = 0;
    this.eyesOpen = false; this.superPose = null; this.hidden = false;
    this.usedAirMove = false; this.knockLaunch = false;
    this.auraT = 0;
    this.adapt = {}; this.sealT = 0; this.wheelAng = 0; this.wheelSpin = 0;
  }

  setState(s) { this.state = s; this.stateTime = 0; }
  isGrounded() { return this.y >= GROUND - 0.01 && !this.airborne; }
  actionable() { return ['idle', 'walk', 'crouch', 'land'].includes(this.state); }
  holdingBack() {
    const h = this.input.held;
    return (this.facing > 0 && h.left && !h.right) || (this.facing < 0 && h.right && !h.left);
  }

  jointWorld(name) {
    const p = this.P[name];
    return [this.x + this.facing * p[0] * this.S, this.y + p[1] * this.S];
  }

  hurtbox() {
    if (this.state === 'knockdown' || this.state === 'getup' || this.state === 'ko' || this.hidden) return null;
    const ls = this.ls;
    let w = 46 * ls, h = 150 * ls, yOff = 0;
    if (this.state === 'crouch' || (this.state === 'attack' && this.move && this.move.base === 'crouch') ||
        (this.crouching && (this.state === 'blockstun' || this.state === 'hitstun'))) h = 98 * ls;
    if (this.state === 'hitstun' && this.airborne) { w = 70 * ls; h = 80 * ls; yOff = 20; }
    return { x: this.x - w / 2, y: this.y - h - yOff, w, h };
  }

  hitbox() {
    const m = this.move;
    if (!m || this.state !== 'attack' || !m.box || m.noHitbox) return null;
    const fr = this.moveFrame;
    if (fr < m.startup || fr >= m.startup + m.active) return null;
    const ls = this.ls, b = m.box;
    const x = this.facing > 0 ? this.x + b.x * ls : this.x - (b.x + b.w) * ls;
    return { x, y: this.y - (b.y + b.h) * ls, w: b.w * ls, h: b.h * ls };
  }

  bufferInputs(w) {
    const p = this.input.pressed;
    for (const b of ['light', 'medium', 'sp1', 'sp2', 'super', 'up']) if (p[b]) this.buf[b] = w.frame;
    // dash (tecla Q): para o lado que estiver segurando, ou para frente
    if (p.dash) {
      const h = this.input.held;
      const dir = h.left && !h.right ? -1 : h.right && !h.left ? 1 : this.facing;
      this.buf.dash = { dir, frame: w.frame };
    }
  }
  buffered(b, w, win = 8) { return this.buf[b] !== undefined && w.frame - this.buf[b] <= win; }
  consume(b) { delete this.buf[b]; }

  canAfford(m) {
    if (this.ch.noCE) return !(this.cooldowns[m.id] > 0);
    return this.ce >= (m.cost || 0);
  }

  resolveAttack(btn) {
    const h = this.input.held, mv = this.ch.moves;
    const air = !this.isGrounded();
    if (btn === 'light') {
      if (air) return 'airLight';
      if (h.down) return 'cLight';
      if (this.state === 'attack' && this.move.id === 'light1') return 'light2';
      if (this.state === 'attack' && this.move.id === 'light2') return 'light3';
      return 'light1';
    }
    if (btn === 'medium') return air ? 'airMedium' : (h.down ? 'cMedium' : 'medium');
    if (air) return null;
    if (btn === 'sp1') return h.down && mv.sp1down ? 'sp1down' : 'sp1';
    if (btn === 'sp2') return h.down && mv.sp2down && this.canAfford(mv.sp2down) ? 'sp2down' : 'sp2';
    return null;
  }

  startMove(id, w) {
    const m = this.ch.moves[id];
    if (!m) return false;
    if (this.sealT > 0 && /^sp/.test(id)) {
      w.fx.add({ type: 'text', x: this.x, y: this.y - 190, text: 'TÉCNICA CONFISCADA', size: 16, color: '#ffd23a', life: 40, vy: -0.5 });
      return false;
    }
    if (!this.canAfford(m)) {
      if (m.cost && this.side !== undefined) w.fx.add({ type: 'text', x: this.x, y: this.y - 190, text: 'ENERGIA INSUFICIENTE', size: 16, color: '#9fb4ff', life: 40, vy: -0.5 });
      return false;
    }
    if (this.ch.noCE) { if (m.cooldown) this.cooldowns[id] = m.cooldown; }
    else if (m.cost) this.ce -= m.cost;
    this.move = m; this.moveFrame = 0; this.moveHits = 0; this.lastHitFrame = -99; this.moveHit = false; this.hitLog = new Map();
    this.activated = false;
    this.trail = [];
    this.setState('attack');
    if (m.sfx) SFX.play(m.sfx);
    if (m.onStart) m.onStart(this, w);
    if (!m.air) this.vx = 0;
    if (m.cost >= 15 || (this.ch.noCE && m.cooldown)) w.fx.add({ type: 'text', x: this.x, y: this.y - 200 * this.ls, text: m.name.toUpperCase(), size: 20, color: this.ch.color, life: 45, vy: -0.6 });
    return true;
  }

  tryAttacks(w, cancelFrom) {
    const order = ['super', 'sp2', 'sp1', 'medium', 'light'];
    for (const b of order) {
      if (!this.buffered(b, w)) continue;
      if (b === 'super') {
        if (this.isGrounded() && this.ce >= 100 && (!cancelFrom || cancelFrom.cancel && cancelFrom.cancel.includes('super'))) {
          if (w.startSuper(this)) { this.consume(b); return true; }
        }
        continue;
      }
      const id = this.resolveAttack(b);
      if (!id) continue;
      if (cancelFrom) {
        const base = id === 'sp2down' ? 'sp2' : id === 'sp1down' ? 'sp1' : id;
        if (!cancelFrom.cancel || !cancelFrom.cancel.includes(base)) continue;
      }
      if (id === 'airLight' || id === 'airMedium') { if (this.usedAirMove) continue; this.usedAirMove = true; }
      this.consume(b);
      if (this.startMove(id, w)) return true;
    }
    return false;
  }

  update(w) {
    this.stateTime++;
    if (this.flashT > 0) this.flashT--;
    if (this.invuln > 0) this.invuln--;
    for (const k in this.cooldowns) if (this.cooldowns[k] > 0) this.cooldowns[k]--;
    if (this.comboShowT > 0) this.comboShowT--;
    if (this.sealT > 0) this.sealT--;
    if (this.ch.wheel) { this.wheelAng += this.wheelSpin > 0 ? 0.22 : 0.004; if (this.wheelSpin > 0) this.wheelSpin--; }
    if (!this.ch.noCE && w.ceRegen) this.ce = Math.min(100, this.ce + 0.035);
    this.ghostHp = this.ghostHp > this.hp ? Math.max(this.hp, this.ghostHp - (this.state === 'hitstun' ? 0 : 6)) : this.hp;

    const inp = this.input;
    if (w.inputEnabled) this.bufferInputs(w);
    const h = w.inputEnabled ? inp.held : {};
    const o = this.opp;

    // virar para o oponente
    if (this.actionable() && this.isGrounded() && o) {
      const f = o.x >= this.x ? 1 : -1;
      if (Math.abs(o.x - this.x) > 4) this.facing = f;
    }

    switch (this.state) {
      case 'intro': case 'victory': case 'super': case 'domainStun':
        this.vx *= 0.8;
        break;
      case 'idle': case 'walk': case 'crouch': case 'land': {
        if (this.state === 'land' && this.stateTime < 4) break;
        if (!w.inputEnabled) { this.state = 'idle'; this.vx = 0; break; }
        if (this.tryAttacks(w)) break;
        // dash
        if (this.buf.dash && w.frame - this.buf.dash.frame < 6) {
          const d = this.buf.dash.dir; this.buf.dash = null;
          this.setState('dash'); this.dashDir = d; this.vx = d * (d === this.facing ? 12 : -9) * (d === this.facing ? 1 : -1);
          this.vx = d * (d === this.facing ? 12 : 9);
          w.fx.dust(this.x, GROUND, 6, -d);
          SFX.play('whoosh', 0.6);
          break;
        }
        if (h.up || this.buffered('up', w, 3)) {
          this.consume('up');
          const dir = (h.right ? 1 : 0) - (h.left ? 1 : 0);
          this.vy = -this.ch.jump; this.vx = dir * this.ch.speed * 1.15;
          this.airborne = true; this.usedAirMove = false;
          this.setState('jump');
          w.fx.dust(this.x, GROUND, 5);
          SFX.play('jump');
          break;
        }
        if (h.down) { if (this.state !== 'crouch') this.setState('crouch'); this.vx = 0; break; }
        const dir = (h.right ? 1 : 0) - (h.left ? 1 : 0);
        if (dir) {
          if (this.state !== 'walk') this.setState('walk');
          const back = dir !== this.facing;
          this.vx = dir * this.ch.speed * (back ? 0.72 : 1);
          this.walkPhase += 0.2 * dir * this.facing;
        } else {
          if (this.state !== 'idle') this.setState('idle');
          this.vx = 0;
        }
        break;
      }
      case 'dash':
        this.vx *= 0.86;
        if (this.stateTime % 3 === 0) w.afterimage(this, this.ch.aura, 0.35);
        if (this.stateTime > 14) this.setState('idle');
        break;
      case 'jump':
        if (w.inputEnabled) this.tryAttacks(w);
        break;
      case 'attack': {
        const m = this.move;
        const fr = this.moveFrame;
        if (fr === m.startup && !this.activated) { this.activated = true; if (m.onActive) m.onActive(this, w); }
        if (m.onFrame) m.onFrame(this, w, fr);
        if (m.vx) {
          const ph = fr < m.startup ? 0 : fr < m.startup + m.active ? 1 : 2;
          this.vx = m.vx[ph] * this.facing;
        } else if (!m.air) this.vx *= 0.7;
        // cancelamentos
        if (this.moveHit && fr >= m.startup && w.inputEnabled) {
          if (this.tryAttacks(w, m)) break;
        }
        this.moveFrame++;
        // rastro do golpe
        const eff = m.eff;
        if (eff && fr >= m.startup - 2 && fr < m.startup + m.active + 2) {
          this.trail.push(this.jointWorld(eff));
          if (this.trail.length > 7) this.trail.shift();
        } else if (this.trail.length) this.trail.shift();
        if (this.moveFrame >= m.startup + m.active + m.recovery) {
          this.move = null;
          if (this.airborne) this.setState('jump');
          else this.setState(h.down ? 'crouch' : 'idle');
        }
        break;
      }
      case 'hitstun':
        if (!this.airborne) { this.stun--; this.vx *= 0.82; if (this.stun <= 0) { this.setState(h.down ? 'crouch' : 'idle'); this.comboTaken = 0; } }
        break;
      case 'blockstun':
        this.stun--; this.vx *= 0.8;
        if (this.stun <= 0) { this.setState(this.crouching ? 'crouch' : 'idle'); }
        break;
      case 'knockdown':
        this.vx *= 0.8;
        if (this.stateTime > 42) { this.setState('getup'); this.invuln = 18; }
        break;
      case 'getup':
        if (this.stateTime > 16) { this.setState('idle'); this.comboTaken = 0; }
        break;
      case 'ko':
        this.vx *= this.airborne ? 0.99 : 0.85;
        break;
    }

    // física
    if (this.state !== 'super' && this.state !== 'domainStun') {
      if (this.airborne || this.y < GROUND) {
        this.vy += GRAVITY;
        this.y += this.vy;
        if (this.y >= GROUND) this.land(w);
      }
      this.x += this.vx;
    }
    this.x = clamp(this.x, this.bounds ? this.bounds[0] : STAGE_L, this.bounds ? this.bounds[1] : STAGE_R);

    this.crouching = this.state === 'crouch' || (this.crouching && (this.state === 'blockstun' || this.state === 'hitstun'));
    if (this.state !== 'blockstun' && this.state !== 'hitstun' && this.state !== 'crouch') this.crouching = false;

    // aura de energia cheia
    this.auraT++;
    if ((this.ce >= 100 || this.state === 'super') && this.auraT % 2 === 0 && !this.hidden) {
      const hb = { x: this.x - 26 * this.ls, y: this.y - 150 * this.ls };
      w.fx.add({ type: 'dot', x: hb.x + rand(0, 52 * this.ls), y: this.y - rand(0, 150 * this.ls), vy: -rand(1, 3), vx: rand(-0.4, 0.4), r: rand(3, 7), color: this.ch.aura, alpha: 0.7, life: randi(18, 30), add: true, layer: 'back' });
    }

    this.updatePose(w);
  }

  land(w) {
    this.y = GROUND; this.vy = 0;
    const wasAir = this.airborne;
    this.airborne = false;
    if (this.state === 'hitstun' && (this.knockLaunch || wasAir)) {
      this.setState('knockdown'); this.vx *= 0.5; w.shake(5); w.fx.dust(this.x, GROUND, 10); SFX.play('land');
      return;
    }
    if (this.state === 'ko') { w.shake(6); w.fx.dust(this.x, GROUND, 12); SFX.play('land'); return; }
    if (this.state === 'jump' || (this.state === 'attack' && this.move && this.move.air)) {
      this.move = null; this.setState('land'); this.vx = 0; w.fx.dust(this.x, GROUND, 4); SFX.play('land');
    }
  }

  targetPose(w) {
    const P = this.ch.poses;
    const t = w.frame;
    switch (this.state) {
      case 'idle': case 'land': {
        const b = Math.sin(t * 0.09 + this.side);
        return makePose(P.stance, { by: b * 1.5 + (this.state === 'land' ? 6 : 0), fa2: P.stance.fa2 + b * 0.06, ba2: P.stance.ba2 - b * 0.05, torso: P.stance.torso + b * 0.02 });
      }
      case 'walk': {
        if (this.blockReady()) return makePose(P.block);
        const ph = this.walkPhase;
        const s = Math.sin(ph), c = Math.cos(ph);
        return makePose(P.stance, {
          fl1: P.stance.fl1 + s * 0.38, fl2: P.stance.fl2 - Math.max(0, c) * 0.5,
          bl1: P.stance.bl1 - s * 0.38, bl2: P.stance.bl2 - Math.max(0, -c) * 0.5,
          by: Math.abs(c) * -2, torso: P.stance.torso + 0.05,
        });
      }
      case 'crouch': return makePose(this.blockReady() ? P.crouchBlock : P.crouch);
      case 'dash': return makePose(P.dash, this.dashDir !== this.facing ? { torso: -0.3, fl1: 0.3, bl1: -0.8 } : null);
      case 'jump': {
        const k = clamp((this.vy + 10) / 20, 0, 1);
        return lerpPose(makePose(P.jump), makePose(P.stance, { fl1: 0.4, fl2: -0.7, bl1: -0.2, bl2: -0.6 }), k * 0.6);
      }
      case 'attack': return this.attackPose();
      case 'hitstun':
        if (this.airborne) return makePose(P.launched, { rot: clamp(-0.4 - this.stateTime * 0.05, -1.4, 0) });
        return makePose(this.crouching ? P.hitCrouch : P.hit, { head: (this.crouching ? P.hitCrouch : P.hit).head + Math.sin(this.stateTime) * 0.08 });
      case 'blockstun': return makePose(this.crouching ? P.crouchBlock : P.block);
      case 'knockdown': return makePose(P.knock);
      case 'getup': {
        const k = this.stateTime / 16;
        return k < 0.5 ? lerpPose(makePose(P.knock), makePose(P.crouch), k * 2) : lerpPose(makePose(P.crouch), makePose(P.stance), (k - 0.5) * 2);
      }
      case 'ko': return this.airborne ? makePose(P.launched, { rot: clamp(-0.6 - this.stateTime * 0.06, -1.5, 0) }) : makePose(P.knock);
      case 'victory': {
        const b = Math.sin(t * 0.07);
        return makePose(P.victory || P.stance, { by: b * 1.2 });
      }
      case 'intro': return makePose(P.victory || P.stance, { head: 0.1 });
      case 'domainStun': {
        const j = Math.sin(t * 1.7) * 0.06;
        return makePose(P.stun, { head: P.stun.head + j, torso: P.stun.torso + j * 0.5 });
      }
      case 'super': return this.superPose ? makePose(P.stance, this.superPose) : makePose(P.stance);
    }
    return makePose(P.stance);
  }

  blockReady() {
    // mostra a guarda quando segura para trás e o oponente está atacando por perto
    const o = this.opp;
    return o && this.holdingBack() && Math.abs(o.x - this.x) < 260 && (o.state === 'attack' || o.state === 'super');
  }

  attackPose() {
    const m = this.move, fr = this.moveFrame;
    const base = makePose(this.ch.poses[m.base || (m.air ? 'jump' : 'stance')]);
    const wind = makePose(base, m.windup), strike = makePose(base, m.strike);
    if (fr < m.startup) return lerpPose(base, wind, easeOut(Math.min(1, (fr + 1) / Math.max(2, m.startup * 0.7))));
    if (fr < m.startup + m.active) return strike;
    const k = (fr - m.startup - m.active) / m.recovery;
    return lerpPose(strike, base, easeIn(clamp(k, 0, 1)));
  }

  updatePose(w) {
    const tgt = this.targetPose(w);
    let f = 0.4;
    if (this.state === 'attack') f = this.moveFrame >= this.move.startup && this.moveFrame < this.move.startup + this.move.active ? 0.8 : 0.5;
    if (this.state === 'hitstun' && this.stateTime < 2) f = 0.85;
    if (this.state === 'super') f = 0.3;
    this.pose = lerpPose(this.pose, tgt, f);
    this.P = solvePose(this.pose);
  }

  chargeParticles(w, joint, color) {
    const h = this.jointWorld(joint);
    const a = rand(0, TAU), d = rand(25, 50);
    w.fx.add({ type: 'dot', x: h[0] + Math.cos(a) * d, y: h[1] + Math.sin(a) * d, vx: -Math.cos(a) * d / 9, vy: -Math.sin(a) * d / 9, r: rand(2, 4), color, life: 9, add: true });
  }

  draw(ctx, w) {
    if (this.hidden) return;
    // sombra
    ctx.save();
    const hgt = clamp((GROUND - this.y) / 200, 0, 1);
    ctx.fillStyle = `rgba(0,0,0,${0.35 * (1 - hgt * 0.6)})`;
    ctx.beginPath(); ctx.ellipse(this.x, GROUND + 2, 38 * this.ls * (1 - hgt * 0.4), 7, 0, 0, TAU); ctx.fill();
    ctx.restore();

    // aura (brilho)
    if (this.ce >= 100 || this.state === 'super') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const cy = this.y - 75 * this.ls;
      const g = ctx.createRadialGradient(this.x, cy, 10, this.x, cy, 120);
      g.addColorStop(0, rgba(this.ch.aura, 0.25 + Math.sin(w.frame * 0.2) * 0.07)); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(this.x, cy, 80, 120, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }

    const m = this.state === 'attack' ? this.move : null;
    const opts = { t: w.frame, eyesOpen: this.eyesOpen, wheel: this.wheelAng };
    if (this.ch.weapon) opts.weapon = this.ch.weapon;
    if (m) {
      if (m.weapon) opts.weapon = (m.throwWeapon && this.moveFrame >= m.startup) ? null : m.weapon;
      if (m.weaponScale) {
        const fr = this.moveFrame, end = m.startup + m.active + m.recovery;
        const k = fr < m.startup ? fr / m.startup : fr > end - 8 ? Math.max(0, (end - fr) / 8) : 1;
        opts.weaponScale = lerp(1, m.weaponScale, easeOut(clamp(k, 0, 1)));
      }
      if (m.handGlow && this.moveFrame < m.startup + m.active + 4) opts.handGlow = m.handGlow;
    }
    if (this.weaponOverride) opts.weapon = this.weaponOverride;
    if (this.state === 'super' && this.superGlow) opts.handGlow = this.superGlow;

    // rastro do golpe
    if (this.trail.length > 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const col = (m && m.trail) || this.ch.color;
      for (let i = 1; i < this.trail.length; i++) {
        const k = i / this.trail.length;
        ctx.strokeStyle = rgba(col, 0.15 + k * 0.6); ctx.lineWidth = 3 + k * 14;
        ctx.beginPath(); ctx.moveTo(this.trail[i - 1][0], this.trail[i - 1][1]); ctx.lineTo(this.trail[i][0], this.trail[i][1]); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); this.trail.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
      ctx.restore();
    }

    const flick = this.invuln > 0 && this.state === 'getup' && w.frame % 4 < 2;
    if (flick) opts.alpha = 0.6;
    if (this.fade !== undefined) opts.alpha = clamp(this.fade, 0, 1);
    drawFighterBody(ctx, this.ch.look, this.pose, this.x, this.y, this.facing, DRAW_SCALE, opts);
    if (this.flashT > 0) {
      opts.silhouette = this.flashColor || '#ffffff'; opts.alpha = this.flashT / 8 * 0.8;
      drawFighterBody(ctx, this.ch.look, this.pose, this.x, this.y, this.facing, DRAW_SCALE, opts);
    }
    if (m && m.drawFx) m.drawFx(ctx, this, this.moveFrame);
    if (this.sealT > 0 && this.state !== 'ko') {
      // técnica confiscada (Higuruma): correntes douradas
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.sealT / 30);
      ctx.font = "700 13px 'Rajdhani', sans-serif"; ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = '#000';
      const ty = this.y - 175 * this.ls - 30;
      ctx.strokeText('CONFISCADO ' + Math.ceil(this.sealT / 60) + 's', this.x, ty);
      ctx.fillStyle = '#ffd23a'; ctx.fillText('CONFISCADO ' + Math.ceil(this.sealT / 60) + 's', this.x, ty);
      ctx.strokeStyle = 'rgba(255,210,58,0.7)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(this.x - 25 + i * 10, this.y - 95 * this.ls, 4, 2.5, 0.5, 0, TAU); ctx.stroke(); }
      ctx.restore();
    }
  }
}
