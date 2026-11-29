// Keyboard and mouse input: two players share one keyboard, plus menu keys.
// P1: A/D move, W jump, S block, F light, G heavy, R special.
// P2: arrows move/jump/block, K light, L heavy, P special.

export const PLAYER_ONE_KEYS = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  light: 'KeyF',
  heavy: 'KeyG',
  special: 'KeyR',
};

export const PLAYER_TWO_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  light: 'KeyK',
  heavy: 'KeyL',
  special: 'KeyP',
};

// Keys the page must not scroll or trigger the browser with.
const CAPTURED = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space',
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyR',
  'KeyK', 'KeyL', 'KeyP', 'Enter',
]);

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();
    this.justPressed = new Set();
    this.clicks = [];
    this.onKeyDown = (event) => {
      if (CAPTURED.has(event.code)) event.preventDefault();
      if (event.repeat) return;
      this.down.add(event.code);
      this.justPressed.add(event.code);
    };
    this.onKeyUp = (event) => {
      this.down.delete(event.code);
    };
    this.onMouseDown = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / Math.max(1, rect.width);
      const scaleY = this.canvas.height / Math.max(1, rect.height);
      this.clicks.push({
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
      });
    };
    // Losing focus must never leave a key stuck down.
    this.onBlur = () => {
      this.down.clear();
      this.justPressed.clear();
    };
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
  }

  held(code) {
    return this.down.has(code);
  }

  pressed(code) {
    return this.justPressed.has(code);
  }

  click() {
    if (this.clicks.length === 0) return null;
    return this.clicks.shift();
  }

  // One player's controls this frame: axis -1/0/1, held block, edge-triggered actions.
  controls(keys) {
    const left = this.held(keys.left) ? -1 : 0;
    const right = this.held(keys.right) ? 1 : 0;
    return {
      axis: left + right,
      jump: this.pressed(keys.jump),
      block: this.held(keys.block),
      light: this.pressed(keys.light),
      heavy: this.pressed(keys.heavy),
      special: this.pressed(keys.special),
    };
  }

  menuPressed() {
    return this.pressed('Enter') || this.pressed('Space');
  }

  endFrame() {
    this.justPressed.clear();
  }
}
