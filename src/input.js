/* Keyboard and pointer state. Presses are latched until the next simulation
 * step reads them, so a tap shorter than one frame is never lost. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const BIND = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', Space: 'space', ArrowDown: 'down', KeyS: 'down',
    Enter: 'enter', NumpadEnter: 'enter', Escape: 'escape', KeyR: 'restart', KeyM: 'mute', KeyU: 'unlock', KeyX: 'force', KeyK: 'force', ShiftLeft: 'force',
  };

  class Input {
    constructor(canvas, onGesture) {
      this.codes = new Set();
      this.touched = new Set(); // actions held by a finger; see touch.js
      this.queue = []; // menu / system actions, handled once per frame
      this.typed = ''; // the last few letters, for a secret word
      this.jumpQueued = this.forceQueued = false;
      this.pointer = { x: -1, y: -1, moved: false, clicked: false };
      window.addEventListener('keydown', (e) => {
        const a = BIND[e.code];
        if (!e.repeat && /^[a-z]$/i.test(e.key || '')) this.typed = (this.typed + e.key.toLowerCase()).slice(-8);
        if (!a || e.metaKey || e.ctrlKey || e.altKey) return;
        e.preventDefault();
        onGesture();
        this.codes.add(e.code); // a key still held after a pause or a fade counts again
        if (e.repeat) return;
        this.press(a);
      });
      window.addEventListener('keyup', (e) => { if (/^Meta/.test(e.code)) this.codes.clear(); else this.codes.delete(e.code); }); // macOS swallows other keyups while Cmd is down
      window.addEventListener('blur', () => this.clear());
      const at = (e) => {
        const r = canvas.getBoundingClientRect();
        this.pointer.x = ((e.clientX - r.left) / r.width) * PBA.VIEW_W;
        this.pointer.y = ((e.clientY - r.top) / r.height) * PBA.VIEW_H;
      };
      window.addEventListener('pointermove', (e) => { at(e); this.pointer.moved = true; });
      window.addEventListener('pointerdown', (e) => { at(e); this.pointer.clicked = true; onGesture(); });
    }
    press(a) {
      this.queue.push(a);
      if (a === 'up') this.jumpQueued = true;
      if (a === 'space' || a === 'force') this.forceQueued = true;
    }
    held(action) { if (this.touched.has(action)) return true; for (const c of this.codes) if (BIND[c] === action) return true; return false; }
    clear() { this.codes.clear(); this.queue.length = 0; this.jumpQueued = this.forceQueued = false; }
    /** Controls for one simulation step. */
    sample() {
      const s = { left: this.held('left'), right: this.held('right'), jump: this.held('up'), jumpPressed: this.jumpQueued, force: this.held('space') || this.held('force'), forcePressed: this.forceQueued };
      if (this.jumpQueued) s.jump = true;
      this.jumpQueued = this.forceQueued = false;
      return s;
    }
  }
  PBA.Input = Input;
})(window);
