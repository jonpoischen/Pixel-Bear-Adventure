/* Keyboard and pointer state. Presses are latched until the next simulation
 * step reads them, so a tap shorter than one frame is never lost. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const BIND = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', Space: 'space', ArrowDown: 'down', KeyS: 'down',
    Enter: 'enter', NumpadEnter: 'enter', Escape: 'escape', KeyR: 'restart', KeyM: 'mute', KeyU: 'unlock',
  };

  class Input {
    constructor(canvas, onGesture) {
      this.codes = new Set();
      this.queue = []; // menu / system actions, handled once per frame
      this.jumpQueued = false;
      this.pointer = { x: -1, y: -1, moved: false, clicked: false };
      window.addEventListener('keydown', (e) => {
        const a = BIND[e.code];
        if (!a || e.metaKey || e.ctrlKey || e.altKey) return;
        e.preventDefault();
        onGesture();
        if (e.repeat) return;
        this.codes.add(e.code);
        this.queue.push(a);
        if (a === 'up' || a === 'space') this.jumpQueued = true;
      });
      window.addEventListener('keyup', (e) => this.codes.delete(e.code));
      window.addEventListener('blur', () => this.clear());
      const at = (e) => {
        const r = canvas.getBoundingClientRect();
        this.pointer.x = ((e.clientX - r.left) / r.width) * PBA.VIEW_W;
        this.pointer.y = ((e.clientY - r.top) / r.height) * PBA.VIEW_H;
      };
      window.addEventListener('pointermove', (e) => { at(e); this.pointer.moved = true; });
      window.addEventListener('pointerdown', (e) => { at(e); this.pointer.clicked = true; onGesture(); });
    }
    held(action) { for (const c of this.codes) if (BIND[c] === action) return true; return false; }
    clear() { this.codes.clear(); this.queue.length = 0; this.jumpQueued = false; }
    /** Controls for one simulation step. */
    sample() {
      const s = { left: this.held('left'), right: this.held('right'), jump: this.held('up') || this.held('space'), jumpPressed: this.jumpQueued };
      if (this.jumpQueued) s.jump = true;
      this.jumpQueued = false;
      return s;
    }
  }
  PBA.Input = Input;
})(window);
