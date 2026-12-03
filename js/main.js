// ===== Aplicação: telas, navegação e loop principal =====
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const NAV = {
  p1: { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], confirm: ['Enter', 'Space', 'KeyJ', 'NumpadEnter'], back: ['Escape', 'Backspace', 'KeyK'] },
  // em VERSUS, cada jogador tem seu próprio conjunto na seleção
  vs1: { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], confirm: ['KeyJ', 'Space', 'Enter'], back: ['KeyK', 'Escape', 'Backspace'] },
  vs2: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], confirm: ['Numpad1', 'Comma', 'NumpadEnter'], back: ['Numpad2', 'Period'] },
};
const ACTIONS = ['up', 'down', 'left', 'right', 'confirm', 'back'];

const OPT_VALUES = {
  difficulty: [['facil', 'FÁCIL'], ['normal', 'NORMAL'], ['dificil', 'DIFÍCIL']],
  rounds: [[1, '1'], [2, '2'], [3, '3']],
  time: [[60, '60 s'], [99, '99 s'], [999, '∞']],
  sfx: Array.from({ length: 11 }, (_, i) => [i, i === 0 ? 'MUDO' : String(i * 10) + '%']),
  music: Array.from({ length: 11 }, (_, i) => [i, i === 0 ? 'MUDO' : String(i * 10) + '%']),
};

const App = {
  screen: null,
  opts: { difficulty: 'normal', rounds: 2, time: 99, sfx: 8, music: 5 },
  cfg: { mode: 'cpu', p1: 'gojo', p2: 'sukuna', stage: 0 },
  match: null,
  focus: 0,
  padIn: [new PlayerInput(0), new PlayerInput(1)],

  init() {
    try { Object.assign(this.opts, JSON.parse(localStorage.getItem('jjclash_opts') || '{}')); } catch (e) { }
    this.applyVolumes();
    this.bgCanvas = $('#bg'); this.gameCanvas = $('#game');
    this.bgCtx = this.bgCanvas.getContext('2d'); this.gameCtx = this.gameCanvas.getContext('2d');
    this.menuBG = new MenuBG({ getContext: () => this.bgCtx });
    this.showcase = new Showcase($('#showcase'));
    this.prev = [new CharPreview($('#prev-p1'), 0), new CharPreview($('#prev-p2'), 1)];
    this.resPrev = new CharPreview($('#res-canvas'), 0); this.resPrev.zoom = 400;
    this.buildSelect();
    this.buildStages();
    this.bindMouse();
    window.addEventListener('resize', () => this.resize());
    this.resize();
    Keys.init();
    this.show('scr-title');
    this.last = performance.now(); this.acc = 0;
    requestAnimationFrame((t) => this.loop(t));
  },

  resize() {
    const wrap = $('#wrap');
    const s = Math.min(window.innerWidth / W, window.innerHeight / H);
    wrap.style.width = Math.floor(W * s) + 'px';
    wrap.style.height = Math.floor(H * s) + 'px';
    wrap.style.setProperty('--s', s);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const k = Math.min(2, s * dpr);
    this.renderScale = k;
    for (const c of [this.bgCanvas, this.gameCanvas]) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
  },

  applyVolumes() { SFX.setVolumes(this.opts.sfx / 10, this.opts.music / 10 * 0.9); },
  saveOpts() { try { localStorage.setItem('jjclash_opts', JSON.stringify(this.opts)); } catch (e) { } },

  // ---------- telas ----------
  show(id) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    this.screen = id;
    const fight = id === 'scr-pause' || this.screen === null;
    this.gameCanvas.style.display = (this.match && (id === null || id === 'scr-pause')) ? 'block' : 'none';
    this.bgCanvas.style.display = (this.match && (id === null || id === 'scr-pause')) ? 'none' : 'block';
    const scr = id ? $('#' + id) : null;
    this.items = scr ? Array.from(scr.querySelectorAll('.item')) : [];
    this.focus = 0;
    this.updateFocus();
    if (id === 'scr-menu') { this.menuBG.setAccent(this.showcase.ch.color); this.updateShowcaseInfo(); SFX.startMusic('menu'); }
    if (id === 'scr-options') this.renderOpts();
  },
  updateFocus() { this.items.forEach((it, i) => it.classList.toggle('focus', i === this.focus)); },
  transition(fn) {
    const f = $('#fade');
    f.classList.add('on');
    setTimeout(() => { fn(); setTimeout(() => f.classList.remove('on'), 60); }, 260);
  },

  bindMouse() {
    $('#scr-title').addEventListener('click', () => this.titleGo());
    document.addEventListener('mouseover', (e) => {
      const it = e.target.closest('.item');
      if (it && this.items.includes(it)) { const i = this.items.indexOf(it); if (i !== this.focus) { this.focus = i; this.updateFocus(); SFX.play('menuMove'); } }
    });
    document.addEventListener('click', (e) => {
      SFX.init();
      const it = e.target.closest('.item');
      if (it && this.items.includes(it)) { this.focus = this.items.indexOf(it); this.activate(it); }
    });
  },

  titleGo() {
    if (this.screen !== 'scr-title') return;
    SFX.init(); SFX.play('gong');
    $('.title-wrap').classList.add('glitch');
    this.transition(() => this.show('scr-menu'));
  },

  // ---------- leitura de navegação ----------
  readNav(codes, set) {
    const o = {};
    for (const a of ACTIONS) o[a] = set[a].some(c => codes.has(c));
    return o;
  },
  padNav(i) {
    const p = this.padIn[i];
    p.poll(new Set());
    const r = p.pressed;
    return { up: r.up, down: r.down, left: r.left, right: r.right, confirm: r.light || r.start, back: r.medium };
  },
  merge(a, b) { const o = {}; for (const k of ACTIONS) o[k] = a[k] || b[k]; return o; },

  activate(it) {
    const act = it.dataset.act;
    const scr = this.screen;
    if (scr === 'scr-options') {
      if (act === 'back') { SFX.play('menuBack'); this.show('scr-menu'); } else this.changeOpt(it.dataset.opt, 1);
      return;
    }
    SFX.play('menuConfirm');
    if (scr === 'scr-menu') {
      if (act === 'cpu' || act === 'versus' || act === 'training' || act === 'waves') { this.cfg.mode = act; this.transition(() => this.enterSelect()); }
      else if (act === 'controls') this.show('scr-controls');
      else if (act === 'options') this.show('scr-options');
    } else if (scr === 'scr-controls') { if (act === 'back') this.show('scr-menu'); }
    else if (scr === 'scr-pause') {
      if (act === 'resume') this.resume();
      else if (act === 'moves') { this.moveListSide = 1 - (this.moveListSide || 0); this.renderMoveList(); }
      else if (act === 'restart') this.transition(() => this.startMatch());
      else if (act === 'charsel') this.transition(() => { this.match = null; this.enterSelect(); });
      else if (act === 'quit') this.transition(() => { this.match = null; this.show('scr-menu'); });
    } else if (scr === 'scr-result') {
      if (act === 'rematch') this.transition(() => this.startMatch());
      else if (act === 'charsel') this.transition(() => { this.match = null; this.enterSelect(); });
      else if (act === 'quit') this.transition(() => { this.match = null; this.show('scr-menu'); });
    }
  },

  listNav(n) {
    if (!this.items.length) return;
    const vertical = true;
    if (n.up || n.down) {
      this.focus = (this.focus + (n.down ? 1 : -1) + this.items.length) % this.items.length;
      this.updateFocus(); SFX.play('menuMove');
    }
    if (this.screen === 'scr-options' && (n.left || n.right)) {
      const it = this.items[this.focus];
      if (it.dataset.opt) this.changeOpt(it.dataset.opt, n.right ? 1 : -1);
    }
    if (n.confirm) this.activate(this.items[this.focus]);
  },

  // ---------- opções ----------
  renderOpts() {
    for (const el of $$('#scr-options .opt')) {
      const k = el.dataset.opt;
      const v = OPT_VALUES[k].find(x => x[0] === this.opts[k]);
      el.querySelector('.val').textContent = v ? v[1] : '';
    }
  },
  changeOpt(k, d) {
    const vals = OPT_VALUES[k];
    let i = vals.findIndex(x => x[0] === this.opts[k]);
    i = clamp(i + d, 0, vals.length - 1);
    this.opts[k] = vals[i][0];
    this.applyVolumes(); this.saveOpts(); this.renderOpts();
    SFX.play('menuMove');
  },

  // ---------- seleção de personagem ----------
  buildSelect() {
    const grid = $('#sel-grid');
    this.cards = CHARACTERS.map((ch, i) => {
      const d = document.createElement('div');
      d.className = 'card';
      d.innerHTML = `<canvas width="120" height="156"></canvas><div class="cname">${ch.short}</div><div class="tag t1">P1</div><div class="tag t2">P2</div>` +
        (ch.premium ? `<div class="prem">★ PREMIUM</div><div class="price">${ch.premium.price}</div>` : '');
      if (ch.premium) d.classList.add('premium');
      d.addEventListener('mouseenter', () => { if (this.screen === 'scr-select') this.selMove(this.selActive(), i - this.sel.cur[this.selActive()], true); });
      d.addEventListener('click', () => { if (this.screen === 'scr-select') { this.selMove(this.selActive(), i - this.sel.cur[this.selActive()], true); this.selConfirm(this.selActive()); } });
      grid.appendChild(d);
      return d;
    });
    // pinta depois que as fontes carregarem
    const paint = () => this.cards.forEach((d, i) => paintCard(d.querySelector('canvas'), CHARACTERS[i]));
    paint();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
  },
  selActive() {
    if (this.cfg.mode === 'versus') return this.sel.lastMover || 0;
    return this.sel.locked[0] ? 1 : 0;
  },
  enterSelect() {
    const idx = (id) => Math.max(0, CHARACTERS.findIndex(c => c.id === id));
    this.sel = { cur: [idx(this.cfg.p1), idx(this.cfg.p2)], locked: [false, false], doneT: 0, lastMover: 0 };
    $('#sel-mode').textContent = { cpu: 'ARCADE', versus: 'VERSUS', training: 'TREINAMENTO', waves: 'MODO ONDAS' }[this.cfg.mode];
    this.show('scr-select');
    $('#scr-select').classList.toggle('solo', this.cfg.mode === 'waves');
    this.prev[0].ch = null; this.prev[1].ch = null;
    this.refreshSelect();
    SFX.startMusic('menu');
  },
  selMove(p, d, silent) {
    if (this.sel.locked[p] || !d) return;
    const n = CHARACTERS.length;
    this.sel.cur[p] = (this.sel.cur[p] + d + n) % n;
    this.sel.lastMover = p;
    if (!silent || d) SFX.play('menuMove');
    this.refreshSelect();
  },
  selConfirm(p) {
    if (this.sel.locked[p]) return;
    this.sel.locked[p] = true;
    SFX.play('menuConfirm'); SFX.play('announce');
    const pv = this.prev[p];
    if (pv.f) { pv.f.setState('victory'); pv.hold = true; }
    pv.w && pv.w.fx.add({ type: 'ring', x: pv.f.x, y: GROUND - 90, r0: 10, r1: 260, color: CHARACTERS[this.sel.cur[p]].color, w: 10, life: 26, add: true });
    if (this.cfg.mode !== 'versus' && p === 0) this.sel.lastMover = 1;
    if (this.cfg.mode === 'waves' && p === 0) this.sel.locked[1] = true;
    this.refreshSelect();
  },
  selBack() {
    const s = this.sel;
    if (this.cfg.mode === 'waves' && s.locked[0]) { s.locked[0] = s.locked[1] = false; this.prev[0].hold = false; this.prev[0].f.setState('idle'); }
    else if (s.locked[1]) { s.locked[1] = false; this.prev[1].hold = false; this.prev[1].f.setState('idle'); }
    else if (s.locked[0]) { s.locked[0] = false; this.prev[0].hold = false; this.prev[0].f.setState('idle'); }
    else { SFX.play('menuBack'); this.show('scr-menu'); return; }
    SFX.play('menuBack');
    this.refreshSelect();
  },
  refreshSelect() {
    const s = this.sel;
    this.cards.forEach((c, i) => { c.classList.toggle('c1', s.cur[0] === i); c.classList.toggle('c2', this.cfg.mode !== 'waves' && s.cur[1] === i); });
    for (let p = 0; p < 2; p++) {
      const ch = CHARACTERS[s.cur[p]];
      const side = $('.sel-side.' + (p ? 'p2' : 'p1'));
      side.querySelector('.sel-kanji').textContent = ch.kanji;
      side.querySelector('.sel-name').textContent = ch.name;
      side.querySelector('.sel-title').textContent = ch.title;
      side.classList.toggle('locked', s.locked[p]);
      side.classList.toggle('waiting', this.cfg.mode !== 'versus' && p === 1 && !s.locked[0]);
      side.querySelector('.pl-tag').textContent = p === 0 ? 'P1' : (this.cfg.mode === 'versus' ? 'P2' : this.cfg.mode === 'training' ? 'BONECO' : 'CPU');
      this.prev[p].setChar(ch, true);
    }
    const a = this.cfg.mode === 'versus' ? s.lastMover : this.selActive();
    const ch = CHARACTERS[s.cur[a]];
    this.menuBG.setAccent(ch.color);
    const sup = SUPERS[ch.super];
    const mv = ch.moves;
    $('#sel-detail').style.setProperty('--c', ch.color);
    $('#sel-detail').innerHTML = `
      ${ch.premium ? `<div class="prem-note">★ PERSONAGEM PREMIUM — ${ch.premium.price}<br><span>A loja ainda não está disponível: liberado para teste.</span></div>` : ''}
      <div class="desc">${ch.desc}</div>
      <div class="stats">${Object.entries(ch.stats).map(([k, v]) => `<span>${k.toUpperCase()}</span><div class="bar"><i style="width:${v * 20}%"></i></div>`).join('')}</div>
      <div class="techs">
        <div><b>Técnica 1:</b> ${mv.sp1.name}</div>
        <div><b>Técnica 2:</b> ${mv.sp2.name}${mv.sp2down ? ` <span style="opacity:.7">(↓: ${mv.sp2down.name})</span>` : ''}</div>
        <div><b>${sup.type === 'domain' ? 'Domínio' : 'Super'}:</b> ${sup.name.charAt(0) + sup.name.slice(1).toLowerCase()}</div>
      </div>`;
  },
  selectUpdate(codes) {
    const s = this.sel;
    if (s.locked[0] && s.locked[1]) {
      s.doneT++;
      if (s.doneT === 50) {
        this.cfg.p1 = CHARACTERS[s.cur[0]].id; this.cfg.p2 = CHARACTERS[s.cur[1]].id;
        this.transition(() => this.enterStage());
      }
      const back = this.readNav(codes, NAV.p1).back;
      if (back && s.doneT < 45) { s.doneT = 0; this.selBack(); }
      return;
    }
    if (this.cfg.mode === 'versus') {
      const n1 = this.merge(this.readNav(codes, NAV.vs1), this.padNav(0));
      const n2 = this.merge(this.readNav(codes, NAV.vs2), this.padNav(1));
      [n1, n2].forEach((n, p) => {
        if (n.left || n.up) this.selMove(p, -1);
        if (n.right || n.down) this.selMove(p, 1);
        if (n.confirm) this.selConfirm(p);
        if (n.back) { if (s.locked[p]) { s.locked[p] = false; this.prev[p].hold = false; this.prev[p].f.setState('idle'); SFX.play('menuBack'); this.refreshSelect(); } else if (p === 0) this.selBack(); }
      });
    } else {
      const n = this.merge(this.merge(this.readNav(codes, NAV.p1), this.readNav(codes, NAV.vs2)), this.merge(this.padNav(0), this.padNav(1)));
      const p = this.selActive();
      if (n.left || n.up) this.selMove(p, -1);
      if (n.right || n.down) this.selMove(p, 1);
      if (n.confirm) this.selConfirm(p);
      if (n.back) this.selBack();
    }
  },

  // ---------- cenários ----------
  buildStages() {
    const grid = $('#stage-grid');
    STAGES.forEach((st, i) => {
      const d = document.createElement('div');
      d.className = 'stage-card item';
      d.dataset.stage = i;
      d.innerHTML = `<canvas width="320" height="180"></canvas><div class="sname">${st.name}</div><div class="ssub">${st.sub.toUpperCase()}</div>`;
      grid.appendChild(d);
      paintStageThumb(d.querySelector('canvas'), st);
    });
  },
  enterStage() {
    this.show('scr-stage');
    this.focus = this.cfg.stage || 0; this.updateFocus();
  },
  stageUpdate(codes) {
    const n = this.merge(this.merge(this.readNav(codes, NAV.p1), this.readNav(codes, NAV.vs2)), this.merge(this.padNav(0), this.padNav(1)));
    if (n.left || n.up) { this.focus = (this.focus + this.items.length - 1) % this.items.length; this.updateFocus(); SFX.play('menuMove'); }
    if (n.right || n.down) { this.focus = (this.focus + 1) % this.items.length; this.updateFocus(); SFX.play('menuMove'); }
    if (n.back) { SFX.play('menuBack'); this.enterSelect(); return; }
    if (n.confirm) this.pickStage(this.focus);
  },
  pickStage(i) {
    this.cfg.stage = i;
    SFX.play('menuConfirm'); SFX.play('gong');
    this.transition(() => this.startMatch());
  },

  // ---------- luta ----------
  startMatch() {
    const cfg = Object.assign({}, this.cfg, { difficulty: this.opts.difficulty, rounds: this.opts.rounds, time: this.opts.time });
    const cbs = { onMatchEnd: (r) => this.onMatchEnd(r) };
    this.match = cfg.mode === 'waves' ? new WaveMode(cfg, cbs) : new Match(cfg, cbs);
    this.show(null);
    this.moveListSide = 0;
  },
  pause() {
    if (!this.match || this.match.phase === 'matchEnd') return;
    this.match.paused = true;
    this.renderMoveList();
    this.show('scr-pause');
    SFX.play('menuBack');
  },
  resume() { this.match.paused = false; this.show(null); Keys.consume(); },
  renderMoveList() {
    const f = this.moveListSide ? this.match.f2 : this.match.f1;
    const ch = f.ch, mv = ch.moves, sup = SUPERS[ch.super];
    const row = (name, key, cls = '') => `<div class="mv ${cls}"><span>${name}</span><span class="k">${key}</span></div>`;
    const cost = (m) => ch.noCE ? '' : (m.cost ? ` • ${m.cost}%` : '');
    $('#movelist').innerHTML = `<div class="mv-char" style="color:${ch.color}">${ch.name} <span style="opacity:.5;font-size:.7em">(P${f.side + 1} — "Lista de golpes" alterna)</span></div>` +
      row('Combo leve (x3)', 'LEVE, LEVE, LEVE') +
      row('Chute lateral', 'MÉDIO') +
      row('Soco baixo / Rasteira', '↓ + LEVE / ↓ + MÉDIO') +
      row('Ataques aéreos', 'no ar: LEVE / MÉDIO') +
      row(mv.sp1.name, 'TÉCNICA 1' + cost(mv.sp1)) +
      row(mv.sp2.name, 'TÉCNICA 2' + cost(mv.sp2)) +
      (mv.sp2down ? row(mv.sp2down.name, '↓ + TÉCNICA 2' + cost(mv.sp2down)) : '') +
      row((sup.type === 'domain' ? 'Expansão de Domínio: ' : 'Técnica Máxima: ') + sup.name, 'DOMÍNIO (100%)', 'sup') +
      row('Dash', 'Q (P1) • Num 0 ou \\ (P2) • segure ←/→ para a direção') +
      (ch.noCE ? `<div class="mv" style="opacity:.8"><span>Restrição Celestial: técnicas sem custo (com recarga)</span></div>` : '');
  },
  onMatchEnd(r) {
    setTimeout(() => {
      this.transition(() => {
        this.show('scr-result');
        const ch = r.winner.ch;
        $('#scr-result').classList.toggle('wave', !!r.wave);
        if (r.wave) {
          const secs = Math.floor(r.time / 60);
          $('.res-win').textContent = r.won ? 'MISSÃO CUMPRIDA' : 'GAME OVER';
          $('#res-name').textContent = ch.name;
          $('#res-name').style.color = ch.color;
          $('#res-quote').innerHTML = `Maldições exorcizadas: <b>${r.kills}</b><br>Tempo: <b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b> &nbsp;•&nbsp; Pontos: <b>${r.score}</b>`;
          this.resPrev.ch = null; this.resPrev.setChar(ch, false);
          if (r.won) { this.resPrev.f.setState('victory'); this.resPrev.hold = true; }
          this.menuBG.setAccent(r.won ? ch.color : '#ff2a3a');
          SFX.startMusic('menu');
          return;
        }
        const cpuWon = this.cfg.mode === 'cpu' && r.winner.side === 1;
        $('.res-win').textContent = cpuWon ? 'DERROTA' : 'VITÓRIA';
        $('#res-name').textContent = (this.cfg.mode === 'versus' ? `P${r.winner.side + 1} • ` : '') + ch.name;
        $('#res-name').style.color = ch.color;
        $('#res-quote').textContent = '“' + choice(ch.quotes) + '”';
        this.resPrev.ch = null;
        this.resPrev.setChar(ch, false);
        this.resPrev.f.setState('victory'); this.resPrev.hold = true;
        this.menuBG.setAccent(ch.color);
        SFX.startMusic('menu');
      });
    }, 400);
  },

  // ---------- loop ----------
  loop(now) {
    const dt = Math.min(100, now - this.last); this.last = now;
    this.acc += dt;
    let steps = 0;
    while (this.acc >= 1000 / 60 && steps < 4) {
      this.step(steps === 0 ? Keys.consume() : new Set());
      this.acc -= 1000 / 60; steps++;
    }
    if (steps >= 4) this.acc = 0;
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  },

  step(codes) {
    const scr = this.screen;
    const inFight = this.match && (scr === null);
    if (inFight) {
      const pad = [readPad(0), readPad(1)];
      const startPressed = this.padIn.some((p, i) => { p.poll(new Set()); return p.pressed.start; });
      if (codes.has('Escape') || codes.has('KeyP') || startPressed) { this.pause(); return; }
      if (codes.has('F2') && this.match.training) this.match.inputs[1].dummyBlock = !this.match.inputs[1].dummyBlock;
      this.match.update(codes);
      return;
    }
    this.menuBG.update();
    if (scr === 'scr-title') {
      const n = this.merge(this.readNav(codes, NAV.p1), this.padNav(0));
      if (n.confirm || codes.has('Enter')) this.titleGo();
    } else if (scr === 'scr-menu') {
      this.showcase.update();
      if (this.showcase.t % 330 === 0) this.updateShowcaseInfo();
      const n = this.merge(this.readNav(codes, NAV.p1), this.padNav(0));
      if (n.back) { this.show('scr-title'); return; }
      this.listNav(n);
    } else if (scr === 'scr-select') {
      this.prev.forEach(p => { p.update(); if (p.hold && p.f && p.f.state !== 'victory' && p.f.actionable()) p.f.setState('victory'); });
      this.selectUpdate(codes);
    } else if (scr === 'scr-stage') {
      this.stageUpdate(codes);
    } else if (scr === 'scr-controls' || scr === 'scr-options') {
      const n = this.merge(this.readNav(codes, NAV.p1), this.padNav(0));
      if (n.back) { SFX.play('menuBack'); this.show('scr-menu'); return; }
      this.listNav(n);
    } else if (scr === 'scr-pause') {
      const n = this.merge(this.readNav(codes, NAV.p1), this.padNav(0));
      if (n.back || codes.has('KeyP')) { this.resume(); return; }
      this.listNav(n);
    } else if (scr === 'scr-result') {
      this.resPrev.update();
      const n = this.merge(this.readNav(codes, NAV.p1), this.padNav(0));
      this.listNav(n);
    }
  },

  updateShowcaseInfo() {
    const ch = this.showcase.ch;
    $('#sc-kanji').textContent = ch.kanji;
    $('#sc-name').textContent = ch.name;
    $('#sc-name').style.color = ch.color;
    $('#sc-title').textContent = ch.title.toUpperCase();
    const info = $('.showcase-info');
    info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
    this.menuBG.setAccent(ch.color);
  },

  render() {
    const k = this.renderScale;
    if (this.match && (this.screen === null || this.screen === 'scr-pause')) {
      const ctx = this.gameCtx;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      this.match.draw(ctx);
      return;
    }
    const ctx = this.bgCtx;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    this.menuBG.draw();
    if (this.screen === 'scr-menu') this.showcase.draw();
    if (this.screen === 'scr-select') this.prev.forEach(p => p.draw());
    if (this.screen === 'scr-result') this.resPrev.draw();
  },
};

window.addEventListener('load', () => App.init());
