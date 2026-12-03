// ===== Partida: rounds, tempo, HUD =====
class Match {
  constructor(cfg, callbacks) {
    this.cfg = cfg; this.cb = callbacks;
    this.training = cfg.mode === 'training';
    this.world = new World({ stage: new Stage(STAGES[cfg.stage]), training: this.training, onKO: (t, a) => this.onKO(t, a) });
    const in1 = new PlayerInput(0);
    const in2 = cfg.mode === 'versus' ? new PlayerInput(1) : new AIInput(cfg.difficulty);
    if (this.training) { in2.dummy = true; in2.dummyBlock = false; }
    this.inputs = [in1, in2];
    this.f1 = new Fighter(getChar(cfg.p1), 0, in1);
    this.f2 = new Fighter(getChar(cfg.p2), 1, in2);
    this.f1.ce = this.training ? 100 : 0; this.f2.ce = 0;
    this.f1.opp = this.f2; this.f2.opp = this.f1;
    this.world.fighters = [this.f1, this.f2];
    this.wins = [0, 0];
    this.round = 1;
    this.winsNeeded = cfg.rounds || 2;
    this.roundTime = cfg.time || 99;
    this.paused = false;
    this.startRound();
    SFX.startMusic('fight');
  }

  startRound() {
    const w = this.world;
    w.projectiles = []; w.fx.clear(); w.scheduled = []; w.cine = null; w.banners = []; w.afterimages = [];
    w.hitstopT = 0; w.flash = null;
    this.f1.reset(300, 1); this.f2.reset(660, -1);
    this.timer = this.roundTime * 60;
    this.phase = 'intro'; this.phaseT = 0;
    this.introLen = this.round === 1 ? 210 : 130;
    w.inputEnabled = false;
    if (this.round === 1) { this.f1.setState('intro'); this.f2.setState('intro'); }
    this.koInfo = null;
    this.slow = 0;
  }

  onKO(loser, winner) {
    if (this.phase !== 'fight') return;
    if (this.training) return;
    this.phase = 'ko'; this.phaseT = 0;
    this.koInfo = { loser, winner, perfect: winner.hp === winner.maxHp };
    this.world.inputEnabled = false;
    this.slow = 70;
    SFX.play('ko');
    this.world.flashScreen('#ffffff', 0.8);
  }

  update(frameInputs) {
    const w = this.world;
    // entradas
    this.inputs[0].poll(frameInputs);
    if (this.inputs[1] instanceof PlayerInput) this.inputs[1].poll(frameInputs);
    else this.inputs[1].think(this.f2, w);

    this.phaseT++;
    if (this.phase === 'intro') {
      if (this.round === 1 && this.phaseT === 80) { this.f1.setState('idle'); this.f2.setState('idle'); }
      if (this.phaseT === this.introLen - 70) SFX.play('announce');
      if (this.phaseT === this.introLen - 20) SFX.play('gong');
      if (this.phaseT >= this.introLen) { this.phase = 'fight'; this.phaseT = 0; w.inputEnabled = true; }
    } else if (this.phase === 'fight') {
      if (!w.cine && !this.training) {
        this.timer--;
        if (this.timer <= 0) this.timeOver();
      }
      if (this.training) {
        this.f1.ce = Math.min(100, this.f1.ce + 0.5);
        if (this.f2.state === 'idle' && this.f2.stateTime > 60) this.f2.hp = Math.min(this.f2.maxHp, this.f2.hp + 15);
        if (this.f1.hp < this.f1.maxHp && this.f1.state === 'idle') this.f1.hp = Math.min(this.f1.maxHp, this.f1.hp + 5);
        if (this.f1.hp <= 0) this.f1.hp = 1;
      }
    } else if (this.phase === 'ko' || this.phase === 'timeover') {
      const k = this.koInfo;
      if (this.phaseT === 150) {
        if (k && k.winner) {
          this.wins[k.winner.side]++;
          if (k.winner.state !== 'ko') { k.winner.setState('victory'); k.winner.move = null; }
        }
      }
      if (this.phaseT >= 260) {
        if (this.wins[0] >= this.winsNeeded || this.wins[1] >= this.winsNeeded) {
          this.phase = 'matchEnd';
          const winner = this.wins[0] >= this.winsNeeded ? this.f1 : this.f2;
          this.cb.onMatchEnd({ winner, loser: winner.opp, wins: this.wins.slice() });
        } else { this.round++; this.startRound(); }
      }
    }

    // câmera lenta no K.O.
    if (this.slow > 0) {
      this.slow--;
      if (this.slow % 3 !== 0) { w.frame++; w.fx.update(); return; }
    }
    if (this.phase !== 'matchEnd') w.update();
  }

  timeOver() {
    const w = this.world;
    this.phase = 'timeover'; this.phaseT = 0; w.inputEnabled = false;
    const a = this.f1.hp / this.f1.maxHp, b = this.f2.hp / this.f2.maxHp;
    const winner = a === b ? null : a > b ? this.f1 : this.f2;
    this.koInfo = { winner, loser: winner ? winner.opp : null, timeover: true };
    SFX.play('gong');
  }

  // ===== Desenho =====
  draw(ctx) {
    const w = this.world;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    w.draw(ctx);
    this.drawHUD(ctx);
    this.drawAnnouncements(ctx);
  }

  drawHUD(ctx) {
    const w = this.world;
    const cineHide = w.cine && (w.cine.phase === 'cutin');
    ctx.save();
    if (cineHide) ctx.globalAlpha = 0.25;
    this.drawBar(ctx, this.f1, 0);
    this.drawBar(ctx, this.f2, 1);
    // relógio
    ctx.save();
    ctx.translate(W / 2, 40);
    ctx.fillStyle = '#0c0a12'; ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = "40px 'Bebas Neue', Impact, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const secs = this.training ? '∞' : Math.max(0, Math.ceil(this.timer / 60)).toString();
    ctx.fillStyle = this.timer < 600 && !this.training ? '#ff5a5a' : '#ffffff';
    ctx.fillText(secs, 0, 3);
    ctx.restore();
    // energia
    this.drawCE(ctx, this.f1, 0);
    this.drawCE(ctx, this.f2, 1);
    // combos
    for (const f of [this.f1, this.f2]) {
      if (f.comboShowT > 0 && f.comboShow >= 2) {
        const k = 1 - f.comboShowT / 70;
        const x = f.side === 0 ? 70 : W - 70;
        ctx.save();
        ctx.globalAlpha = f.comboShowT < 15 ? f.comboShowT / 15 : 1;
        ctx.textAlign = f.side === 0 ? 'left' : 'right';
        const sc = k < 0.08 ? 1.3 - k * 3 : 1;
        ctx.translate(x, 190); ctx.scale(sc, sc);
        ctx.font = "64px 'Bebas Neue', Impact, sans-serif";
        ctx.lineWidth = 6; ctx.strokeStyle = '#000';
        ctx.strokeText(f.comboShow, 0, 0);
        ctx.fillStyle = f.ch.color; ctx.fillText(f.comboShow, 0, 0);
        const nw = ctx.measureText(String(f.comboShow)).width;
        ctx.font = "26px 'Bebas Neue', Impact, sans-serif";
        const hx = f.side === 0 ? nw + 8 : -nw - 8;
        ctx.strokeText('HITS', hx, -4);
        ctx.fillStyle = '#fff'; ctx.fillText('HITS', hx, -4);
        ctx.restore();
      }
    }
    if (this.training) {
      ctx.font = "700 14px 'Rajdhani', sans-serif"; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.textAlign = 'center';
      ctx.fillText('MODO TREINO — energia infinita  •  [F2] boneco ' + (this.inputs[1].dummyBlock ? 'DEFENDENDO' : 'PARADO') + '  •  [ESC] pausa', W / 2, 92);
    }
    ctx.restore();
  }

  drawBar(ctx, f, side) {
    const x0 = side === 0 ? 88 : W - 88, dir = side === 0 ? 1 : -1;
    const len = 330, y = 24, h = 22, skew = 10;
    const hpK = f.hp / f.maxHp, ghostK = f.ghostHp / f.maxHp;
    const pathFull = () => { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + dir * len, y); ctx.lineTo(x0 + dir * (len - skew), y + h); ctx.lineTo(x0 - dir * skew, y + h); ctx.closePath(); };
    // moldura
    ctx.save();
    pathFull(); ctx.fillStyle = 'rgba(10,8,16,0.85)'; ctx.fill();
    ctx.save(); pathFull(); ctx.clip();
    // fantasma (dano recente)
    ctx.fillStyle = '#ff2a2a';
    if (side === 0) ctx.fillRect(x0 + len * (1 - ghostK) - skew, y, len * ghostK + skew, h);
    else ctx.fillRect(x0 - len, y, len * ghostK + skew, h);
    // vida
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    const low = hpK < 0.25;
    const pulse = low ? 0.5 + Math.sin(this.world.frame * 0.3) * 0.5 : 0;
    g.addColorStop(0, low ? `rgb(255,${120 + pulse * 80},80)` : '#fff7a8'); g.addColorStop(0.5, low ? '#ff3a2a' : '#ffd23a'); g.addColorStop(1, low ? '#a01010' : '#e08a10');
    ctx.fillStyle = g;
    if (side === 0) ctx.fillRect(x0 + len * (1 - hpK) - skew, y, len * hpK + skew, h);
    else ctx.fillRect(x0 - len, y, len * hpK + skew, h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x0 - len - 20, y + 2, len * 2 + 40, 4);
    ctx.restore();
    pathFull(); ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    // retrato
    const px = side === 0 ? 46 : W - 46;
    ctx.save();
    ctx.beginPath(); ctx.arc(px, 42, 32, 0, TAU);
    ctx.fillStyle = shade(f.ch.color, -0.6); ctx.fill();
    ctx.save(); ctx.clip();
    const g2 = ctx.createRadialGradient(px, 42, 5, px, 42, 34);
    g2.addColorStop(0, rgba(f.ch.color, 0.6)); g2.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = g2; ctx.fillRect(px - 34, 8, 68, 68);
    drawPortrait(ctx, f.ch, px + (side === 0 ? -4 : 4), 40, 85, { facing: side === 0 ? 1 : -1, t: this.world.frame });
    ctx.restore();
    ctx.beginPath(); ctx.arc(px, 42, 32, 0, TAU);
    ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    // nome
    ctx.save();
    ctx.font = "22px 'Bebas Neue', Impact, sans-serif"; ctx.textAlign = side === 0 ? 'left' : 'right';
    ctx.lineWidth = 4; ctx.strokeStyle = '#000';
    const nx = side === 0 ? x0 + 4 : x0 - 4;
    ctx.strokeText(f.ch.name, nx, y + h + 20); ctx.fillStyle = '#fff'; ctx.fillText(f.ch.name, nx, y + h + 20);
    // vitórias
    for (let i = 0; i < this.winsNeeded; i++) {
      const wx = side === 0 ? x0 + len - 14 - i * 20 : x0 - len + 14 + i * 20;
      ctx.save(); ctx.translate(wx, y + h + 13); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = this.wins[side] > i ? f.ch.color : 'rgba(0,0,0,0.6)';
      ctx.strokeStyle = '#d9b44a'; ctx.lineWidth = 1.5;
      ctx.fillRect(-5, -5, 10, 10); ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
    }
    ctx.restore();
  }

  drawCE(ctx, f, side) {
    const w = 260, h = 14, y = H - 34;
    const x = side === 0 ? 30 : W - 30 - w;
    const k = f.ce / 100;
    ctx.save();
    ctx.fillStyle = 'rgba(8,6,14,0.8)'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    const full = f.ce >= 100;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, shade(f.ch.aura, -0.4)); g.addColorStop(1, f.ch.aura);
    ctx.fillStyle = g;
    if (side === 0) ctx.fillRect(x, y, w * k, h); else ctx.fillRect(x + w * (1 - k), y, w * k, h);
    if (full) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,255,255,${0.2 + Math.sin(this.world.frame * 0.25) * 0.15})`; ctx.fillRect(x, y, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 4, y); ctx.lineTo(x + w * i / 4, y + h); ctx.stroke(); }
    ctx.strokeStyle = full ? f.ch.aura : '#6a5a8a'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
    ctx.font = "700 13px 'Rajdhani', sans-serif"; ctx.textAlign = side === 0 ? 'left' : 'right';
    ctx.fillStyle = full ? f.ch.aura : '#c8c0e0';
    const sup = SUPERS[f.ch.super];
    const label = full ? (sup.type === 'domain' ? '▶ EXPANSÃO DE DOMÍNIO PRONTA!' : '▶ TÉCNICA MÁXIMA PRONTA!') : (f.ch.noCE ? 'INSTINTO (RESTRIÇÃO CELESTIAL)' : 'ENERGIA AMALDIÇOADA');
    ctx.fillText(label, side === 0 ? x : x + w, y - 7);
    ctx.font = "20px 'Bebas Neue', Impact, sans-serif";
    ctx.fillStyle = '#fff';
    ctx.fillText(Math.floor(f.ce) + '%', side === 0 ? x + w + 10 : x - 10, y + 13);
    ctx.restore();
  }

  drawAnnouncements(ctx) {
    const t = this.phaseT;
    const big = (text, color, k, sub) => {
      ctx.save();
      ctx.translate(W / 2, H / 2 - 30);
      const sc = k < 0.15 ? lerp(2.2, 1, easeOut(k / 0.15)) : 1;
      const a = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, k / 0.1);
      ctx.globalAlpha = a; ctx.scale(sc, sc);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = "110px 'Bebas Neue', Impact, sans-serif";
      ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.strokeText(text, 0, 0);
      const g = ctx.createLinearGradient(0, -50, 0, 50);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, color);
      ctx.fillStyle = g; ctx.fillText(text, 0, 0);
      if (sub) { ctx.font = "700 26px 'Rajdhani', sans-serif"; ctx.lineWidth = 5; ctx.strokeText(sub, 0, 70); ctx.fillStyle = '#fff'; ctx.fillText(sub, 0, 70); }
      ctx.restore();
    };
    if (this.phase === 'intro') {
      if (this.round === 1 && t < 90) {
        // apresentação dos lutadores
        const k = Math.min(1, t / 20), out = t > 70 ? (t - 70) / 20 : 0;
        ctx.save(); ctx.globalAlpha = 1 - out;
        ctx.font = "54px 'Bebas Neue', Impact, sans-serif"; ctx.lineWidth = 6; ctx.strokeStyle = '#000';
        ctx.textAlign = 'left';
        let x = lerp(-300, 60, easeOut(k));
        ctx.strokeText(this.f1.ch.name, x, 160); ctx.fillStyle = this.f1.ch.color; ctx.fillText(this.f1.ch.name, x, 160);
        ctx.font = "700 20px 'Rajdhani', sans-serif"; ctx.fillStyle = '#fff'; ctx.fillText(this.f1.ch.title, x + 4, 185);
        ctx.textAlign = 'right';
        x = lerp(W + 300, W - 60, easeOut(k));
        ctx.font = "54px 'Bebas Neue', Impact, sans-serif";
        ctx.strokeText(this.f2.ch.name, x, 160); ctx.fillStyle = this.f2.ch.color; ctx.fillText(this.f2.ch.name, x, 160);
        ctx.font = "700 20px 'Rajdhani', sans-serif"; ctx.fillStyle = '#fff'; ctx.fillText(this.f2.ch.title, x - 4, 185);
        ctx.font = "90px 'Bebas Neue', Impact, sans-serif"; ctx.textAlign = 'center';
        ctx.globalAlpha = (1 - out) * k;
        ctx.lineWidth = 8; ctx.strokeText('VS', W / 2, 175);
        ctx.fillStyle = '#ffd23a'; ctx.fillText('VS', W / 2, 175);
        ctx.restore();
      }
      const s = this.introLen - 80;
      if (t >= s && t < s + 55) big(this.training ? 'TREINO' : (this.round >= this.winsNeeded * 2 - 1 ? 'ROUND FINAL' : 'ROUND ' + this.round), '#ffd23a', (t - s) / 55);
      if (t >= s + 55) big('LUTEM!', '#ff3a3a', (t - s - 55) / 30);
    }
    if (this.phase === 'fight' && t < 25 && !this.training) big('LUTEM!', '#ff3a3a', (t + 5) / 30);
    if (this.phase === 'ko') {
      if (t < 140) big('K.O.', '#ff2a2a', t / 140, this.koInfo.perfect ? 'PERFEITO!' : null);
      else if (t < 260 && this.koInfo.winner) big(this.koInfo.winner.ch.short + ' VENCE', this.koInfo.winner.ch.color, (t - 140) / 120);
    }
    if (this.phase === 'timeover') {
      if (t < 140) big('TEMPO!', '#ffd23a', t / 140);
      else if (t < 260) big(this.koInfo.winner ? this.koInfo.winner.ch.short + ' VENCE' : 'EMPATE', this.koInfo.winner ? this.koInfo.winner.ch.color : '#ffffff', (t - 140) / 120);
    }
  }
}
