// ===== Entrada: teclado + gamepad =====
const BUTTONS = ['left', 'right', 'up', 'down', 'light', 'medium', 'sp1', 'sp2', 'super', 'dash'];

const KEYMAPS = [
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'],
    light: ['KeyJ'], medium: ['KeyK'], sp1: ['KeyL'], sp2: ['KeyI'], super: ['KeyO'], dash: ['KeyQ'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'],
    light: ['Numpad1', 'Comma'], medium: ['Numpad2', 'Period'], sp1: ['Numpad3', 'Slash'],
    sp2: ['Numpad4', 'Semicolon'], super: ['Numpad5', 'Quote'], dash: ['Numpad0', 'Backslash'] },
];

const Keys = {
  down: new Set(),
  pressedQueue: new Set(),
  init() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Slash', 'Quote'].includes(e.code)) e.preventDefault();
      if (!this.down.has(e.code)) this.pressedQueue.add(e.code);
      this.down.add(e.code);
      SFX.init();
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => this.down.clear());
    window.addEventListener('mousedown', () => SFX.init());
  },
  // Chamado uma vez por frame lógico
  consume() { const q = this.pressedQueue; this.pressedQueue = new Set(); return q; },
};

function readPad(index) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && pads[index];
  if (!p) return null;
  const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  return {
    left: b(14) || ax < -0.5, right: b(15) || ax > 0.5, up: b(12) || ay < -0.6, down: b(13) || ay > 0.6,
    light: b(0), medium: b(2), sp1: b(1), sp2: b(3), super: b(5) || b(7), dash: b(4) || b(6),
    start: b(9),
  };
}

class PlayerInput {
  constructor(idx) {
    this.idx = idx;
    this.held = {}; this.pressed = {}; this.prev = {};
    this.padPrevStart = false;
  }
  poll(pressedCodes) {
    const map = KEYMAPS[this.idx];
    const pad = readPad(this.idx);
    for (const b of BUTTONS) {
      const keyHeld = map[b].some(c => Keys.down.has(c));
      const keyPressed = map[b].some(c => pressedCodes.has(c));
      const padHeld = pad ? pad[b] : false;
      this.held[b] = keyHeld || padHeld;
      this.pressed[b] = keyPressed || (padHeld && !this.prev[b]);
      this.prev[b] = padHeld;
    }
    const st = pad ? pad.start : false;
    this.pressed.start = st && !this.padPrevStart;
    this.padPrevStart = st;
  }
}
