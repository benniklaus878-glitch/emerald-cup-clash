// Keyboard and mouse input.
// Move: WASD or arrow keys.  Shoot: Space or mouse click (aims at the pointer).
// Pass: X or K.  Switch player: Q or Tab.  Restart / start: Enter or R.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, down: false, clicked: false };
    this.shootPressed = false;
    this.passPressed = false;
    this.switchPressed = false;
    this.startPressed = false;

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
      if (!this.keys.has(k)) {
        if (k === ' ') this.shootPressed = true;
        if (k === 'x' || k === 'k') this.passPressed = true;
        if (k === 'q' || k === 'tab') this.switchPressed = true;
        if (k === 'enter' || k === 'r') this.startPressed = true;
      }
      this.keys.add(k);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());

    const toGame = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      };
    };
    canvas.addEventListener('mousemove', (e) => { this.mouse = { ...this.mouse, ...toGame(e) }; });
    canvas.addEventListener('mousedown', (e) => {
      this.mouse = { ...this.mouse, ...toGame(e), down: true, clicked: true };
      this.shootPressed = true;
    });
    canvas.addEventListener('mouseup', () => { this.mouse.down = false; });
  }

  moveVector() {
    let x = 0, y = 0;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    const len = Math.hypot(x, y) || 1;
    return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
  }

  consume() {
    const out = {
      shoot: this.shootPressed,
      pass: this.passPressed,
      switchPlayer: this.switchPressed,
      start: this.startPressed,
      mouseClicked: this.mouse.clicked,
    };
    this.shootPressed = this.passPressed = this.switchPressed = this.startPressed = false;
    this.mouse.clicked = false;
    return out;
  }
}
