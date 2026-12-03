// ===== Modo Ondas (beat 'em up) =====
// Cada área tem algumas ondas de maldições. Quando todas morrem, aparece a seta
// e o jogador anda para a ESQUERDA até a próxima área (a tela rola junto).
const WAVE_LEVEL = [
  { name: 'ÁREA 1', waves: [
    [['crawler', 'L'], ['crawler', 'L'], ['crawler', 'R']],
    [['crawler', 'L'], ['eyes', 'L'], ['crawler', 'R'], ['crawler', 'L']],
  ] },
  { name: 'ÁREA 2', waves: [
    [['crawler', 'L'], ['brute', 'L'], ['crawler', 'R']],
    [['eyes', 'L'], ['eyes', 'R'], ['crawler', 'L'], ['crawler', 'L']],
  ] },
  { name: 'ÁREA 3', waves: [
    [['brute', 'L'], ['eyes', 'L'], ['crawler', 'R'], ['crawler', 'L']],
    [['brute', 'L'], ['brute', 'R'], ['eyes', 'L'], ['crawler', 'R']],
  ] },
  { name: 'ÁREA FINAL', boss: true, waves: [
    [['eyes', 'L'], ['crawler', 'R'], ['crawler', 'L']],
    [['boss', 'L'], ['crawler', 'L'], ['crawler', 'R']],
  ] },
];
const AREA_LEN = 900;     // distância percorrida entre uma área e outra
const SCROLL_LINE = 380;  // passando desta linha (para a esquerda) a tela rola

class WaveMode {
  constructor(cfg, callbacks) {
    this.cfg = cfg; this.cb = callbacks;
    this.training = false; this.isWaves = true;
    this.world = new World({ stage: new Stage(STAGES[cfg.stage]), onKO: (t, a) => this.onKO(t, a) });
    this.world.scroll = 0;
    const in1 = new PlayerInput(0);
    this.inputs = [in1];
    this.player = new Fighter(getChar(cfg.p1), 0, in1);
    this.player.reset(760, -1);
    this.player.ce = 30;
    this.f1 = this.player; this.f2 = this.player;
    this.dummy = new Fighter(getChar(cfg.p1), 1, { held: {}, pressed: {}, poll() {} });
    this.dummy.hidden = true; this.dummy.team = 1; this.dummy.x = -9999;
    this.player.opp = this.dummy;
    this.world.fighters = [this.player];
    this.enemies = [];
    this.area = 0; this.wave = 0; this.pending = 0; this.nextWaveT = -1;
    this.phase = 'intro'; this.phaseT = 0; this.paused = false;
    this.wins = [0, 0]; this.winsNeeded = 0; // para reaproveitar o HUD da luta
    this.kills = 0; this.score = 0; this.time = 0; this.slow = 0;
    this.scrollLeft = 0; this.boss = null; this.bannerText = null;
    this.player.setState('intro');
    this.world.inputEnabled = false;
    SFX.startMusic('fight');
  }

  // ---------- inimigos ----------
  spawnWave() {
    const list = WAVE_LEVEL[this.area].waves[this.wave];
    this.pending = list.length;
    list.forEach(([id, side], i) => {
      this.world.schedule(i * 40 + 10, () => { this.spawnEnemy(id, side); this.pending--; });
    });
  }
  spawnEnemy(id, side) {
    const def = ENEMIES[id];
    const e = new Fighter(def, 1, new EnemyAI());
    e.team = 1;
    e.reset(side === 'L' ? -70 : W + 70, side === 'L' ? 1 : -1);
    e.bounds = [-140, W + 140]; e.entering = true; e.opp = this.player;
    this.world.fighters.push(e); this.enemies.push(e);
    if (def.boss) {
      this.boss = e;
      SFX.play('gong'); SFX.play('domain');
      this.world.shake(12);
      this.showBanner('CHEFÃO: ' + def.name, '#ff2a4a', 150);
    }
  }
  alive() { return this.enemies.filter(e => e.state !== 'ko'); }

  updateTargets() {
    const p = this.player;
    const alive = this.alive();
    // alvo do jogador = maldição viva mais próxima
    let best = null, bd = 1e9;
    for (const e of alive) { const d = Math.abs(e.x - p.x) + (e.entering ? 400 : 0); if (d < bd) { bd = d; best = e; } }
    p.opp = best || this.dummy;
    // no máximo 2 maldições atacam ao mesmo tempo (o resto fica rondando)
    const ready = alive.filter(e => !e.entering).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    let slots = 2;
    for (const e of ready) {
      const can = slots > 0 || e.ch.boss;
      e.input.mayAttack = can;
      if (can && !e.ch.boss) slots--;
    }
  }

  // tela rola: em vez de mover a câmera, desloca tudo para a direita
  shift(dx) {
    const w = this.world;
    w.scroll += dx;
    for (const f of w.fighters) f.x += dx;
    for (const p of w.projectiles) p.x += dx;
    for (const p of w.fx.list) { p.x += dx; if (p.x2 !== undefined) p.x2 += dx; if (p.tx !== undefined) p.tx += dx; }
    for (const a of w.afterimages) a.x += dx;
  }

  onKO(t, a) {
    if (t === this.player) {
      if (this.phase === 'over' || this.phase === 'clear') return;
      this.phase = 'over'; this.phaseT = 0; this.world.inputEnabled = false; this.slow = 70;
      SFX.play('ko'); this.world.flashScreen('#ffffff', 0.8);
      return;
    }
    this.kills++;
    this.score += (t.ch.score || 100) + Math.max(0, (this.player.comboShow || 0) - 1) * 20;
    SFX.play('explosion');
    this.world.fx.add({ type: 'text', x: t.x, y: t.y - 190 * t.ls, text: '+' + (t.ch.score || 100), size: 24, color: '#ffd23a', life: 50, vy: -1 });
    for (let i = 0; i < 16; i++) this.world.fx.add({ type: 'smoke', x: t.x + rand(-30, 30), y: t.y - rand(20, 140) * t.ls, vy: -rand(0.5, 2), r: rand(6, 14), color: '#1a0a24', alpha: 0.7, life: randi(30, 50) });
    if (t.ch.boss && this.phase === 'fight') {
      // chefão derrotado: as maldições restantes se desfazem
      for (const e of this.alive()) this.world.ko(this.player, e);
      this.phase = 'clear'; this.phaseT = 0; this.world.inputEnabled = false; this.slow = 80;
      SFX.play('ko'); this.world.flashScreen('#ffffff', 0.9);
    }
  }

  showBanner(text, color, life = 110, sub = null) { this.bannerText = { text, color, t: 0, life, sub }; }

  // ---------- atualização ----------
  update(codes) {
    const w = this.world, p = this.player;
    this.inputs[0].poll(codes);
    this.updateTargets();
    for (const e of this.enemies) { e.input.think(e, w); e.ce = 0; }
    this.phaseT++;
    if (this.bannerText) { this.bannerText.t++; if (this.bannerText.t > this.bannerText.life) this.bannerText = null; }

    if (this.phase === 'intro') {
      if (this.phaseT === 1) this.showBanner(WAVE_LEVEL[0].name, '#ffd23a', 120, 'EXORCIZE TODAS AS MALDIÇÕES!');
      if (this.phaseT === 60) SFX.play('announce');
      if (this.phaseT >= 120) { this.phase = 'fight'; this.phaseT = 0; w.inputEnabled = true; p.setState('idle'); this.spawnWave(); }
    } else if (this.phase === 'fight') {
      if (!w.cine) this.time++;
      if (this.pending === 0 && this.alive().length === 0 && this.nextWaveT < 0) this.nextWaveT = 50;
      if (this.nextWaveT > 0 && --this.nextWaveT === 0) {
        this.nextWaveT = -1;
        this.wave++;
        if (this.wave < WAVE_LEVEL[this.area].waves.length) { this.spawnWave(); this.showBanner('ONDA ' + (this.wave + 1), '#ffffff', 70); SFX.play('announce'); }
        else this.areaCleared();
      }
    } else if (this.phase === 'go') {
      if (!w.cine) this.time++;
      // andando para a esquerda, a tela rola
      if (p.x < SCROLL_LINE && !w.cine) {
        const dx = Math.min(SCROLL_LINE - p.x, 9, this.scrollLeft);
        this.shift(dx); this.scrollLeft -= dx;
      }
      if (this.scrollLeft <= 0) {
        this.area++; this.wave = 0;
        this.phase = 'fight'; this.phaseT = 0;
        const A = WAVE_LEVEL[this.area];
        this.showBanner(A.name, A.boss ? '#ff2a4a' : '#ffd23a', 110, A.boss ? 'CUIDADO: MALDIÇÃO DE GRAU ESPECIAL!' : null);
        SFX.play('announce');
        this.spawnWave();
      }
    } else if (this.phase === 'clear') {
      if (this.phaseT === 140) { p.setState('victory'); p.move = null; p.vx = 0; }
      if (this.phaseT === 300) this.finish(true);
    } else if (this.phase === 'over') {
      if (this.phaseT === 280) this.finish(false);
    }

    // inimigos entrando pela borda da tela
    for (const e of this.enemies) if (e.entering && e.x > 70 && e.x < W - 70) { e.entering = false; e.bounds = null; }
    // remove as maldições derrotadas (somem aos poucos)
    for (const e of this.enemies) if (e.state === 'ko' && !e.airborne && e.stateTime > 45) e.fade = 1 - (e.stateTime - 45) / 30;
    const gone = this.enemies.filter(e => e.fade !== undefined && e.fade <= 0);
    if (gone.length) {
      this.enemies = this.enemies.filter(e => !gone.includes(e));
      w.fighters = w.fighters.filter(f => !gone.includes(f));
      if (gone.includes(this.boss)) this.boss = null;
    }

    if (this.slow > 0) {
      this.slow--;
      if (this.slow % 3 !== 0) { w.frame++; w.fx.update(); return; }
    }
    if (this.phase !== 'matchEnd') w.update();
  }

  areaCleared() {
    const p = this.player;
    if (this.area >= WAVE_LEVEL.length - 1) {
      this.phase = 'clear'; this.phaseT = 0; this.world.inputEnabled = false;
      return;
    }
    this.phase = 'go'; this.phaseT = 0;
    this.scrollLeft = AREA_LEN;
    // recupera um pouco de vida entre as áreas
    const heal = Math.round(p.maxHp * 0.25);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    this.world.fx.add({ type: 'text', x: p.x, y: p.y - 200, text: '+VIDA', size: 26, color: '#6aff8a', life: 60, vy: -0.8 });
    this.showBanner('ÁREA LIMPA!', '#6aff8a', 90, 'SIGA PARA A ESQUERDA ←');
    SFX.play('menuConfirm'); SFX.play('gong');
  }

  finish(won) {
    this.phase = 'matchEnd';
    this.cb.onMatchEnd({ winner: this.player, wave: true, won, kills: this.kills, score: this.score + (won ? Math.max(0, 6000 - Math.floor(this.time / 60) * 20) : 0), time: this.time });
  }

  // ---------- desenho ----------
  draw(ctx) {
    const w = this.world;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    w.draw(ctx);
    this.drawEnemyBars(ctx);
    this.drawHUD(ctx);
    if (this.phase === 'go') this.drawArrow(ctx);
    this.drawBannerText(ctx);
    if (this.phase === 'over' && this.phaseT > 60) this.bigText(ctx, 'VOCÊ FOI DERROTADO', '#ff3a3a', Math.min(1, (this.phaseT - 60) / 200), 'GAME OVER');
    if (this.phase === 'clear' && this.phaseT > 40) this.bigText(ctx, 'MISSÃO CUMPRIDA', '#ffd23a', Math.min(1, (this.phaseT - 40) / 240), 'Todas as maldições foram exorcizadas!');
  }

  drawEnemyBars(ctx) {
    for (const e of this.enemies) {
      if (e.state === 'ko' || e.entering || e === this.boss) continue;
      const x = e.x, y = e.y - 165 * e.ls - 14, bw = 54;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - bw / 2 - 2, y - 2, bw + 4, 8);
      ctx.fillStyle = '#ff3a5a'; ctx.fillRect(x - bw / 2, y, bw * e.hp / e.maxHp, 4);
      ctx.font = "700 11px 'Rajdhani', sans-serif"; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(e.ch.short, x, y - 4);
      ctx.restore();
    }
  }

  drawHUD(ctx) {
    const w = this.world, p = this.player;
    ctx.save();
    if (w.cine && w.cine.phase === 'cutin') ctx.globalAlpha = 0.25;
    Match.prototype.drawBar.call(this, ctx, p, 0);
    Match.prototype.drawCE.call(this, ctx, p, 0);
    if (this.boss && this.boss.state !== 'ko') Match.prototype.drawBar.call(this, ctx, this.boss, 1);
    else {
      // painel da direita: área, onda, inimigos
      const A = WAVE_LEVEL[this.area];
      ctx.textAlign = 'right';
      ctx.font = "34px 'Bebas Neue', Impact, sans-serif"; ctx.lineWidth = 5; ctx.strokeStyle = '#000';
      const t1 = A.name + '  •  ONDA ' + Math.min(this.wave + 1, A.waves.length) + '/' + A.waves.length;
      ctx.strokeText(t1, W - 30, 46); ctx.fillStyle = '#ffd23a'; ctx.fillText(t1, W - 30, 46);
      ctx.font = "700 16px 'Rajdhani', sans-serif"; ctx.fillStyle = '#fff';
      const left = this.alive().length + this.pending;
      ctx.strokeText('Maldições: ' + left + '   •   Exorcizadas: ' + this.kills, W - 30, 70);
      ctx.fillText('Maldições: ' + left + '   •   Exorcizadas: ' + this.kills, W - 30, 70);
    }
    // pontos e tempo
    ctx.textAlign = 'center';
    ctx.font = "30px 'Bebas Neue', Impact, sans-serif"; ctx.lineWidth = 5; ctx.strokeStyle = '#000';
    const sc = String(this.score).padStart(6, '0');
    ctx.strokeText(sc, W / 2, 40); ctx.fillStyle = '#fff'; ctx.fillText(sc, W / 2, 40);
    const secs = Math.floor(this.time / 60);
    ctx.font = "700 14px 'Rajdhani', sans-serif"; ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText(Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'), W / 2, 58);
    // mapa de progresso
    const mx = W / 2 - 80, my = 72;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(mx, my, 160, 6);
    const prog = (this.area + (this.phase === 'go' ? 1 - this.scrollLeft / AREA_LEN : 0)) / (WAVE_LEVEL.length - 1);
    ctx.fillStyle = '#ffd23a'; ctx.fillRect(mx + 160 * (1 - prog), my, 160 * prog, 6);
    for (let i = 0; i < WAVE_LEVEL.length; i++) {
      const x = mx + 160 * (1 - i / (WAVE_LEVEL.length - 1));
      ctx.fillStyle = i <= this.area ? '#ffd23a' : '#555';
      ctx.beginPath(); ctx.arc(x, my + 3, i === WAVE_LEVEL.length - 1 ? 6 : 4, 0, TAU); ctx.fill();
    }
    // combo
    if (p.comboShowT > 0 && p.comboShow >= 2) {
      ctx.globalAlpha = p.comboShowT < 15 ? p.comboShowT / 15 : 1;
      ctx.textAlign = 'left';
      ctx.font = "64px 'Bebas Neue', Impact, sans-serif"; ctx.lineWidth = 6;
      ctx.strokeText(p.comboShow, 70, 190); ctx.fillStyle = p.ch.color; ctx.fillText(p.comboShow, 70, 190);
      const nw = ctx.measureText(String(p.comboShow)).width;
      ctx.font = "26px 'Bebas Neue', Impact, sans-serif";
      ctx.strokeText('HITS', 78 + nw, 186); ctx.fillStyle = '#fff'; ctx.fillText('HITS', 78 + nw, 186);
    }
    ctx.restore();
  }

  drawArrow(ctx) {
    // seta piscando apontando para a esquerda (estilo "GO!" dos beat 'em ups)
    const t = this.world.frame;
    const on = Math.floor(t / 20) % 2 === 0;
    ctx.save();
    ctx.globalAlpha = on ? 1 : 0.35;
    const x = 70 + Math.sin(t * 0.2) * 10, y = 250;
    ctx.translate(x, y);
    ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(50, -45); ctx.lineTo(50, -20); ctx.lineTo(110, -20); ctx.lineTo(110, 20); ctx.lineTo(50, 20); ctx.lineTo(50, 45);
    ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.font = "44px 'Bebas Neue', Impact, sans-serif"; ctx.textAlign = 'left';
    ctx.lineWidth = 6; ctx.strokeText('SIGA!', 125, 16);
    ctx.fillStyle = '#ffd23a'; ctx.fillText('SIGA!', 125, 16);
    ctx.restore();
  }

  drawBannerText(ctx) {
    const b = this.bannerText;
    if (!b) return;
    this.bigText(ctx, b.text, b.color, b.t / b.life, b.sub, 70);
  }

  bigText(ctx, text, color, k, sub, size = 80) {
    ctx.save();
    ctx.translate(W / 2, H / 2 - 50);
    const sc = k < 0.12 ? lerp(2, 1, easeOut(k / 0.12)) : 1;
    ctx.globalAlpha = k > 0.88 ? Math.max(0, (1 - k) / 0.12) : Math.min(1, k / 0.08);
    ctx.scale(sc, sc);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${size}px 'Bebas Neue', Impact, sans-serif`;
    ctx.lineWidth = 9; ctx.strokeStyle = '#000'; ctx.strokeText(text, 0, 0);
    const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, color);
    ctx.fillStyle = g; ctx.fillText(text, 0, 0);
    if (sub) {
      ctx.font = "700 24px 'Rajdhani', sans-serif"; ctx.lineWidth = 5;
      ctx.strokeText(sub, 0, size * 0.75); ctx.fillStyle = '#fff'; ctx.fillText(sub, 0, size * 0.75);
    }
    ctx.restore();
  }
}
