// ===== Inteligência artificial (CPU) =====
const AI_LEVELS = {
  facil: { react: 22, block: 0.25, aggr: 0.35, combo: 0.3, special: 0.25 },
  normal: { react: 12, block: 0.55, aggr: 0.55, combo: 0.65, special: 0.45 },
  dificil: { react: 6, block: 0.85, aggr: 0.75, combo: 0.95, special: 0.6 },
};

class AIInput {
  constructor(level) {
    this.cfg = AI_LEVELS[level] || AI_LEVELS.normal;
    this.held = {}; this.pressed = {};
    this.intent = null; this.intentT = 0;
    this.press = []; // fila de botões a apertar {btn, at}
    this.t = 0; this.blockDecision = 0; this.blockT = 0;
    this.dummy = false;
  }
  poll() {}
  think(me, w) {
    this.t++;
    for (const b of BUTTONS) { this.held[b] = false; this.pressed[b] = false; }
    if (this.dummy) return this.thinkDummy(me, w);
    const o = me.opp;
    if (!o || !w.inputEnabled) return;
    const c = this.cfg;
    const dx = o.x - me.x, dist = Math.abs(dx);
    const fwd = dx >= 0 ? 'right' : 'left', back = dx >= 0 ? 'left' : 'right';

    // fila de botões programados (combos)
    if (this.press.length && this.press[0].at <= this.t) {
      const p = this.press.shift();
      this.pressed[p.btn] = true; this.held[p.btn] = true;
      if (p.down) this.held.down = true;
    }

    // defesa
    const threat = (o.state === 'attack' && dist < 260) || w.projectiles.some(p => p.owner === o && Math.abs(p.x - me.x) < 260 && Math.sign(p.vx) === Math.sign(me.x - p.x));
    if (threat && me.actionable()) {
      if (this.blockT <= 0) { this.blockDecision = Math.random() < c.block; this.blockT = c.react; }
      if (this.blockDecision) {
        this.held[back] = true;
        const low = o.move && o.move.level === 'low';
        if (low) this.held.down = true;
        return;
      }
    }
    if (this.blockT > 0) this.blockT--;
    if (me.state === 'blockstun') { this.held[back] = true; if (me.crouching) this.held.down = true; return; }

    // super
    if (me.ce >= 100 && Math.random() < 0.02 && me.actionable() && o.state !== 'knockdown') { this.pressed.super = true; return; }

    // escolhe nova intenção
    this.intentT--;
    if (this.intentT <= 0 || !this.intent) {
      const r = Math.random();
      if (dist > 320) this.intent = r < c.special && this.hasRanged(me) ? 'zone' : r < 0.85 ? 'approach' : 'jumpIn';
      else if (dist > 120) this.intent = r < c.aggr ? 'approach' : r < c.aggr + c.special * 0.6 && this.hasRanged(me) ? 'zone' : r < 0.9 ? 'jumpIn' : 'wait';
      else this.intent = r < c.aggr ? 'attack' : r < 0.85 ? 'poke' : 'retreat';
      this.intentT = randi(12, 35);
    }

    if (!me.actionable() && me.state !== 'jump') {
      // confirmação de combo
      if (me.state === 'attack' && me.moveHit && this.press.length === 0 && Math.random() < c.combo * 0.25) {
        const m = me.move.id;
        if (m === 'light1') this.queue('light', 3);
        else if (m === 'light2') this.queue(Math.random() < 0.5 ? 'light' : 'medium', 3);
        else if ((m === 'light3' || m === 'medium') && Math.random() < c.special) this.queue(choice(['sp1', 'sp2']), 3);
      }
      return;
    }
    switch (this.intent) {
      case 'approach':
        this.held[fwd] = true;
        if (dist < 110) this.intent = 'attack';
        break;
      case 'retreat': this.held[back] = true; break;
      case 'jumpIn':
        if (me.isGrounded()) { this.held.up = true; this.held[fwd] = true; this.pressed.up = true; this.intent = 'airAttack'; this.intentT = 40; }
        break;
      case 'airAttack':
        if (!me.isGrounded() && dist < 110 && me.vy > -4) { this.pressed[Math.random() < 0.5 ? 'medium' : 'light'] = true; this.intent = 'attack'; this.intentT = 20; }
        break;
      case 'zone':
        if (me.actionable() && this.t % 4 === 0) { this.pressed[this.rangedBtn(me)] = true; this.intent = 'wait'; this.intentT = randi(30, 60); }
        break;
      case 'poke':
        if (this.t % 6 === 0) { if (Math.random() < 0.5) { this.held.down = true; this.pressed.medium = true; } else this.pressed.light = true; this.intent = 'wait'; this.intentT = 20; }
        break;
      case 'attack':
        if (dist > 120) { this.held[fwd] = true; break; }
        if (this.press.length === 0) {
          const r = Math.random();
          if (r < 0.45) { this.pressed.light = true; if (Math.random() < c.combo) { this.queue('light', 9); this.queue('light', 18); } }
          else if (r < 0.65) this.pressed.medium = true;
          else if (r < 0.8) { this.held.down = true; this.pressed.medium = true; }
          else if (r < 0.8 + c.special * 0.3) this.pressed[choice(['sp1', 'sp2'])] = true;
          else this.pressed.light = true;
          this.intent = 'wait'; this.intentT = randi(10, 25);
        }
        break;
      case 'wait':
        if (Math.random() < 0.3) this.held[back] = true;
        break;
    }
  }
  queue(btn, delay) { this.press.push({ btn, at: this.t + delay }); }
  hasRanged(me) { return ['gojo', 'sukuna', 'megumi', 'toji', 'mahito', 'mahoraga', 'yuta'].includes(me.ch.id); }
  rangedBtn(me) {
    switch (me.ch.id) {
      case 'gojo': return Math.random() < 0.5 ? 'sp1' : 'sp2';
      case 'sukuna': return 'sp1';
      case 'megumi': return Math.random() < 0.6 ? 'sp1' : 'sp2';
      case 'toji': return 'sp1';
      case 'mahito': return 'sp2';
      case 'mahoraga': return 'sp2';
      case 'yuta': return 'sp1';
    }
    return 'sp1';
  }
  thinkDummy(me, w) {
    // boneco de treino: fica parado (ou defende, se configurado)
    if (this.dummyBlock) {
      const o = me.opp;
      const back = o.x >= me.x ? 'left' : 'right';
      this.held[back] = true;
      if (o.move && o.move.level === 'low') this.held.down = true;
    }
  }
}
