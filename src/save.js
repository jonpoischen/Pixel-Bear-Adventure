/* Progress, kept in this browser. Best results only ever improve. `letters` has
 * one bit per letter of P-I-X-E-L, added up over every visit. The 20-level
 * version had different levels, so its save is left alone under its own key. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const KEY = 'pba-save-70';

  class Save {
    constructor() {
      this.data = { levels: {}, at: 0, all: false, escaped: false, rescued: false };
      try { Object.assign(this.data, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage may be blocked */ }
      const d = this.data; // a damaged save must not stop the game
      if (!d.levels || typeof d.levels !== 'object') d.levels = {};
      if (Object.keys(d.levels).length) d.escaped = true; // already out in the world
      if (!(d.at >= 0 && d.at < PBA.LEVEL_ORDER.length)) d.at = 0;
    }
    write() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* storage may be blocked */ } }
    get(id) { return this.data.levels[id] || null; }
    unlocked(i) { return i === 0 || this.data.all || !!this.get(PBA.LEVEL_ORDER[i - 1]) || !!this.get(PBA.LEVEL_ORDER[i]); }
    /** Returns true when this is the first time the level is beaten. */
    record(id, r) {
      const old = this.get(id);
      this.data.levels[id] = {
        letters: r.letters | ((old && old.letters) || 0), falls: old && old.falls !== undefined ? Math.min(old.falls, r.falls) : r.falls,
        time: old && old.time !== undefined ? Math.min(old.time, r.time) : r.time,
      };
      this.write();
      return !old;
    }
    setAt(i) { this.data.at = i; this.write(); }
    /** Letters found in the whole game, out of `total`. */
    get letters() { return PBA.LEVEL_ORDER.reduce((n, id) => { let b = PBA.levelMeta[id].boss ? 0 : (this.data.levels[id] || {}).letters | 0; for (; b; b >>= 1) n += b & 1; return n; }, 0); }
    get total() { return PBA.LEVEL_ORDER.filter((id) => !PBA.levelMeta[id].boss).length * 5; }
    /** Play-testing: every level open, not one letter found. */
    openAll() { const d = this.data; d.all = d.escaped = true; d.rescued = false; for (const id in d.levels) d.levels[id].letters = 0; this.write(); }
    /** Play-testing the ending: every level open, every letter found, and the
     *  bear waiting at the last boss. */
    findAll() {
      const d = this.data;
      this.openAll();
      for (const id of PBA.LEVEL_ORDER) if (!PBA.levelMeta[id].boss) d.levels[id] = Object.assign({}, d.levels[id], { letters: 31 });
      this.setAt(PBA.LEVEL_ORDER.length - 1);
    }
    unlockAll() { this.data.all = true; this.write(); }
  }
  PBA.Save = Save;
})(window);
